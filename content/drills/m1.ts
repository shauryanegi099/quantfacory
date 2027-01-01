import { d, show as f, type Drill } from "@/lib/drill";
import { normCdf } from "@/lib/quant/normal";
const r = String.raw;

export const drills: Record<string, Drill[]> = {
  "1.1": [
    d("Compounding in a loop", { r: [4, 6, 8], n: [5, 10, 20] }, (v) => r`A loop starts with 1000 and multiplies by $1 + ${v.r / 100}$ in each of ${v.n} years. What is the last number?`, (v) => 1000 * (1 + v.r / 100) ** v.n, (v, a) => r`$1000 \times ${f(1 + v.r / 100, 2)}^{${v.n}} = ${a}$.`, { tol: 0.001 }),
    d("Monthly or yearly", { r: [6, 9, 12, 18] }, (v) => r`A loan costs ${v.r}% a year, charged monthly at one twelfth. What is the true yearly rate, in percent?`, (v) => 100 * ((1 + v.r / 1200) ** 12 - 1), (v, a) => r`$(1 + ${f(v.r / 1200, 5)})^{12} - 1$, which is ${a}%.`, { unit: "%", tol: 0.003 }),
    d("Saving every year", { c: [100, 500], r: [3, 5], n: [3, 10] }, (v) => r`A loop runs ${v.n} times. Each time it adds interest of ${v.r}% to the balance and then pays in ${v.c}. It starts at 0. What is the last balance?`, (v) => (v.c * ((1 + v.r / 100) ** v.n - 1)) / (v.r / 100), (v, a) => r`The payments form a geometric sum: $${v.c}\,\frac{${f(1 + v.r / 100, 2)}^{${v.n}} - 1}{${v.r / 100}} = ${a}$.`, { tol: 0.002 }),
  ],
  "1.2": [
    d("Shape of a product", { a: [50, 250, 1000], b: [3, 8, 40], c: [1, 5] }, (v) => r`A table of returns has the shape (${v.a}, ${v.b}), and a matrix of weights has the shape (${v.b}, ${v.c}). How many numbers does their matrix product hold?`, (v) => v.a * v.c, (v, a) => r`The inner sizes match and vanish. The product has the shape (${v.a}, ${v.c}), which is ${a} numbers.`, { digits: 0, tol: 0 }),
    d("Memory of an array", { n: [1000, 5000, 20000], m: [252, 1000] }, (v) => r`An array of ${v.n} times ${v.m} numbers uses 8 bytes for each. How many megabytes is that, with a million bytes in one?`, (v) => (v.n * v.m * 8) / 1e6, (v, a) => r`$${v.n} \times ${v.m} \times 8 / 10^6 = ${a}$.`, { unit: "MB" }),
    d("Scenario profit", { a: [100, -50, 200], g: [-3, -1, 2], h: [-2, 4] }, (v) => r`A position has the sensitivities ${v.a} to the market and 30 to rates. A scenario moves the market by ${v.g} and rates by ${v.h}. What does the linear model say?`, (v) => v.a * v.g + 30 * v.h, (v, a) => r`$${v.a} \times (${v.g}) + 30 \times (${v.h}) = ${a}$.`, { digits: 0 }),
  ],
  "1.3": [
    d("Error of a forward difference", { h: [0.1, 0.01, 0.2], x: [0, 1] }, (v) => r`You estimate the slope of $e^x$ at $x = ${v.x}$ by $(e^{x+h} - e^x)/h$ with $h = ${v.h}$. By how much is it too high?`, (v) => Math.exp(v.x) * ((Math.exp(v.h) - 1) / v.h - 1), (v, a) => r`The leading error is $\tfrac{h}{2}f'' = ${f((v.h / 2) * Math.exp(v.x), 4)}$. The full error is ${a}.`, { digits: 5, tol: 0.02 }),
    d("Halving the step", { e: [0.008, 0.02, 0.0004] }, (v) => r`A central difference has the error ${v.e}, and rounding plays no role yet. You halve the step. About what error is left?`, (v) => v.e / 4, (v, a) => r`The error of a central difference falls like $h^2$. Half the step leaves a quarter: ${a}.`, { digits: 5 }),
    d("The best step", { k: [2, 8, 18] }, (v) => r`The error of a difference is $\tfrac{h}{2} \times ${v.k} + \frac{4 \times 10^{-16}}{h}$. Which $h$ makes it smallest? Give it in units of $10^{-8}$.`, (v) => Math.sqrt(8 / v.k), (v, a) => r`Set the slope to zero: $${v.k}/2 = 4 \times 10^{-16}/h^2$. So $h = \sqrt{8/${v.k}} \times 10^{-8} = ${a} \times 10^{-8}$. A smaller step makes the total error larger.`, { digits: 3 }),
  ],
  "1.4": [
    d("A week of log returns", { a: [1, 2, -1], b: [-3, 1.5], c: [0.5, 2.5] }, (v) => r`Three days have the log returns ${v.a}%, ${v.b}% and ${v.c}%. What is the simple return over the three days, in percent?`, (v) => 100 * (Math.exp((v.a + v.b + v.c) / 100) - 1), (v, a) => r`Log returns add to ${f(v.a + v.b + v.c, 1)}%. The simple return is $e^{${f((v.a + v.b + v.c) / 100, 3)}} - 1$, which is ${a}%.`, { unit: "%", digits: 3 }),
    d("Daily to yearly volatility", { s: [0.8, 1, 1.5, 2] }, (v) => r`Daily log returns have a standard deviation of ${v.s}%. What is the yearly volatility with 252 trading days, in percent?`, (v) => v.s * Math.sqrt(252), (v, a) => r`$${v.s}\% \times \sqrt{252} = ${a}\%$, if the days are uncorrelated.`, { unit: "%" }),
    d("Rows that survive", { n: [500, 1000, 2500], w: [20, 60] }, (v) => r`A table holds ${v.n} daily prices. You compute log returns, then a rolling standard deviation over ${v.w} returns, and drop all rows with a gap. How many rows are left?`, (v) => v.n - v.w, (v, a) => r`The first return needs two prices, so one row is lost. The first window needs ${v.w} returns, so ${v.w - 1} more are lost. ${v.n} − 1 − ${v.w - 1} = ${a}.`, { digits: 0, tol: 0 }),
  ],
  "1.5": [
    d("Expected days beyond a limit", { n: [1000, 2500, 5000], k: [2, 3] }, (v) => r`Returns are normal. In ${v.n} days, how many do you expect further than ${v.k} standard deviations from the average, on either side? Use 0.0455 for 2 and 0.0027 for 3.`, (v) => v.n * (v.k === 2 ? 0.0455 : 0.0027), (v, a) => r`$${v.n} \times ${v.k === 2 ? 0.0455 : 0.0027} = ${a}$. Real markets show many more at 3.`, { digits: 1, tol: 0.02 }),
    d("Height of a bar", { c: [30, 45, 80], n: [500, 1000], w: [0.25, 0.5] }, (v) => r`A histogram shows densities. One bar is ${v.w} wide and holds ${v.c} of ${v.n} returns. How high is it?`, (v) => v.c / (v.n * v.w), (v, a) => r`The area of the bar is its share, $${v.c}/${v.n}$. Divided by the width this is ${a}.`, { digits: 3 }),
    d("A point on the QQ plot", { s: [1, 1.2, 2], p: [1, 5] }, (v) => r`A normal model has the mean 0 and the standard deviation ${v.s}%. At which return should the lowest ${v.p}% begin? Give percent. The normal quantiles are −2.326 for 1% and −1.645 for 5%.`, (v) => v.s * (v.p === 1 ? -2.326 : -1.645), (v, a) => r`$${v.s} \times (${v.p === 1 ? -2.326 : -1.645}) = ${a}$. If the data begin much lower, the left tail is heavier than the model's.`, { unit: "%" }),
  ],
  "1.6": [
    d("What one bet brings", { p: [0.45, 0.52, 0.55, 0.6], g: [1, 1.5] }, (v) => r`A bet of 1 wins ${v.g} with probability ${v.p} and otherwise loses 1. What is the average result?`, (v) => v.p * v.g - (1 - v.p), (v, a) => r`$${v.p} \times ${v.g} - ${f(1 - v.p, 2)} \times 1 = ${a}$.`, { digits: 3 }),
    d("Error of a simulation", { s: [1, 10, 25], n: [400, 10000, 40000] }, (v) => r`One simulated game has a standard deviation of ${v.s}. You average ${v.n} games. What is the standard error?`, (v) => v.s / Math.sqrt(v.n), (v, a) => r`$${v.s}/\sqrt{${v.n}} = ${a}$.`, { digits: 4 }),
    d("How many runs", { s: [5, 12, 20], e: [0.1, 0.05] }, (v) => r`One run has a standard deviation of ${v.s}. How many runs give a standard error of ${v.e}?`, (v) => (v.s / v.e) ** 2, (v, a) => r`$n = (${v.s}/${v.e})^2 = ${a}$. Half the error costs four times the runs.`, { digits: 0 }),
  ],
  "1.7": [
    d("Slope of a fitted line", { a: [1, 2, 4], b: [3, 5], c: [6, 9] }, (v) => r`Fit a line by least squares to the points $(0, ${v.a})$, $(1, ${v.b})$, $(2, ${v.c})$. What is its slope?`, (v) => (v.c - v.a) / 2, (v, a) => r`The $x$ values around their average are $-1, 0, 1$. The slope is $\frac{-${v.a} + ${v.c}}{2} = ${a}$. The middle point only moves the line up or down.`),
    d("Rate of a waiting time", { a: [1, 2], b: [3, 4], c: [5, 8] }, (v) => r`Waiting times of ${v.a}, ${v.b} and ${v.c} minutes come from an exponential distribution. What is the maximum likelihood estimate of its rate per minute?`, (v) => 3 / (v.a + v.b + v.c), (v, a) => r`$\ell(\lambda) = 3\ln\lambda - ${v.a + v.b + v.c}\lambda$ peaks at $3/${v.a + v.b + v.c} = ${a}$.`, { digits: 4 }),
    d("Share of variance explained", { s: [20, 45, 80], t: [100, 160] }, (v) => r`The squared errors of a fit add to ${v.s}. Around the plain average they add to ${v.t}. What is $R^2$?`, (v) => 1 - v.s / v.t, (v, a) => r`$1 - ${v.s}/${v.t} = ${a}$.`, { digits: 4 }),
  ],
  "1.8": [
    d("Yield of a zero bond", { P: [70, 82, 90], T: [3, 5] }, (v) => r`A bond pays 100 in ${v.T} years and nothing before. It costs ${v.P}. What is its yield with yearly compounding, in percent?`, (v) => 100 * ((100 / v.P) ** (1 / v.T) - 1), (v, a) => r`$(100/${v.P})^{1/${v.T}} - 1$, which is ${a}%.`, { unit: "%", digits: 3 }),
    d("One Newton step", { x: [2, 3], c: [5, 7] }, (v) => r`You look for the root of $x^2 - ${v.c}$ and start at ${v.x}. Where does one Newton step take you?`, (v) => v.x - (v.x ** 2 - v.c) / (2 * v.x), (v, a) => r`$${v.x} - \frac{${v.x ** 2 - v.c}}{${2 * v.x}} = ${a}$. The root is ${f(Math.sqrt(v.c), 4)}.`, { digits: 4, tol: 0.001 }),
    d("Steps of a bisection", { w: [1, 2, 8], e: [3, 6] }, (v) => r`A root lies in an interval of length ${v.w}. How many halvings bring the length below $10^{-${v.e}}$?`, (v) => Math.ceil(Math.log2(v.w * 10 ** v.e)), (v, a) => r`Each step halves the length: $${v.w}/2^n < 10^{-${v.e}}$ needs $n > \log_2(${v.w} \times 10^{${v.e}}) = ${f(Math.log2(v.w * 10 ** v.e), 2)}$. So ${a}.`, { digits: 0, tol: 0 }),
  ],
  "1.9": [
    d("Error of an estimated drift", { s: [15, 20, 30], T: [4, 10, 25] }, (v) => r`A share has a volatility of ${v.s}% a year. You estimate its yearly drift from ${v.T} years of daily log returns. What is the standard error, in percent?`, (v) => v.s / Math.sqrt(v.T), (v, a) => r`$\sigma/\sqrt T = ${v.s}/\sqrt{${v.T}} = ${a}$. Only the length of the history helps, not more prices a day.`, { unit: "%" }),
    d("Error of an estimated volatility", { s: [16, 20, 30], n: [50, 252, 1250] }, (v) => r`You estimate a volatility near ${v.s}% from ${v.n} normal daily returns. About how large is its standard error, in percentage points?`, (v) => v.s / Math.sqrt(2 * v.n), (v, a) => r`$\sigma/\sqrt{2n} = ${v.s}/\sqrt{${2 * v.n}} = ${a}$.`, { digits: 3, tol: 0.015 }),
    d("Chance to end lower", { m: [4, 6, 8], s: [16, 20] }, (v) => r`Yearly log returns are normal with the mean ${v.m}% and the volatility ${v.s}%. What is the chance of a loss over 4 years?`, (v) => normCdf((-v.m * 4) / (v.s * 2)), (v, a) => r`Over 4 years the mean is ${4 * v.m}% and the standard deviation $${v.s} \times 2 = ${2 * v.s}\%$. So $\Phi(-${4 * v.m}/${2 * v.s}) = ${a}$.`, { digits: 4, tol: 0.015 }),
  ],
};
