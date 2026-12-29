/** Numbers as people read them: thousands separators and a real minus sign. */
export function num(x: number, digits = 2): string {
  if (!Number.isFinite(x)) return "–";
  const text = Math.abs(x).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return (x < 0 && Number(text.replace(/,/g, "")) !== 0 ? "−" : "") + text;
}
export const int = (x: number) => num(Math.round(x), 0);
export const pct = (x: number, digits = 1) => `${num(100 * x, digits)}%`;
export const compact = (x: number) =>
  Math.abs(x) >= 1e6 ? `${num(x / 1e6, x % 1e6 ? 1 : 0)}M` : Math.abs(x) >= 1e4 ? `${num(x / 1e3, x % 1e3 ? 1 : 0)}K` : num(x, Number.isInteger(x) ? 0 : Math.abs(x) < 0.1 ? 3 : Math.abs(x) < 1 ? 2 : 1);
