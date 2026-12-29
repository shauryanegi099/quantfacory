/**
 * Puts Python for the browser into public/pyodide, so the built site works offline
 * and from any static host. Runs before `dev` and `build`, and does nothing if it is up to date.
 */
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { loadPyodide } from "pyodide";

const root = path.resolve(import.meta.dirname, "..");
const source = path.join(root, "node_modules/pyodide");
const target = path.join(root, "public/pyodide");
const cache = path.join(root, "node_modules/.cache/pyodide-packages");
export const PACKAGES = ["numpy", "scipy", "pandas", "matplotlib", "scikit-learn"];

const { version } = JSON.parse(await readFile(path.join(source, "package.json"), "utf8"));
const stamp = `${version} ${PACKAGES.join(" ")}`;
const have = await readFile(path.join(target, "stamp.txt"), "utf8").catch(() => "");

if (have !== stamp) {
  console.log("Setting up Python for the browser (once, about 50 MB)");
  await mkdir(cache, { recursive: true });
  const py = await loadPyodide({ packageCacheDir: cache });
  await py.loadPackage(PACKAGES, { messageCallback: () => {} });
  await rm(target, { recursive: true, force: true });
  await mkdir(target, { recursive: true });
  for (const name of ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.js", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"]) {
    await cp(path.join(source, name), path.join(target, name)).catch((e) => {
      if (e.code !== "ENOENT") throw e;
    });
  }
  for (const name of await readdir(cache)) await cp(path.join(cache, name), path.join(target, name));
  await writeFile(path.join(target, "stamp.txt"), stamp);
}
