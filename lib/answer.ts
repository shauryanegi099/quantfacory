/**
 * Reads an answer the way a person writes it on paper, "1 - 2/e", "C(7,3)/2^10" or "lambda*exp(-lambda*x)",
 * and compares it with the right one. Never runs the text as code.
 */
import { normCdf, normInv } from "@/lib/quant/normal";

type Vars = Record<string, number>;

const gamma = (x: number): number => {
  if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gamma(1 - x));
  const g = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  const y = x - 1;
  const t = y + 7.5;
  return Math.sqrt(2 * Math.PI) * t ** (y + 0.5) * Math.exp(-t) * g.reduce((s, c, i) => s + c / (y + i + 1), 0.99999999999980993);
};
const factorial = (n: number) => {
  if (!Number.isInteger(n)) return gamma(n + 1);
  if (n < 0 || n > 170) return NaN;
  let out = 1;
  for (let i = 2; i <= n; i++) out *= i;
  return out;
};
const choose = (n: number, k: number) => {
  if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0) return NaN;
  if (k < 0 || k > n) return 0;
  let out = 1;
  for (let i = 1; i <= Math.min(k, n - k); i++) out = (out * (n - i + 1)) / i;
  return out;
};

const FUNCTIONS: Record<string, [inputs: number, f: (...x: number[]) => number]> = {
  exp: [1, Math.exp],
  ln: [1, Math.log],
  log: [1, Math.log],
  sqrt: [1, Math.sqrt],
  abs: [1, Math.abs],
  sin: [1, Math.sin],
  cos: [1, Math.cos],
  tan: [1, Math.tan],
  atan: [1, Math.atan],
  Phi: [1, normCdf],
  phi: [1, (x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)],
  Phiinv: [1, normInv],
  C: [2, choose],
  max: [2, Math.max],
  min: [2, Math.min],
};
const CONSTANTS: Vars = { e: Math.E, pi: Math.PI };
const GREEK: [RegExp, string][] = [[/λ/g, " lambda "], [/θ/g, " theta "], [/μ/g, " mu "], [/σ/g, " sigma "], [/ρ/g, " rho "], [/π/g, " pi "], [/Φ/g, " Phi"], [/β/g, " beta "], [/κ/g, " kappa "], [/τ/g, " tau "], [/η/g, " eta "]];

export class Unreadable extends Error {}

type Token = { kind: "number"; value: number } | { kind: "name"; value: string } | { kind: "sign"; value: string };

