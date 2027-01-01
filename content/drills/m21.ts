import { d, show as f, type Drill } from "@/lib/drill";
import { blackScholes as bs } from "@/lib/quant/options";
const r = String.raw;
const code = (s: string) => "`" + s + "`";
const choose = (n: number, k: number) => Array.from({ length: k }, (_, i) => (n - i) / (i + 1)).reduce((a, b) => a * b, 1);

export const drills: Record<string, Drill[]> = {
  "21.1": [
    d("Size of a struct", { a: [1, 3], b: [2, 4] }, (v) => r`A C++ struct holds ${v.a} ${code("double")} values of 8 bytes and then ${v.b} ${code("char")} values of 1 byte. Its size is rounded up to a multiple of 8. How many bytes is it?`, (v) => 8 * v.a + 8 * Math.ceil(v.b / 8), (v, a) => r`$8 \times ${v.a} + ${v.b} = ${8 * v.a + v.b}$, rounded up to ${a}.`, { digits: 0, tol: 0 }),
    d("Values in a cache line", { s: [4, 8, 16], n: [1000, 4000] }, (v) => r`A cache line holds 64 bytes. You run through an array of ${v.n} values of ${v.s} bytes each. How many cache lines do you read?`, (v) => Math.ceil((v.n * v.s) / 64), (v, a) => r`$${v.n} \times ${v.s}/64 = ${f((v.n * v.s) / 64, 1)}$, so ${a} lines. In steps of one line each time you would read one for every value.`, { digits: 0, tol: 0 }),
    d("Integer division", { a: [7, 17, 29], b: [2, 4, 5] }, (v) => r`In C++ ${code("int a = " + v.a + ", b = " + v.b + "; double x = a / b;")} What is ${code("x")}?`, (v) => Math.floor(v.a / v.b), (v, a) => r`Both are integers, so the division drops the rest *before* the result becomes a double: ${a}, not ${f(v.a / v.b, 2)}.`, { digits: 0, tol: 0 }),
  ],
  "21.2": [
    d("Time for a price", { n: [1, 10], t: [20, 50], c: [4, 8] }, (v) => r`One path takes ${v.t} nanoseconds. You need ${v.n} million paths on ${v.c} cores that share the work evenly. How many milliseconds does it take?`, (v) => (v.n * v.t) / v.c, (v, a) => r`$${v.n} \times 10^6 \times ${v.t} \times 10^{-9}/${v.c}$ seconds, which is ${a} milliseconds.`, { unit: "ms" }),
    d("The part that cannot be shared", { s: [5, 10, 20], c: [8, 16] }, (v) => r`${v.s}% of a program runs on one core only. The rest spreads over ${v.c} cores. How many times faster is it?`, (v) => 1 / (v.s / 100 + (1 - v.s / 100) / v.c), (v, a) => r`Amdahl: $\frac{1}{${v.s / 100} + ${f(1 - v.s / 100, 2)}/${v.c}} = ${a}$, not ${v.c}.`, { digits: 2 }),
    d("Mean in one pass", { m: [5, 8], n: [9, 19], x: [15, 28] }, (v) => r`After ${v.n} payoffs the running mean is ${v.m}. The next payoff is ${v.x}. What is the new mean?`, (v) => v.m + (v.x - v.m) / (v.n + 1), (v, a) => r`$${v.m} + \frac{${v.x} - ${v.m}}{${v.n + 1}} = ${a}$. So you never need to store the payoffs.`, { digits: 3 }),
  ],
  "21.3": [
    d("Rows of a join", { a: [3, 5], b: [2, 4], c: [1, 6] }, (v) => r`Table A has ${v.a} trades in X and ${v.c} in Y. Table B has ${v.b} quotes in X and none in Y. How many rows does a ${code("LEFT JOIN")} of A with B on the ticker give?`, (v) => v.a * v.b + v.c, (v, a) => r`X: $${v.a} \times ${v.b}$ pairs. Y: its ${v.c} row(s) stay, with empty cells. Together ${a}.`, { digits: 0, tol: 0 }),
    d("A volume-weighted price", { p: [10, 10.1], q: [10.2, 10.4], n: [100, 300], m: [200, 500] }, (v) => r`Two trades: ${v.n} shares at ${v.p} and ${v.m} at ${v.q}. What does ${code("SUM(price*size)/SUM(size)")} give?`, (v) => (v.n * v.p + v.m * v.q) / (v.n + v.m), (v, a) => r`$\frac{${v.n} \times ${v.p} + ${v.m} \times ${v.q}}{${v.n + v.m}} = ${a}$.`, { digits: 4, tol: 0.0005 }),
    d("Size of a tick database", { n: [20, 50], b: [40, 64], d: [21, 252] }, (v) => r`A market sends ${v.n} million messages a day, each of ${v.b} bytes. How many gigabytes are ${v.d} days, with a billion bytes in one?`, (v) => (v.n * v.b * v.d) / 1000, (v, a) => r`$${v.n} \times 10^6 \times ${v.b} \times ${v.d}/10^9 = ${a}$.`, { unit: "GB", digits: 1 }),
  ],
  "21.4": [
    d("Finding the bad change", { n: [30, 100, 500] }, (v) => r`One of the last ${v.n} commits broke a test. How many tests does a search by halves (${code("git bisect")}) need at most?`, (v) => Math.ceil(Math.log2(v.n)), (v, a) => r`Each test halves what is left: $\lceil\log_2 ${v.n}\rceil = ${a}$.`, { digits: 0, tol: 0 }),
    d("A test that fails by chance", { p: [0.01, 0.05], n: [20, 100] }, (v) => r`${v.n} random tests each fail with probability ${v.p} although nothing is wrong. How often does the whole run fail, as a probability?`, (v) => 1 - (1 - v.p) ** v.n, (v, a) => r`$1 - ${f(1 - v.p, 2)}^{${v.n}} = ${a}$. So fix the seed.`, { digits: 4 }),
    d("Equal within rounding", { a: [100, 2500], e: [1e-6, 1e-4] }, (v) => r`A test compares two prices near ${v.a} with a relative tolerance of ${v.e === 1e-6 ? "0.000001" : "0.0001"}. What is the largest allowed difference?`, (v) => v.a * v.e, (v, a) => r`$${v.a} \times ${v.e === 1e-6 ? "0.000001" : "0.0001"} = ${a}$.`, { digits: 4 }),
  ],
  "21.5": [
    d("Waiting for two in a row", { n: [2, 4, 6] }, (v) => r`A fair die has ${v.n} faces. How many throws do you need on average until the face 1 comes twice in a row?`, (v) => v.n + v.n ** 2, (v, a) => r`$E = n + n^2$: after a first 1 you succeed with probability $1/${v.n}$ and otherwise start again. So $${v.n} + ${v.n ** 2} = ${a}$.`, { digits: 0, tol: 0 }),
    d("A broken stick", { n: [3, 4, 5] }, (v) => r`A stick is broken at ${v.n - 1} random points into ${v.n} pieces. What is the chance that they can form a polygon with ${v.n} sides?`, (v) => 1 - v.n / 2 ** (v.n - 1), (v, a) => r`It fails only if one piece is longer than half. Each piece does so with probability $2^{-${v.n - 1}}$, and never two at once: $1 - ${v.n}/2^{${v.n - 1}} = ${a}$.`, { digits: 4 }),
    d("The ants on a stick", { n: [3, 5, 10] }, (v) => r`${v.n} ants start at random places on a stick of 1 metre and walk 1 metre a minute, each to a random side. When two meet, both turn back. After how many minutes is the stick empty, on average?`, (v) => v.n / (v.n + 1), (v, a) => r`Two ants that turn back look like two that pass through each other. So you need the longest of ${v.n} uniform distances: $\frac{${v.n}}{${v.n + 1}} = ${a}$.`, { unit: "minutes", digits: 4 }),
    d("A card from the deck", { k: [2, 3, 5] }, (v) => r`A deck of 52 cards holds 4 aces. You draw ${v.k} cards. What is the chance of at least one ace?`, (v) => 1 - choose(48, v.k) / choose(52, v.k), (v, a) => r`$1 - \binom{48}{${v.k}}/\binom{52}{${v.k}} = ${a}$.`, { digits: 4 }),
  ],
  "21.6": [
    d("The integral of a path", { T: [1, 2, 3] }, (v) => r`What is the variance of $\int_0^${v.T} W_t\,dt$?`, (v) => v.T ** 3 / 3, (v, a) => r`It equals $\int_0^T (T - t)\,dW_t$, so the variance is $\int_0^T (T - t)^2dt = ${v.T}^3/3 = ${a}$.`, { digits: 4 }),
    d("Price of a square", { s: [20, 30], r: [0, 3], T: [1, 2] }, (v) => r`A contract pays $S_T^2/100$ after ${v.T} year(s). The share is 100 without dividends, the rate ${v.r}%, the volatility ${v.s}%. What is it worth?`, (v) => 100 * Math.exp((v.r / 100 + (v.s / 100) ** 2) * v.T), (v, a) => r`$e^{-rT}\,\mathbb E[S_T^2]/100 = \frac{S_0^2}{100}\,e^{(r + \sigma^2)T} = ${a}$.`, { tol: 0.002 }),
    d("In and out again", { s: [20, 40], T: [0.25, 1] }, (v) => r`Interest is zero. What is a straddle at the money worth, in percent of the share, for ${v.T} year(s) and the volatility ${v.s}%?`, (v) => 2 * bs({ S: 100, K: 100, T: v.T, r: 0, sigma: v.s / 100 }), (v, a) => r`Call and put cost the same here. Twice $2\Phi(\sigma\sqrt T/2) - 1$ is ${a}%. The shortcut $0.8\,\sigma\sqrt T$ gives ${f(0.8 * v.s * Math.sqrt(v.T), 2)}%.`, { unit: "%", digits: 3 }),
  ],
  "21.7": [
    d("A product in your head", { a: [17, 23, 48], b: [19, 52, 97] }, (v) => r`Without paper: $${v.a} \times ${v.b}$`, (v) => v.a * v.b, (v, a) => r`$${v.a} \times ${Math.round(v.b / 10) * 10} = ${v.a * Math.round(v.b / 10) * 10}$, then ${v.b > Math.round(v.b / 10) * 10 ? "add" : "take away"} $${v.a} \times ${Math.abs(v.b - Math.round(v.b / 10) * 10)}$: ${a}.`, { digits: 0, tol: 0 }),
    d("A fraction as a decimal", { a: [3, 5, 7], b: [8, 16, 11] }, (v) => r`Without paper, to three digits: $${v.a}/${v.b}$`, (v) => v.a / v.b, (v, a) => r`$1/${v.b} = ${f(1 / v.b, 4)}$, times ${v.a}: ${a}.`, { digits: 4, tol: 0.002 }),
    d("The edge of a quote", { b: [6, 6.5], a: [7.3, 7.5] }, (v) => r`The game pays the sum of two dice. Somebody makes you the market ${v.b} at ${v.a}. You buy. What do you expect to earn?`, (v) => 7 - v.a, (v, a) => r`The sum is worth 7. You pay ${v.a}, so ${a}. Selling at ${v.b} would bring ${f(v.b - 7, 1)}. Both lose: do not trade.`, { digits: 1 }),
  ],
  "21.8": [
    d("Counting trades", { n: [50, 200], p: [2, 5], g: [1.5, 3] }, (v) => r`A trader makes ${v.n} trades a day. Each earns ${v.p} basis points on average on ${v.g} million. What does a day bring, in thousand?`, (v) => (v.n * v.p * v.g * 1000) / 1e4, (v, a) => r`$${v.n} \times ${v.p / 1e4} \times ${v.g}$ million, which is ${a} thousand.`, { unit: "thousand", digits: 1 }),
    d("A validation check", { m: [10.4, 12.5], b: [10.1, 12.9], t: [0.25, 0.5] }, (v) => r`A desk's model says ${v.m} and the bank's own check ${v.b}. The tolerance is ${v.t}. How many times the tolerance is the gap?`, (v) => Math.abs(v.m - v.b) / v.t, (v, a) => r`$|${v.m} - ${v.b}|/${v.t} = ${a}$. ${Math.abs(v.m - v.b) > v.t ? "This goes back to the desk." : "This passes."}`, { digits: 2 }),
    d("Use of a limit", { v: [1.2, 2.1], L: [2, 3] }, (v) => r`A desk has a VaR of ${v.v} million and a limit of ${v.L} million. Which part of the limit is used, in percent?`, (v) => (100 * v.v) / v.L, (v, a) => r`$${v.v}/${v.L}$, which is ${a}%.${v.v > v.L ? " That is a breach, and risk management must act." : ""}`, { unit: "%", digits: 1 }),
  ],
};
