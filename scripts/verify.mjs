/** `npm run verify`: everything that must pass before a lesson may be called ready. */
import { spawn } from "node:child_process";
import { takeSlot } from "./slot.mjs";

await takeSlot(15);

const run = (name, command, ...args) =>
  new Promise((resolve) => {
    const start = Date.now();
    const child = spawn(command, args, { env: { ...process.env, FORCE_COLOR: "0", CI: "1" } });
    let text = "";
    for (const stream of [child.stdout, child.stderr]) stream.on("data", (d) => (text += d));
    child.on("close", (code) => {
      const ok = code === 0;
      console.log(`${ok ? "pass" : "FAIL"}  ${name}  (${((Date.now() - start) / 1000).toFixed(0)} s)`);
      if (!ok) console.log(text.trim().split("\n").slice(-60).join("\n"));
      resolve(ok);
    });
  });

if (!(await run("Python for the browser", "node", "scripts/setup-python.mjs")) || !(await run("list of lessons", "node", "scripts/register.mjs"))) process.exit(1);

// The build rewrites files that the type check reads, so the types come first. Then the independent checks run side by side.
// The browser comes last and alone: together with the tests it overloads the computer, and slow pages look like broken ones.
const first = [await run("types", "npx", "tsc", "--noEmit")];
const build = async () => (await run("production build", "npx", "next", "build")) && (await run("links and formulas in the built site", "node", "scripts/check-site.mjs"));
first.push(
  ...(await Promise.all([
    build(),
    run("lint", "npx", "eslint", ".", "--max-warnings", "0"),
    run("maths, lessons and guide", "npx", "vitest", "run", "--project", "maths", "--maxWorkers=4"),
    run("every Python cell", "npx", "vitest", "run", "--project", "python", "--maxWorkers=3"),
  ])),
);
const pages = first[1] && (await run("pages in a real browser", "npx", "playwright", "test"));

const ok = first.every(Boolean) && pages;
console.log(ok ? "\nEverything passes." : "\nNot ready. Fix the failures above.");
process.exit(ok ? 0 : 1);
