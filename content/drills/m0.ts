import { d, show as f, type Drill } from "@/lib/drill";
const r = String.raw;

export const drills: Record<string, Drill[]> = {
  "0.1": [
    d("From simple to log return", { a: [80, 100, 125], b: [90, 110, 140] }, (v) => r`A share goes from ${v.a} to ${v.b}. What is its log return, in percent?`, (v) => 100 * Math.log(v.b / v.a), (v, a) => r`The log return is $\ln(${v.b}/${v.a}) = \ln ${f(v.b / v.a, 4)}$, which is ${a} percent.`, { unit: "%" }),
    d("Down and up again", { x: [10, 20, 25, 40, 50] }, (v) => r`A share falls by ${v.x}%. By how many percent must it rise to be back where it started?`, (v) => (100 * v.x) / (100 - v.x), (v, a) => r`After the fall $${f(1 - v.x / 100, 2)}$ of the price is left. It needs the factor $1/${f(1 - v.x / 100, 2)}$, a rise of ${a}%. In log returns the two moves have the same size.`, { unit: "%" }),
    d("How long to double", { g: [3, 4, 6, 8, 12] }, (v) => r`Money grows at ${v.g}% a year, compounded continuously. After how many years has it doubled?`, (v) => Math.log(2) / (v.g / 100), (v, a) => r`Solve $e^{${v.g / 100}\,t} = 2$. So $t = \ln 2/${v.g / 100} = ${a}$.`, { unit: "years" }),
  ],
  "0.2": [
    d("Slope of a power", { k: [2, 3, 4], x: [2, 3, 5] }, (v) => r`What is the slope of $f(x) = x^${v.k}$ at $x = ${v.x}$?`, (v) => v.k * v.x ** (v.k - 1), (v, a) => r`$f'(x) = ${v.k}x^{${v.k - 1}}$, and at ${v.x} this is ${a}.`, { digits: 0 }),
    d("A price move from a slope", { D: [-450, -720, -910], b: [5, 10, 25] }, (v) => r`The value of a bond changes with its yield $y$ at the rate $dP/dy = ${v.D}$, with $y$ as a decimal. About how much does the value change when the yield rises by ${v.b} basis points? One basis point is 0.0001.`, (v) => v.D * v.b * 1e-4, (v, a) => r`The change is about slope times move: $${v.D} \times ${f(v.b * 1e-4, 4)} = ${a}$.`, { digits: 3 }),
    d("Chain rule", { s: [0.1, 0.2, 0.3], t: [1, 2, 4] }, (v) => r`$g(t) = e^{-${v.s}t^2}$. What is $g'(${v.t})$?`, (v) => -2 * v.s * v.t * Math.exp(-v.s * v.t ** 2), (v, a) => r`The inside has the slope $-${f(2 * v.s, 1)}t$. So $g'(t) = -${f(2 * v.s, 1)}\,t\,e^{-${v.s}t^2}$, and at $t = ${v.t}$ this is ${a}.`, { digits: 4 }),
  ],
  "0.3": [
    d("Second-order guess", { x: [0.1, 0.2, 0.3] }, (v) => r`Use the Taylor series of $e^x$ around 0 up to the second order. What does it give at $x = ${v.x}$?`, (v) => 1 + v.x + v.x ** 2 / 2, (v, a) => r`$1 + x + x^2/2 = 1 + ${v.x} + ${f(v.x ** 2 / 2, 4)} = ${a}$. The exact value is ${f(Math.exp(v.x), 4)}.`, { digits: 4, tol: 0.0005 }),
    d("Delta and gamma", { D: [0.4, 0.5, 0.6], G: [0.02, 0.03, 0.05], m: [-4, -2, 3, 5] }, (v) => r`An option has the delta ${v.D} and the gamma ${v.G}. The share moves by ${v.m}. By how much does the option change, to second order?`, (v) => v.D * v.m + 0.5 * v.G * v.m ** 2, (v, a) => r`$\Delta\,m + \tfrac12\Gamma m^2 = ${f(v.D * v.m, 2)} + ${f(0.5 * v.G * v.m ** 2, 3)} = ${a}$.`, { digits: 3 }),
    d("What volatility costs", { s: [10, 20, 30, 40] }, (v) => r`A share makes $+${v.s}\%$ or $-${v.s}\%$ with equal chance. What is its average log return to second order, in percent?`, (v) => -0.5 * (v.s / 100) ** 2 * 100, (v, a) => r`$\ln(1+x) \approx x - x^2/2$. The first term averages to zero. What is left is $-\tfrac12 \times ${v.s / 100}^2$, or ${a}%.`, { unit: "%", tol: 0.01 }),
  ],
  "0.4": [
    d("Area under a power", { k: [1, 2, 3], b: [2, 3, 4] }, (v) => r`What is $\int_0^${v.b} x^${v.k}\,dx$?`, (v) => v.b ** (v.k + 1) / (v.k + 1), (v, a) => r`$\left[\frac{x^{${v.k + 1}}}{${v.k + 1}}\right]_0^{${v.b}} = ${a}$.`, { digits: 3 }),
    d("An average as an area", { l: [0.5, 1, 2, 4] }, (v) => r`A waiting time has the density $${v.l}e^{-${v.l}x}$ for $x > 0$. What is its average?`, (v) => 1 / v.l, (v, a) => r`Integrate $x \cdot ${v.l}e^{-${v.l}x}$ by parts. The result is $1/${v.l} = ${a}$.`),
    d("Average payoff", { K: [0.2, 0.4, 0.5, 0.7] }, (v) => r`$U$ is uniform on $[0, 1]$. What is the average of $\max(U - ${v.K}, 0)$?`, (v) => (1 - v.K) ** 2 / 2, (v, a) => r`$\int_{${v.K}}^1 (u - ${v.K})\,du$ is a triangle with both sides ${f(1 - v.K, 1)}. Its area is ${a}.`, { digits: 4 }),
  ],
  "0.5": [
    d("Length of a gradient", { x: [1, 2, 3], y: [1, 2, 4] }, (v) => r`$f(x, y) = x^2 + xy$. How long is its gradient at $(${v.x}, ${v.y})$?`, (v) => Math.hypot(2 * v.x + v.y, v.x), (v, a) => r`The gradient is $(2x + y,\ x) = (${2 * v.x + v.y},\ ${v.x})$. Its length is $\sqrt{${(2 * v.x + v.y) ** 2} + ${v.x ** 2}} = ${a}$.`, { digits: 3 }),
    d("Best under a budget", { B: [12, 20, 30], p: [1, 2, 4] }, (v) => r`Maximise $xy$ when $${v.p}x + y = ${v.B}$. What is the largest value?`, (v) => v.B ** 2 / (4 * v.p), (v, a) => r`Lagrange gives $y = ${v.p}\lambda$ and $x = \lambda$. Both parts of the budget are equal: $${v.p}x = y = ${v.B / 2}$. So $xy = ${a}$.`),
    d("Chain rule with two inputs", { a: [2, 3, 5], b: [-1, 1, 4] }, (v) => r`$z = xy$ with $x = ${v.a}t$ and $y = t^2 + ${v.b}$. What is $dz/dt$ at $t = 1$?`, (v) => v.a * (1 + v.b) + v.a * 2, (v, a) => r`$\frac{dz}{dt} = y\,x' + x\,y' = ${1 + v.b} \times ${v.a} + ${v.a} \times 2 = ${a}$.`, { digits: 0 }),
  ],
  "0.6": [
    d("A day's profit", { a: [10, 20, -15], b: [5, -8, 12], x: [1.5, -2], y: [3, -1] }, (v) => r`You hold ${v.a} units of A and ${v.b} units of B (a minus means short). A moves by ${v.x} and B by ${v.y}. What is your profit?`, (v) => v.a * v.x + v.b * v.y, (v, a) => r`The dot product: $(${v.a})(${v.x}) + (${v.b})(${v.y}) = ${a}$.`, { digits: 1 }),
    d("Variance of a portfolio", { w: [30, 50, 60], r: [-0.5, 0, 0.5] }, (v) => r`A has the volatility 20% and B 30%. Their correlation is ${v.r}. You put ${v.w}% in A and the rest in B. What is the portfolio's volatility, in percent?`, (v) => { const w = v.w / 100; return 100 * Math.sqrt((w * 0.2) ** 2 + ((1 - w) * 0.3) ** 2 + 2 * v.r * w * (1 - w) * 0.06); }, (v, a) => r`The variance is $w^\top \Sigma w = ${v.w / 100}^2 \times 0.04 + ${f(1 - v.w / 100, 1)}^2 \times 0.09 + 2 \times ${v.w / 100} \times ${f(1 - v.w / 100, 1)} \times ${f(v.r * 0.06, 3)}$. Its root is ${a}%.`, { unit: "%" }),
    d("Angle between two bets", { a: [1, 2], b: [1, 3], c: [-1, 1, 2] }, (v) => r`What is the cosine of the angle between $(${v.a}, ${v.b})$ and $(1, ${v.c})$?`, (v) => (v.a + v.b * v.c) / (Math.hypot(v.a, v.b) * Math.hypot(1, v.c)), (v, a) => r`Dot product over both lengths: $\frac{${v.a + v.b * v.c}}{\sqrt{${v.a ** 2 + v.b ** 2}}\sqrt{${1 + v.c ** 2}}} = ${a}$.`, { digits: 3 }),
  ],
  "0.7": [
    d("The larger eigenvalue", { a: [2, 3, 5], b: [1, 2, 4] }, (v) => r`What is the larger eigenvalue of $\begin{pmatrix} ${v.a} & ${v.b} \\ ${v.b} & ${v.a} \end{pmatrix}$?`, (v) => v.a + v.b, (v, a) => r`The vector $(1, 1)$ goes to $${v.a + v.b}\,(1, 1)$, and $(1, -1)$ goes to $${v.a - v.b}\,(1, -1)$. The larger one is ${a}.`, { digits: 0 }),
    d("The lowest allowed correlation", { n: [3, 5, 11, 21] }, (v) => r`All pairs of ${v.n} shares have the same correlation $\rho$. What is the lowest $\rho$ that gives a valid matrix?`, (v) => -1 / (v.n - 1), (v, a) => r`The eigenvalue of $(1, \dots, 1)$ is $1 + ${v.n - 1}\rho$. It must not be negative, so $\rho \ge -1/${v.n - 1} = ${a}$.`, { digits: 4 }),
    d("A Cholesky entry", { s: [20, 30, 40], r: [0.3, 0.5, 0.6, 0.8] }, (v) => r`Two shares have the volatilities 20% and ${v.s}% and the correlation ${v.r}. In the Cholesky factor $L$ of their covariance matrix, what is the lower right entry, in percent?`, (v) => v.s * Math.sqrt(1 - v.r ** 2), (v, a) => r`$L_{22} = \sigma_2\sqrt{1 - \rho^2} = ${v.s} \times \sqrt{1 - ${f(v.r ** 2, 2)}} = ${a}$. It is the part of the second share that the first does not explain.`, { unit: "%" }),
  ],
  "0.8": [
    d("Back to the average", { k: [0.5, 1, 2], x: [4, 6, 10], t: [0.5, 1, 2] }, (v) => r`$x' = -${v.k}\,(x - 2)$ and $x(0) = ${v.x}$. What is $x(${v.t})$?`, (v) => 2 + (v.x - 2) * Math.exp(-v.k * v.t), (v, a) => r`The distance from 2 shrinks exponentially: $x(t) = 2 + ${v.x - 2}e^{-${v.k}t}$. At $t = ${v.t}$ this is ${a}.`, { digits: 3 }),
    d("Half-life", { k: [0.25, 0.5, 2, 5] }, (v) => r`A distance decays as $x' = -${v.k}x$, with time in years. After how many years is half of it left?`, (v) => Math.log(2) / v.k, (v, a) => r`$e^{-${v.k}t} = \tfrac12$ gives $t = \ln 2/${v.k} = ${a}$.`, { unit: "years", digits: 3 }),
    d("How far heat spreads", { t: [1, 2, 4, 9], D: [0.5, 2] }, (v) => r`All heat starts at one point and follows $u_t = ${v.D}\,u_{xx}$. What is the standard deviation of its profile at $t = ${v.t}$?`, (v) => Math.sqrt(2 * v.D * v.t), (v, a) => r`The profile is a normal density with the variance $2Dt = ${2 * v.D * v.t}$. The root is ${a}.`, { digits: 3 }),
  ],
};
