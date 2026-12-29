export interface Cell {
  /** unique across the site, such as "2.13/price" */
  id: string;
  title: string;
  code: string;
  /** strings the automatic checks must find in the printed output */
  prints?: string[];
  /** for exercises: hidden Python that says what is wrong */
  check?: string;
  /** for exercises: must pass the check. Never set for the research functions the author writes. */
  solution?: string;
}

export interface CellResult {
  ok: boolean;
  error: { title: string; line: number | null; hint: string } | null;
  check: { passed: boolean; message: string } | null;
}

export type OutputItem = { kind: "text" | "table" | "image"; value: string };
