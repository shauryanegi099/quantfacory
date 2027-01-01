import { d, show as f, type Drill } from "@/lib/drill";
const r = String.raw;

export const drills: Record<string, Drill[]> = {
  "9.1": [
    d("Cost of a market order", { b: [99.98, 99.95], a: [100.02, 100.05], n: [500, 2000] }, (v) => r`The best bid is ${v.b} and the best ask ${v.a}. You buy ${v.n} shares at once and sell them at once. What do you lose, without fees?`, (v) => v.n * (v.a - v.b), (v, a) => r`You pay the whole spread on each share: $${v.n} \times ${f(v.a - v.b, 2)} = ${a}$.`),
    d("Walking up the book", { q: [300, 500], p: [50.1, 50.2], n: [800, 1000] }, (v) => r`The book offers ${v.q} shares at 50.00 and many more at ${v.p}. You buy ${v.n} at the market. What is your average price?`, (v) => (v.q * 50 + (v.n - v.q) * v.p) / v.n, (v, a) => r`$\frac{${v.q} \times 50 + ${v.n - v.q} \times ${v.p}}{${v.n}} = ${a}$.`, { digits: 4, tol: 0.0002 }),
    d("A margin call", { m: [10, 12, 15], k: [4, 6, 8] }, (v) => r`A future trades at 1000 and needs a margin of ${v.m}%. You buy one and pay in exactly this margin. The price falls by ${v.k}%. Which share of your margin is gone, in percent?`, (v) => (100 * v.k) / v.m, (v, a) => r`You lose ${v.k * 10} of ${v.m * 10}: ${a}%.`, { unit: "%", digits: 1 }),
  ],
  "9.2": [
    d("Present value", { r: [3, 5, 8], T: [2, 5, 10] }, (v) => r`You will get 1000 in ${v.T} years. The rate is ${v.r}% with continuous compounding. What is this worth today?`, (v) => 1000 * Math.exp((-v.r * v.T) / 100), (v, a) => r`$1000\,e^{-${v.r / 100} \times ${v.T}} = ${a}$.`, { tol: 0.002 }),
    d("Price of a coupon bond", { c: [3, 5, 7], y: [4, 6], n: [2, 3] }, (v) => r`A bond pays a coupon of ${v.c} at the end of each of ${v.n} years and 100 at the end. Its yield is ${v.y}% with yearly compounding. What does it cost?`, (v) => { const q = 1 + v.y / 100; return Array.from({ length: v.n }, (_, i) => v.c / q ** (i + 1)).reduce((a, b) => a + b, 0) + 100 / q ** v.n; }, (v, a) => r`$\sum_{k=1}^{${v.n}} \frac{${v.c}}{${f(1 + v.y / 100, 2)}^k} + \frac{100}{${f(1 + v.y / 100, 2)}^{${v.n}}} = ${a}$. It is ${v.c > v.y ? "above" : "below"} 100, because the coupon is ${v.c > v.y ? "above" : "below"} the yield.`, { tol: 0.001 }),
    d("A growing payment for ever", { c: [5, 10], r: [6, 8], g: [0, 2, 3] }, (v) => r`A right pays ${v.c} in one year and then ${v.g}% more each year, for ever. The rate is ${v.r}%. What is it worth?`, (v) => (100 * v.c) / (v.r - v.g), (v, a) => r`$\frac{C}{r - g} = \frac{${v.c}}{${f((v.r - v.g) / 100, 2)}} = ${a}$.`),
  ],
  "9.3": [
    d("Price after a dividend", { s: [80, 120, 250], c: [2, 5] }, (v) => r`A share closes at ${v.s}. The next morning it trades without its dividend of ${v.c}. At which price does it open if nothing else happens?`, (v) => v.s - v.c, (v, a) => r`The buyer no longer gets ${v.c}. So ${v.s} − ${v.c} = ${a}.`, { tol: 0.001 }),
    d("Weight in an index", { a: [200, 500], b: [300, 400] }, (v) => r`An index weighs companies by their value. Three companies are worth ${v.a}, ${v.b} and 100 billion. The first rises by 10%, the others stay. By how many percent does the index rise?`, (v) => (10 * v.a) / (v.a + v.b + 100), (v, a) => r`Its weight is $${v.a}/${v.a + v.b + 100}$. Times 10% this is ${a}%.`, { unit: "%" }),
    d("A cross rate", { a: [1.05, 1.1], b: [140, 150, 155] }, (v) => r`One euro costs ${v.a} dollars, and one dollar costs ${v.b} yen. How many yen does one euro cost?`, (v) => v.a * v.b, (v, a) => r`$${v.a} \times ${v.b} = ${a}$. The dollars cancel.`, { tol: 0.001 }),
  ],
  "9.4": [
    d("A forward on a share", { S: [100, 250], r: [3, 6], q: [0, 2], T: [0.5, 2] }, (v) => r`A share costs ${v.S}. The rate is ${v.r}%, the dividend yield ${v.q}%, both continuous. What is the fair forward price for ${v.T} year(s)?`, (v) => v.S * Math.exp(((v.r - v.q) * v.T) / 100), (v, a) => r`$${v.S}\,e^{(${v.r / 100} - ${v.q / 100}) \times ${v.T}} = ${a}$.`, { tol: 0.001 }),
    d("Value of an old forward", { K: [95, 100], F: [105, 112], r: [2, 5] }, (v) => r`You agreed to buy at ${v.K}. A new forward for the same day, one year from now, is at ${v.F}. The rate is ${v.r}%. What is your contract worth?`, (v) => (v.F - v.K) * Math.exp(-v.r / 100), (v, a) => r`Lock in the difference and discount it: $(${v.F} - ${v.K})\,e^{-${v.r / 100}} = ${a}$.`),
    d("The rate inside a forward", { S: [100], F: [101, 102.5, 104], T: [0.25, 0.5, 1] }, (v) => r`A share without dividends costs ${v.S}, and its forward for ${v.T} year(s) is ${v.F}. Which continuous rate does this imply, in percent?`, (v) => (100 * Math.log(v.F / v.S)) / v.T, (v, a) => r`$\frac{\ln(${v.F}/${v.S})}{${v.T}}$, which is ${a}%.`, { unit: "%" }),
  ],
  "9.5": [
    d("Profit of a call", { K: [100, 105], c: [3, 6], S: [98, 110, 125] }, (v) => r`You buy a call with the strike ${v.K} for ${v.c}. The share ends at ${v.S}. What is your profit, without interest?`, (v) => Math.max(v.S - v.K, 0) - v.c, (v, a) => r`$\max(${v.S} - ${v.K}, 0) - ${v.c} = ${a}$.`),
    d("Where a put pays back", { K: [90, 100], p: [2.5, 4, 7] }, (v) => r`You buy a put with the strike ${v.K} for ${v.p}. Below which share price do you make a profit?`, (v) => v.K - v.p, (v, a) => r`$${v.K} - S > ${v.p}$ means $S < ${a}$.`, { tol: 0.001 }),
    d("Time value", { S: [102, 110], K: [95, 100], c: [16, 18] }, (v) => r`A call with the strike ${v.K} costs ${v.c}, and the share costs ${v.S}. How much of the price is time value?`, (v) => v.c - (v.S - v.K), (v, a) => r`Exercised now it would give $${v.S} - ${v.K} = ${v.S - v.K}$. The rest, ${a}, is time value.`),
  ],
  "9.6": [
    d("A call spread", { a: [95, 100], b: [110, 120], c: [3, 5] }, (v) => r`You buy a call with the strike ${v.a} and sell one with ${v.b}. Together this costs ${v.c}. What is the most you can earn?`, (v) => v.b - v.a - v.c, (v, a) => r`Above ${v.b} the payoff stays at ${v.b - v.a}. Less the cost this is ${a}.`, { digits: 0 }),
    d("A straddle", { K: [50, 100], p: [4, 8], S: [45, 97, 115] }, (v) => r`You buy a call and a put, both with the strike ${v.K}, for ${v.p} together. The share ends at ${v.S}. What is your profit?`, (v) => Math.abs(v.S - v.K) - v.p, (v, a) => r`$|${v.S} - ${v.K}| - ${v.p} = ${a}$.`, { digits: 0 }),
    d("A butterfly", { h: [5, 10], S: [97, 100, 104] }, (v) => r`You hold one call with the strike ${100 - v.h}, two sold calls with 100 and one call with ${100 + v.h}. The share ends at ${v.S}. What is the payoff?`, (v) => Math.max(v.h - Math.abs(v.S - 100), 0), (v, a) => r`The payoff is a tent with its top of ${v.h} at 100. At ${v.S} its height is ${a}.`, { digits: 0 }),
  ],
  "9.7": [
    d("A put from a call", { S: [100, 104], K: [95, 100], c: [13, 15.5], r: [2, 5] }, (v) => r`The share costs ${v.S} and pays no dividend. A one-year call with the strike ${v.K} costs ${v.c}. The rate is ${v.r}%. What must the put cost?`, (v) => v.c - v.S + v.K * Math.exp(-v.r / 100), (v, a) => r`$P = C - S + Ke^{-rT} = ${v.c} - ${v.S} + ${f(v.K * Math.exp(-v.r / 100), 3)} = ${a}$.`),
    d("The lowest price of a call", { S: [110, 120], K: [90, 100], r: [3, 6] }, (v) => r`The share costs ${v.S} and pays no dividend, and the rate is ${v.r}%. What is the least a one-year call with the strike ${v.K} can cost?`, (v) => v.S - v.K * Math.exp(-v.r / 100), (v, a) => r`$S - Ke^{-rT} = ${v.S} - ${f(v.K * Math.exp(-v.r / 100), 3)} = ${a}$. This is more than the ${v.S - v.K} from exercise now.`),
    d("The middle strike", { a: [12, 14], b: [4, 5] }, (v) => r`Calls with the strikes 90 and 110 cost ${v.a} and ${v.b}. What is the most a call with the strike 100 can cost without arbitrage?`, (v) => (v.a + v.b) / 2, (v, a) => r`The price is convex in the strike, so the middle is at most the average: ${a}. Above it, sell two in the middle and buy one of each side.`),
  ],
  "9.8": [
    d("Par rate of a swap", { a: [0.97, 0.98], b: [0.93, 0.95], c: [0.88, 0.9] }, (v) => r`The discount factors for 1, 2 and 3 years are ${v.a}, ${v.b} and ${v.c}. What is the par rate of a three-year swap with yearly payments, in percent?`, (v) => (100 * (1 - v.c)) / (v.a + v.b + v.c), (v, a) => r`$\frac{1 - ${v.c}}{${v.a} + ${v.b} + ${v.c}}$, which is ${a}%.`, { unit: "%", digits: 3, tol: 0.005 }),
    d("Value to the payer", { k: [3, 4], s: [4.5, 5], A: [2.8, 4.5] }, (v) => r`You pay ${v.k}% in an old swap on 1,000,000. The par rate is now ${v.s}%, and the discount factors of the years that are left add to ${v.A}. What is the swap worth to you?`, (v) => 1e4 * (v.s - v.k) * v.A, (v, a) => r`$1{,}000{,}000 \times (${v.s / 100} - ${v.k / 100}) \times ${v.A} = ${a}$.`, { digits: 0 }),
    d("One exchange", { f: [3.2, 4.1, 5], k: [4, 4.5] }, (v) => r`In a swap on 10,000,000 you pay ${v.k}% and get the floating rate. For the last half year it was ${v.f}%. What do you receive net? (A minus means that you pay.)`, (v) => 1e5 * (v.f - v.k) * 0.5, (v, a) => r`$10{,}000{,}000 \times (${f(v.f / 100, 3)} - ${f(v.k / 100, 3)}) \times 0.5 = ${a}$.`, { digits: 0 }),
  ],
};
