import type { Cell } from "./types";

/** A lesson's cells as a Jupyter notebook. */
export function notebook(title: string, cells: Cell[]): string {
  const lines = (s: string) => s.split("\n").map((l, i, all) => (i < all.length - 1 ? `${l}\n` : l));
  const body = cells.flatMap((c, i) => [
    { cell_type: "markdown", id: `text-${i}`, metadata: {}, source: lines(`## ${c.title}`) },
    { cell_type: "code", id: `code-${i}`, metadata: {}, execution_count: null, outputs: [], source: lines(c.code) },
  ]);
  return JSON.stringify(
    {
      cells: [{ cell_type: "markdown", id: "title", metadata: {}, source: [`# ${title}`] }, ...body],
      metadata: { kernelspec: { display_name: "Python 3", language: "python", name: "python3" }, language_info: { name: "python" } },
      nbformat: 4,
      nbformat_minor: 5,
    },
    null,
    1,
  );
}

export function download(name: string, text: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
