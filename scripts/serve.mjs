/** Serves the built site from out/, for `npm run preview` and the page tests. */
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../out");
const port = Number(process.env.PORT ?? 4287);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".wasm": "application/wasm", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".py": "text/plain; charset=utf-8" };

const isFile = (p) => stat(p).then((s) => s.isFile(), () => false);

createServer(async (request, response) => {
  const name = path.normalize(decodeURIComponent(new URL(request.url, "http://x").pathname));
  let file = path.join(root, name);
  if (!file.startsWith(root)) return response.writeHead(403).end();
  if (!(await isFile(file))) file = path.join(file, "index.html");
  const found = await isFile(file);
  if (!found) file = path.join(root, "404.html");
  response.writeHead(found ? 200 : 404, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(response);
}).listen(port, "127.0.0.1", () => console.log(`Random Walk is at http://localhost:${port}`));
