import { beforeAll, describe, expect, it } from "vitest";
import { EXERCISES } from "@/content/workshop";
import { startPython } from "./runtime";

let python: Awaited<ReturnType<typeof startPython>>;
beforeAll(async () => {
  python = await startPython();
});

describe("function workshop", () => {
  it.each(EXERCISES)("$name starts empty and says so", async (e) => {
    expect(e.cell.solution).toBeUndefined();
    const r = await python.fresh()(e.cell.code, e.cell.check);
    expect(r.error).toBeNull();
    expect(r.check?.passed).toBe(false);
    expect(r.check?.message).toContain("still empty");
  });
});

describe("messages", () => {
  it("an error names the line and says what to look for", async () => {
    const r = await python.fresh()("a = 1\nprint(b)");
    expect(r.error).toMatchObject({ line: 2, title: "NameError: name 'b' is not defined" });
    expect(r.error?.hint).toContain("spelling");
  });
});
