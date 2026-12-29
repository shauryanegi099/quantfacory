/** Counting, used by the animations and the facts of lesson 2.1. */

/** Ways to choose k things out of n when order does not count. */
export function choose(n: number, k: number): number {
  let out = 1;
  for (let i = 1; i <= k; i++) out = (out * (n - k + i)) / i;
  return Math.round(out);
}

/** Chance that n people share at least one birthday among `days` equally likely days. */
export function sharedBirthday(n: number, days = 365): number {
  let free = 1;
  for (let i = 0; i < n; i++) free *= Math.max(days - i, 0) / days;
  return 1 - free;
}

/** Chance that at least one of n people was born on one named day. */
export const bornOn = (n: number, days = 365) => 1 - ((days - 1) / days) ** n;

/** Chance that at least one of `tries` succeeds, when each has chance p and none affects another. */
export const atLeastOne = (p: number, tries: number) => 1 - (1 - p) ** tries;

/** Every way to choose k of n things, as lists of positions in dictionary order. */
export function selections(n: number, k: number): number[][] {
  const out: number[][] = [];
  const pick = Array.from({ length: k }, (_, i) => i);
  for (;;) {
    out.push([...pick]);
    let i = k - 1;
    while (i >= 0 && pick[i] === n - k + i) i--;
    if (i < 0) return out;
    pick[i]++;
    for (let j = i + 1; j < k; j++) pick[j] = pick[j - 1] + 1;
  }
}
