/** Compiles every C++ program of the lessons, runs it and compares what it prints with what the lesson shows. Needs a compiler (`c++`). */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { colourCpp, type Program } from "@/lib/programs";
import { LESSONS_TO_CHECK } from "../only";

const compiler = !spawnSync("c++", ["--version"]).error;
const folder = mkdtempSync(path.join(os.tmpdir(), "random-walk-cpp-"));
afterAll(() => rmSync(folder, { recursive: true, force: true }));

const lessons = LESSONS_TO_CHECK.map(([id]) => [id, path.resolve(import.meta.dirname, `../../content/lessons/${id.replace(".", "-")}`)] as const).filter(([, dir]) => existsSync(path.join(dir, "programs.ts")));

function runIt(p: Program, flags: string[], name: string) {
  const source = path.join(folder, p.file);
  const program = path.join(folder, name);
  writeFileSync(source, `${p.code.trim()}\n`);
  execFileSync("c++", ["-std=c++20", "-O2", "-Wall", "-Wextra", ...(p.faulty ? [] : ["-Werror"]), ...flags, source, "-o", program], { encoding: "utf8", stdio: "pipe" });
  return execFileSync(program, { encoding: "utf8", timeout: 30_000, stdio: "pipe" });
}

it.skipIf(lessons.length)("has no C++ in these lessons", () => {});
describe.skipIf(!compiler).each(lessons)("C++ of lesson %s", (id, dir) => {
  it("compiles without a warning and prints what the lesson shows", async () => {
    const programs = Object.values((await import(path.join(dir, "programs.ts"))).programs as Record<string, Program>);
    expect(new Set(programs.map((p) => p.file)).size).toBe(programs.length);
    for (const p of programs) {
      expect(p.id.startsWith(`${id}/`), p.id).toBe(true);
      expect(p.file).toMatch(/^[a-z_]+\.cpp$/);
      expect(colourCpp(p.code).map((x) => x.text).join(""), p.id).toBe(p.code);
      expect(p.code.split("\n").filter((l) => l.length > 82), `${p.id}: long lines`).toEqual([]);
      const printed = runIt(p, [], "plain").trim();
      if (p.steady) {
        for (const s of p.steady) {
          expect(printed, p.id).toContain(s);
          expect(p.output, p.id).toContain(s);
        }
        expect(p.output.trim().split("\n").length, `${p.id}: number of lines`).toBe(printed.split("\n").length);
      } else expect(printed, p.id).toBe(p.output.trim());
      // Bad memory use often goes unseen. The compiler can put a guard on it.
      if (!p.faulty) runIt(p, ["-fsanitize=address,undefined", "-fno-sanitize-recover=all"], "guarded");
    }
  });
});
