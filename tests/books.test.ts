import { describe, expect, it } from "vitest";
import { BOOKS, READING } from "@/content/books";
import { MODULES } from "@/content/curriculum";

describe("books", () => {
  it("serve every module, with at most three each and one to start with", () => {
    for (const m of MODULES) {
      const list = READING[m.id] ?? [];
      expect(list.length, `module ${m.id}`).toBeGreaterThanOrEqual(1);
      expect(list.length, `module ${m.id}`).toBeLessThanOrEqual(3);
      expect(list.some((r) => r.level === "start here"), `module ${m.id}`).toBe(true);
      expect(new Set(list.map((r) => r.book)).size).toBe(list.length);
      for (const r of list) expect(BOOKS[r.book], `module ${m.id}: ${r.book}`).toBeDefined();
    }
  });
  it("have the address of a page that was opened, and are all used", () => {
    const used = new Set(Object.values(READING).flat().map((r) => r.book));
    for (const [key, b] of Object.entries(BOOKS)) {
      expect(b.id).toBe(key);
      expect(used.has(key), `${key} serves no module`).toBe(true);
      expect(b.page).toMatch(/^https?:\/\//);
      if (b.free) expect(b.free).toMatch(/^https?:\/\//);
      expect(`${b.page} ${b.free}`).not.toMatch(/nseindia|amazon|libgen|archive\.org\/download/);
      expect(b.year).toBeGreaterThan(1950);
    }
  });
  it("are described plainly", () => {
    for (const r of Object.values(READING).flat()) {
      expect(`${r.use} ${r.where ?? ""}`, r.book).not.toMatch(/\b(clearly|obviously|simply|trivially|classic|excellent|best)\b|—|;/i);
      expect(r.use).toMatch(/\.$/);
    }
  });
});
