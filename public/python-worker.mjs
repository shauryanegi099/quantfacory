/** Python in the background, so the page never freezes. Stop ends this worker and starts another. */
const send = (message) => self.postMessage(message);
const base = new URL("./pyodide/", self.location.href).href;

// Count bytes as they arrive, so the page can show the download moving.
const plainFetch = self.fetch.bind(self);
let loaded = 0;
self.fetch = async (...args) => {
  const response = await plainFetch(...args);
  if (!response.ok || !response.body) return response;
  const counter = new TransformStream({
    transform(chunk, controller) {
      loaded += chunk.length;
      send({ type: "loading", bytes: loaded });
      controller.enqueue(chunk);
    },
  });
  return new Response(response.body.pipeThrough(counter), { status: response.status, headers: response.headers });
};

const ready = (async () => {
  const { loadPyodide } = await import(`${base}pyodide.mjs`);
  const py = await loadPyodide({ indexURL: base });
  const runtime = await (await plainFetch(new URL("./python-runtime.py", self.location.href))).text();
  const scope = py.globals.get("dict")();
  py.runPython(runtime, { globals: scope });
  return { py, run: scope.get("run_cell") };
})();

self.onmessage = async ({ data }) => {
  try {
    const { py, run } = await ready;
    if (data.file) {
      if (data.file.text === null) py.runPython(`import os\nif os.path.exists("prices.csv"): os.remove("prices.csv")`);
      else py.FS.writeFile("prices.csv", data.file.text);
      return;
    }
    await py.loadPackagesFromImports(`${data.code}\n${data.check ?? ""}`, { messageCallback: () => {} });
    send({ type: "running", id: data.id });
    const emit = (kind, value) => send({ type: "output", id: data.id, kind, value });
    const result = JSON.parse(run(data.code, data.check ?? "", JSON.stringify(data.colours), emit));
    send({ type: "done", id: data.id, result });
  } catch (error) {
    send({ type: "failed", id: data.id, message: String(error?.message ?? error) });
  }
};
