import { d, show as f, type Drill } from "@/lib/drill";
const r = String.raw;
const choose = (n: number, k: number) => Array.from({ length: k }, (_, i) => (n - i) / (i + 1)).reduce((a, b) => a * b, 1);

export const drills: Record<string, Drill[]> = {
  "4.1": [
    d("Back at the start", { n: [4, 6, 10, 20] }, (v) => r`A fair walk takes ${v.n} steps of size 1. What is the chance that it ends where it began?`, (v) => choose(v.n, v.n / 2) / 2 ** v.n, (v, a) => r`Half of the steps must go up: $\binom{${v.n}}{${v.n / 2}}/2^{${v.n}} = ${a}$.`, { digits: 4 }),
    d("Typical distance", { n: [25, 100, 2500], s: [1, 3] }, (v) => r`A fair walk takes ${v.n} steps of size ${v.s}. What is the standard deviation of its position?`, (v) => v.s * Math.sqrt(v.n), (v, a) => r`$${v.s}\sqrt{${v.n}} = ${a}$.`, { digits: 0 }),
    d("A walk with a lean", { p: [0.51, 0.55, 0.6], n: [100, 400] }, (v) => r`A walk steps up with probability ${v.p} and down otherwise. Where is it on average after ${v.n} steps?`, (v) => v.n * (2 * v.p - 1), (v, a) => r`One step brings $2 \times ${v.p} - 1 = ${f(2 * v.p - 1, 2)}$ on average. Times ${v.n} this is ${a}.`, { digits: 1 }),
  ],
  "4.2": [
    d("A fair game", { a: [10, 20, 30], b: [50, 100] }, (v) => r`You have ${v.a} and bet 1 on fair tosses until you own ${v.b} or nothing. What is the chance that you reach ${v.b}?`, (v) => v.a / v.b, (v, a) => r`The game is fair, so the average stays ${v.a}: $${v.b}p = ${v.a}$ and $p = ${a}$.`, { digits: 3 }),
    d("An unfair game", { p: [0.45, 0.48, 0.49], a: [10, 20], b: [30, 40] }, (v) => r`You have ${v.a} and bet 1 at a time, winning with probability ${v.p}. What is the chance to reach ${v.b} before zero?`, (v) => { const q = (1 - v.p) / v.p; return (1 - q ** v.a) / (1 - q ** v.b); }, (v, a) => r`With $\rho = ${f(1 - v.p, 2)}/${v.p} = ${f((1 - v.p) / v.p, 4)}$ the chance is $\frac{1 - \rho^{${v.a}}}{1 - \rho^{${v.b}}} = ${a}$.`, { digits: 4 }),
    d("How long it takes", { a: [10, 20], b: [50, 100] }, (v) => r`You have ${v.a} and bet 1 on fair tosses until you own ${v.b} or nothing. How many tosses does it take on average?`, (v) => v.a * (v.b - v.a), (v, a) => r`$a(b - a) = ${v.a} \times ${v.b - v.a} = ${a}$.`, { digits: 0 }),
  ],
  "4.3": [
    d("Long-run share", { a: [0.05, 0.1, 0.2], b: [0.2, 0.3, 0.5] }, (v) => r`A calm market turns wild with probability ${v.a} a day, and a wild one turns calm with probability ${v.b}. On which share of days is it wild in the long run?`, (v) => v.a / (v.a + v.b), (v, a) => r`As many switches go one way as the other: $(1 - \pi)\,${v.a} = \pi\,${v.b}$. So $\pi = ${a}$.`, { digits: 4 }),
    d("Two steps ahead", { a: [0.1, 0.2, 0.3], b: [0.4, 0.5] }, (v) => r`A calm market turns wild with probability ${v.a} a day, and a wild one turns calm with probability ${v.b}. It is calm today. What is the chance that it is wild in two days?`, (v) => (1 - v.a) * v.a + v.a * (1 - v.b), (v, a) => r`Calm then wild: $${f(1 - v.a, 1)} \times ${v.a}$. Wild and stays: $${v.a} \times ${f(1 - v.b, 1)}$. Together ${a}.`, { digits: 4 }),
    d("How long a mood lasts", { b: [0.05, 0.2, 0.25] }, (v) => r`A wild market turns calm with probability ${v.b} each day. How many days does a wild spell last on average?`, (v) => 1 / v.b, (v, a) => r`The length is geometric: $1/${v.b} = ${a}$.`, { unit: "days", digits: 1 }),
  ],
  "4.4": [
    d("Nothing for a while", { l: [2, 3, 6], m: [10, 20, 30] }, (v) => r`Jumps arrive as a Poisson process, ${v.l} an hour. What is the chance of none in the next ${v.m} minutes?`, (v) => Math.exp((-v.l * v.m) / 60), (v, a) => r`The average number is $${v.l} \times ${v.m}/60 = ${f((v.l * v.m) / 60, 3)}$, and $e^{-${f((v.l * v.m) / 60, 3)}} = ${a}$.`, { digits: 4 }),
    d("Which one comes first", { a: [2, 5], b: [3, 10] }, (v) => r`Buy orders arrive at the rate ${v.a} a minute and sell orders at ${v.b}, independently. What is the chance that the next order is a buy?`, (v) => v.a / (v.a + v.b), (v, a) => r`$\frac{${v.a}}{${v.a} + ${v.b}} = ${a}$.`, { digits: 4 }),
    d("Spread of a random sum", { l: [4, 9, 25], m: [0, 1], s: [2, 3] }, (v) => r`In a year there are on average ${v.l} jumps, a Poisson number. Each has the mean ${v.m} and the standard deviation ${v.s}, independently. What is the standard deviation of their sum?`, (v) => Math.sqrt(v.l * (v.m ** 2 + v.s ** 2)), (v, a) => r`For a compound Poisson sum the variance is $\lambda\,\mathbb E[J^2] = ${v.l} \times (${v.m ** 2} + ${v.s ** 2})$. The root is ${a}.`, { digits: 3 }),
  ],
  "4.5": [
    d("What you know after some tosses", { n: [3, 4, 5], k: [1, 2] }, (v) => r`You toss a coin ${v.n} times and have seen the first ${v.k}. Into how many groups does your information sort the $2^{${v.n}}$ possible rows?`, (v) => 2 ** v.k, (v, a) => r`Rows with the same first ${v.k} tosses cannot be told apart. There are $2^{${v.k}} = ${a}$ groups.`, { digits: 0, tol: 0 }),
    d("Events you can decide", { k: [1, 2, 3] }, (v) => r`You have seen ${v.k} coin tosses. How many events are in the sigma-algebra that describes your knowledge?`, (v) => 2 ** (2 ** v.k), (v, a) => r`There are $2^{${v.k}} = ${2 ** v.k}$ groups. An event is any choice of groups: $2^{${2 ** v.k}} = ${a}$.`, { digits: 0, tol: 0 }),
    d("The estimate along the way", { n: [10, 20], k: [4, 6], h: [3, 4] }, (v) => r`After ${v.k} of ${v.n} fair tosses you have ${v.h} heads. What is the expected total, given what you know?`, (v) => v.h + (v.n - v.k) / 2, (v, a) => r`The ${v.h} heads are known. The other ${v.n - v.k} tosses bring $${v.n - v.k}/2$ on average. Together ${a}.`, { digits: 1 }),
  ],
  "4.6": [
    d("The correction that makes a martingale", { s: [1, 2, 3] }, (v) => r`$S_n$ is a sum of $n$ independent steps of $\pm ${v.s}$, and $S_n^2 - cn$ is a martingale. What is $c$?`, (v) => v.s ** 2, (v, a) => r`$\mathbb E[S_{n+1}^2 \mid \mathcal F_n] = S_n^2 + ${v.s}^2$. So $c = ${a}$.`, { digits: 0, tol: 0 }),
    d("An exponential martingale", { u: [1.1, 1.2, 1.5], d: [0.8, 0.9] }, (v) => r`Each day a price is multiplied by ${v.u} or ${v.d}. With which probability of ${v.u} is the price a martingale?`, (v) => (1 - v.d) / (v.u - v.d), (v, a) => r`$${v.u}p + ${v.d}(1 - p) = 1$ gives $p = \frac{${f(1 - v.d, 1)}}{${f(v.u - v.d, 1)}} = ${a}$.`, { digits: 4 }),
    d("An urn", { w: [1, 2, 3], b: [1, 4] }, (v) => r`An urn holds ${v.w} white and ${v.b} black balls. You draw one, put it back and add another of its colour, again and again. What is the expected share of white balls after 100 rounds?`, (v) => v.w / (v.w + v.b), (v, a) => r`The share is a martingale, so its expectation stays at the start: $${v.w}/${v.w + v.b} = ${a}$.`, { digits: 4 }),
  ],
  "4.7": [
    d("The loss of the doubler", { k: [5, 8, 10] }, (v) => r`You bet 1 on a fair coin and double after every loss, until you win once. Your money lasts for ${v.k} bets. How much do you lose if all of them fail?`, (v) => 2 ** v.k - 1, (v, a) => r`$1 + 2 + \dots + 2^{${v.k - 1}} = 2^{${v.k}} - 1 = ${a}$. This happens with probability $2^{-${v.k}}$, which makes the average result exactly zero.`, { digits: 0, tol: 0 }),
    d("Expected time to leave", { a: [3, 5, 10], b: [4, 8] }, (v) => r`A fair walk of steps 1 starts at 0 and stops at $-${v.a}$ or $+${v.b}$. How many steps does it take on average?`, (v) => v.a * v.b, (v, a) => r`$S_n^2 - n$ is a martingale, so $\mathbb E[T] = \mathbb E[S_T^2] = ${v.a ** 2}\cdot\frac{${v.b}}{${v.a + v.b}} + ${v.b ** 2}\cdot\frac{${v.a}}{${v.a + v.b}} = ${a}$.`, { digits: 0 }),
    d("Wald's equation", { m: [2, 3.5, 5], p: [0.1, 0.25] }, (v) => r`You draw independent numbers with the mean ${v.m}. After each draw you stop with probability ${v.p}, without looking at the number. What is the expected sum?`, (v) => v.m / v.p, (v, a) => r`$\mathbb E[S_T] = \mathbb E[T]\,\mathbb E[X] = \frac{1}{${v.p}} \times ${v.m} = ${a}$.`, { digits: 1 }),
  ],
};
