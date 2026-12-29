/** The same Python the site runs, started in Node. */
import { readFileSync } from "node:fs";
import path from "node:path";
import { loadPyodide } from "pyodide";
import type { CellResult } from "@/lib/python/types";

const root = path.resolve(import.meta.dirname, "../..");
const COLOURS = JSON.stringify({ sheet: "#fff", ink: "#111", ink2: "#444", ink3: "#777", line: "#ddd", drift: "#2370cd", random: "#d9541a", theory: "#00907c" });

/** Finds random generators of earlier cells that the cell just run has moved on. A second run of such a cell prints other numbers. */
const BORROWED = `
def _generators():
    return [(k, v, str(v.bit_generator.state)) for k, v in namespace.items() if type(v).__name__ == "Generator" and hasattr(v, "bit_generator")]

def _moved(before):
    return ", ".join(sorted({k for k, v, state in before if str(v.bit_generator.state) != state}))
`;

export async function startPython() {
  const py = await loadPyodide({ packageCacheDir: path.join(root, "node_modules/.cache/pyodide-packages") });
  const quiet = { messageCallback: () => {} };
  const wipe = py.runPython("import gc\ndef _wipe(scope):\n    scope.get('namespace', {}).clear()\n    scope.clear()\n    gc.collect()\n_wipe");
  let last: { destroy: () => void } | undefined;
  /** A clean start. What the one before it left behind is thrown away, or a hundred lessons would fill the memory. */
  const fresh = () => {
    if (last) wipe(last);
    const scope = py.globals.get("dict")();
    last = scope;
    py.runPython(readFileSync(path.join(root, "public/python-runtime.py"), "utf8") + BORROWED, { globals: scope });
    const run = scope.get("run_cell");
    const generators = scope.get("_generators");
    const moved = scope.get("_moved");
    return async (code: string, check = "") => {
      await py.loadPackagesFromImports(`${code}\n${check}`, quiet);
      const out: { kind: string; value: string }[] = [];
      const before = generators();
      const result: CellResult = JSON.parse(run(code, check, COLOURS, (kind: string, value: string) => out.push({ kind, value })));
      const borrowed: string = moved(before);
      before.destroy();
      return { ...result, out, borrowed, text: out.filter((o) => o.kind !== "image").map((o) => o.value).join("") };
    };
  };
  return { fresh, py };
}