function tokens(text: string, names: Set<string>): Token[] {
  let s = text.trim().replace(/[−–—]/g, "-").replace(/[×·⋅]/g, "*").replace(/÷/g, "/").replace(/²/g, "^2").replace(/³/g, "^3").replace(/√/g, "sqrt ").replace(/\*\*/g, "^").replace(/[[{]/g, "(").replace(/[\]}]/g, ")").replace(/[$€£₹]/g, "");
  for (const [sign, name] of GREEK) s = s.replace(sign, name);
  // 1,198.58 is one number. C(10,300) is not, so a comma inside brackets stays a comma.
  let depth = 0;
  s = s.replace(/[()]|,(?=\d{3}(?!\d))/g, (m, at: number) => {
    if (m === "(") depth++;
    else if (m === ")") depth--;
    else if (depth === 0 && /\d/.test(s[at - 1] ?? "")) return "";
    return m;
  });
  const out: Token[] = [];
  while ((s = s.trimStart())) {
    const number = /^(\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(s);
    const word = /^[A-Za-z]+(?:_?\d+)?/.exec(s);
    if (number) {
      out.push({ kind: "number", value: Number(number[0]) });
      s = s.slice(number[0].length);
    } else if (word) {
      let w = word[0].replace("_", "");
      let used = word[0].length;
      if (!names.has(w)) {
        // "xe" can only mean x times e: take the longest name that fits at the front.
        const fit = [...names].filter((n) => w.startsWith(n)).sort((a, b) => b.length - a.length)[0];
        if (!fit) throw new Unreadable(`I do not know “${word[0]}”`);
        w = fit;
        used = fit.length;
      }
      out.push({ kind: "name", value: w });
      s = s.slice(used);
    } else if (/^[-+*/^(),!%]/.test(s)) {
      out.push({ kind: "sign", value: s[0] });
      s = s.slice(1);
    } else throw new Unreadable(`I cannot read “${s[0]}”`);
  }
  return out;
}

/** The value of an expression. Throws Unreadable with a reason in plain words. */
export function evaluate(text: string, vars: Vars = {}): number {
  const all = { ...CONSTANTS, ...vars };
  const list = tokens(text, new Set([...Object.keys(all), ...Object.keys(FUNCTIONS)]));
  if (!list.length) throw new Unreadable("Write an answer first");
  let at = 0;
  const is = (sign: string) => list[at]?.kind === "sign" && list[at].value === sign;
  const need = (sign: string) => {
    if (!is(sign)) throw new Unreadable(`A “${sign}” is missing`);
    at++;
  };
  const sum = (): number => {
    let left = product();
    while (is("+") || is("-")) left = list[at++].value === "+" ? left + product() : left - product();
    return left;
  };
  const product = (): number => {
    let left = signed();
    for (;;) {
      if (is("*")) {
        at++;
        left *= signed();
      } else if (is("/")) {
        at++;
        left /= signed();
      } else if (list[at] && (list[at].kind !== "sign" || is("("))) left *= power();
      else return left;
    }
  };
  const signed = (): number => {
    if (is("-")) return at++, -signed();
    if (is("+")) return at++, signed();
    return power();
  };
  const power = (): number => {
    let base = atom();
    while (is("!") || is("%")) base = list[at++].value === "!" ? factorial(base) : base / 100;
    if (!is("^")) return base;
    at++;
    return base ** signed();
  };
  const atom = (): number => {
    const t = list[at++];
    if (!t) throw new Unreadable("Something is missing at the end");
    if (t.kind === "number") return t.value;
    if (t.kind === "sign") {
      if (t.value !== "(") throw new Unreadable(`I did not expect “${t.value}” there`);
      const inside = sum();
      need(")");
      return inside;
    }
    if (!(t.value in FUNCTIONS) || t.value in vars) return all[t.value];
    const [inputs, f] = FUNCTIONS[t.value];
    if (!is("(")) {
      if (inputs > 1) throw new Unreadable(`Write ${t.value}(n, k)`);
      return f(power());
    }
    at++;
    const given = [sum()];
    while (is(",")) {
      at++;
      given.push(sum());
    }
    need(")");
    if (given.length !== inputs) throw new Unreadable(`${t.value} needs ${inputs} ${inputs === 1 ? "number" : "numbers"}`);
    return f(...given);
  };
  const value = sum();
  if (at < list.length) throw new Unreadable(`I did not expect “${list[at].value}” there`);
  return value;
}

export type Answer =
  /** one number. `tol` is the share of the answer by which it may be off, or with `abs` a distance. */
  | { kind: "value"; is: string; tol?: number; abs?: number; unit?: string }
  /** a formula in some letters, compared at many points. Each letter has the range it is tried in. */
  | { kind: "formula"; is: string; in: Record<string, [number, number]> }
  | { kind: "choice"; options: string[]; is: number }
  /** a proof or an explanation, which the reader marks with the help of the solution */
  | { kind: "own"; marks: string[] };

export type Verdict = "right" | "close" | "wrong" | "unreadable";
export interface Result {
  verdict: Verdict;
  /** what to say beside the verdict */
  say: string;
}

const near = (x: number, y: number, tol: number, abs = 1e-9) => Math.abs(x - y) <= Math.max(Math.abs(y) * tol, abs);

export function compareNumber(x: number, right: number, { tol = 0.005, abs }: { tol?: number; abs?: number } = {}): Result {
  if (!Number.isFinite(x)) return { verdict: "unreadable", say: "This does not come out as a number." };
  if (near(x, right, abs === undefined ? tol : 0, abs)) return { verdict: "right", say: "" };
  if (right !== 0 && near(x, -right, tol)) return { verdict: "wrong", say: "The size is right. Look at the sign." };
  if (right !== 0 && (near(x, right * 100, tol) || near(x, right / 100, tol))) return { verdict: "wrong", say: "Off by a factor of 100. Look at percent against decimals." };
  if (right !== 0 && near(x, right, Math.max(4 * tol, 0.03))) return { verdict: "close", say: "Close. Keep more digits, or look for a small slip." };
  return { verdict: "wrong", say: "" };
}

/** Points at which two formulas are compared: spread out, and the same every time. */
function* points(ranges: Record<string, [number, number]>): Generator<Vars> {
  for (let i = 1; i <= 12; i++) yield Object.fromEntries(Object.entries(ranges).map(([name, [lo, hi]], j) => [name, lo + (hi - lo) * ((i * (0.6180339887 + 0.1324717957 * j) + 0.137 * j) % 1)]));
}

export function check(given: string, answer: Answer): Result {
  if (answer.kind === "own") return { verdict: "unreadable", say: "You mark this one yourself." };
  if (answer.kind === "choice") return { verdict: Number(given) === answer.is && given !== "" ? "right" : "wrong", say: "" };
  try {
    if (answer.kind === "value") {
      // "x = 3/4" and "3.5 years" are fine too.
      const text = given.replace(/^[^=]*=/, "");
      return compareNumber(evaluate(answer.unit ? text.replace(new RegExp(`\\s*${answer.unit.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "i"), "") : text), evaluate(answer.is), answer);
    }
    let same = 0;
    let opposite = 0;
    let all = 0;
    for (const p of points(answer.in)) {
      const x = evaluate(given.replace(/^[^=]*=/, ""), p);
      const y = evaluate(answer.is, p);
      all++;
      if (near(x, y, 1e-4, 1e-8)) same++;
      if (near(x, -y, 1e-4, 1e-8)) opposite++;
    }
    if (same === all) return { verdict: "right", say: "" };
    return { verdict: "wrong", say: opposite === all ? "The size is right. Look at the sign." : same > 0 ? "Right for some values only." : "" };
  } catch (e) {
    if (e instanceof Unreadable) return { verdict: "unreadable", say: `${e.message}.` };
    throw e;
  }
}

/** What the site understood, to show while somebody types. */
export function readAs(given: string): string | undefined {
  if (!/[^\d.,\s-]/.test(given)) return undefined;
  try {
    const x = evaluate(given.replace(/^[^=]*=/, ""));
    return Number.isFinite(x) ? String(Number(x.toPrecision(6))) : undefined;
  } catch {
    return undefined;
  }
}

/** "1a: 3/8" on a line of its own, or "2) c = 5/28", for many answers at once. Later lines win. */
export function readSheet(text: string, ids: readonly string[]): { found: Record<string, string>; missed: string[] } {
  const found: Record<string, string> = {};
  const missed: string[] = [];
  let question = "";
  for (const line of text.split("\n").map((l) => l.trim()).filter(Boolean)) {
    const full = /^(?:q(?:uestion)?\s*)?(\d+)\s*[.)]?\s*\(?([a-z]\d?)?(?:\)|\b)\s*[.):=-]*\s*(.*)$/i.exec(line);
    const part = /^\(?([a-z]\d?)\s*[.):=]+\s*(.*)$/i.exec(line);
    let id = "";
    let answer = "";
    if (full && (full[2] ? ids.includes(full[1] + full[2].toLowerCase()) : ids.includes(full[1]) || !full[3])) {
      question = full[1];
      id = question + (full[2] ?? "").toLowerCase();
      answer = full[3];
      if (!answer) continue;
    } else if (part && question) {
      id = question + part[1].toLowerCase();
      answer = part[2];
    }
    if (ids.includes(id) && answer) found[id] = answer;
    else missed.push(line);
  }
  return { found, missed };
}
