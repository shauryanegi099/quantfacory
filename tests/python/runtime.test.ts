/** What a student reads when a cell stops with an error. */
import { beforeAll, describe, expect, it } from "vitest";
import { startPython } from "./runtime";

const CHECK = `v = mean_of([1, 2, 3])
expect(v is not None, "Your function gives nothing back. Does it end with a return line?")
expect(close(v, 2, 1e-9), f"The mean of 1, 2, 3 is 2. You return {v}.")
`;
const cell = (body: string, end = "") => `def mean_of(v):\n    ${body}\n\nprint(f"{mean_of([4, 6]):.2f}")\n${end}`;

describe("a cell with a hidden check", () => {
  let python: Awaited<ReturnType<typeof startPython>>;
  beforeAll(async () => {
    python = await startPython();
  });
  const first = (code: string) => python.fresh()(code, CHECK);

  it("says that a function is still empty, without an error from Python", async () => {
    const r = await first(cell("raise NotImplementedError"));
    expect(r.check?.message).toMatch(/still empty/);
    expect(r.error).toBeNull();
  });
  it("explains a missing return line, although the line that prints stopped first", async () => {
    const r = await first(cell("sum(v) / len(v)"));
    expect(r.check?.message).toMatch(/end with a return line/);
    expect(r.error?.title).toMatch(/TypeError/);
  });
  it("knows a missing return line and a wrong kind of answer, also if the check itself trips over them", async () => {
    const pair = "low, high = ends([3, 1])\nexpect(low < high, 'The lower end comes first.')";
    const ends = (last: string) => `def ends(v):\n    ${last}\n\nlow, high = ends([1, 2])\nprint(low)\n`;
    expect((await python.fresh()(ends("min(v), max(v)"), pair)).check?.message).toMatch(/gives nothing back.*return line/);
    expect((await python.fresh()(ends("return min(v)"), pair)).check?.message).toMatch(/another kind than the exercise asks for/);
    expect((await python.fresh()(ends("return min(v), max(v)"), pair)).check?.passed).toBe(true);
  });
  it("names an error inside the function once, with its line", async () => {
    const r = await first(cell("return summ(v)"));
    expect(r.check).toBeNull();
    expect(r.error).toMatchObject({ line: 2, title: "NameError: name 'summ' is not defined" });
  });
  it("does not count a right function in a cell that stops, and says where to look", async () => {
    const r = await first(cell("return sum(v) / len(v)", "print(y)"));
    expect(r.check).toBeNull();
    expect(r.error?.hint).toMatch(/passes the check, but/);
  });
  it("never marks a function from an earlier run", async () => {
    const run = python.fresh();
    expect((await run(cell("return sum(v) / len(v)"), CHECK)).check?.passed).toBe(true);
    const r = await run(`print(nothing)\n${cell("return 0")}`, CHECK);
    expect(r.check).toBeNull();
    expect(r.error?.line).toBe(1);
  });
});
