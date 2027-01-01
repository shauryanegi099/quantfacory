import { d, show as f, type Drill } from "@/lib/drill";
import { normCdf as N, normPdf } from "@/lib/quant/normal";
const r = String.raw;

export const drills: Record<string, Drill[]> = {
  "7.1": [
    d("The term that does not vanish", { T: [1, 2, 4], w: [1, 3] }, (v) => r`What is $\int_0^${v.T} W_t\,dW_t$ on a path that ends at $W_${v.T} = ${v.w}$?`, (v) => (v.w ** 2 - v.T) / 2, (v, a) => r`$\tfrac12(W_T^2 - T) = \tfrac12(${v.w ** 2} - ${v.T}) = ${a}$. Ordinary calculus would leave out the $-T$.`, { digits: 1 }),
    d("Two ways to add", { T: [1, 2, 5] }, (v) => r`You add $W \cdot \Delta W$ over $[0, ${v.T}]$, once with the left end of each piece and once with the right end. By how much does the right sum exceed the left one, for very small pieces?`, (v) => v.T, (v, a) => r`The difference is $\sum(\Delta W)^2$, which goes to the length of the time, ${a}.`, { digits: 0 }),
    d("The average of a square", { s: [0.5, 2, 3], t: [1, 4] }, (v) => r`What is the average of $(${v.s}W_${v.t})^2$?`, (v) => v.s ** 2 * v.t, (v, a) => r`$${v.s}^2 \times ${v.t} = ${a}$. The chain rule of ordinary calculus would predict zero.`),
  ],
  "7.2": [
    d("A simple strategy", { a: [2, 5], b: [-1, 3], x: [1, 2], y: [0.5, -1], z: [3] }, (v) => r`You hold ${v.a} units on $[0, 1)$ and ${v.b} on $[1, 2)$. The path has $W_0 = 0$, $W_1 = ${v.x}$ and $W_2 = ${v.y}$. What is $\int_0^2 H\,dW$?`, (v) => v.a * v.x + v.b * (v.y - v.x), (v, a) => r`Holding times move: $${v.a} \times ${v.x} + (${v.b}) \times (${f(v.y - v.x, 1)}) = ${a}$.`, { digits: 1 }),
    d("Spread of a simple strategy", { a: [1, 2], b: [3, 4], h: [1, 4] }, (v) => r`You hold ${v.a} unit(s) of $W$ on $[0, 1)$ and ${v.b} on $[1, ${1 + v.h})$. What is the standard deviation of the result?`, (v) => Math.sqrt(v.a ** 2 + v.b ** 2 * v.h), (v, a) => r`The moves are independent: $\sqrt{${v.a}^2 \cdot 1 + ${v.b}^2 \cdot ${v.h}} = ${a}$.`, { digits: 3 }),
    d("A bet that looks back", { T: [1, 2, 3] }, (v) => r`What is the average of $\int_0^${v.T} W_t^2\,dW_t$?`, () => 0, (v, a) => r`At each moment the holding $W_t^2$ is known before the next move, and that move averages zero. So the whole integral averages ${a}, for every end time.`, { digits: 0 }),
  ],
  "7.3": [
    d("The isometry", { k: [1, 2], T: [1, 2, 3] }, (v) => r`What is the variance of $\int_0^${v.T} t^${v.k}\,dW_t$?`, (v) => v.T ** (2 * v.k + 1) / (2 * v.k + 1), (v, a) => r`$\int_0^${v.T} t^{${2 * v.k}}\,dt = \frac{${v.T}^{${2 * v.k + 1}}}{${2 * v.k + 1}} = ${a}$.`, { digits: 4 }),
    d("A random holding", { T: [1, 2, 4] }, (v) => r`What is the variance of $\int_0^${v.T} W_t\,dW_t$?`, (v) => v.T ** 2 / 2, (v, a) => r`$\int_0^${v.T} \mathbb E[W_t^2]\,dt = \int_0^${v.T} t\,dt = ${a}$.`, { digits: 1 }),
    d("Covariance of two integrals", { a: [1, 2], b: [2, 3], T: [1, 2] }, (v) => r`What is the covariance of $\int_0^${v.T} ${v.a}\,dW_t$ and $\int_0^${v.T} ${v.b}t\,dW_t$?`, (v) => (v.a * v.b * v.T ** 2) / 2, (v, a) => r`$\int_0^${v.T} ${v.a} \cdot ${v.b}t\,dt = ${a}$.`),
  ],
  "7.4": [
    d("Drift of a power", { k: [2, 3, 4], w: [1, 2] }, (v) => r`What is the drift of $W_t^${v.k}$ at a moment when $W_t = ${v.w}$?`, (v) => (v.k * (v.k - 1) * v.w ** (v.k - 2)) / 2, (v, a) => r`The drift is $\tfrac12 f''(W) = \tfrac12 \cdot ${v.k} \cdot ${v.k - 1}\,W^{${v.k - 2}} = ${a}$.`, { digits: 1 }),
    d("Drift of a logarithm", { m: [5, 8, 12], s: [20, 30, 40] }, (v) => r`$dS = ${v.m / 100}\,S\,dt + ${v.s / 100}\,S\,dW$. What is the drift of $\ln S$, in percent a year?`, (v) => v.m - v.s ** 2 / 200, (v, a) => r`$\mu - \tfrac12\sigma^2 = ${v.m / 100} - \tfrac12 \times ${v.s / 100}^2$, which is ${a}%.`, { unit: "%", tol: 0.005 }),
    d("Fourth moment", { t: [1, 2, 3] }, (v) => r`Use Itô's lemma on $W^4$. What is $\mathbb E[W_${v.t}^4]$?`, (v) => 3 * v.t ** 2, (v, a) => r`$\frac{d}{dt}\mathbb E[W^4] = 6\,\mathbb E[W^2] = 6t$. So $\mathbb E[W_t^4] = 3t^2 = ${a}$.`, { digits: 0 }),
  ],
  "7.5": [
    d("Drift of a product", { a: [0.05, 0.1], b: [0.02, 0.08], s: [0.2, 0.3], r: [-0.5, 0.5] }, (v) => r`$X$ grows at ${v.a} with the volatility ${v.s}, $Y$ at ${v.b} with the volatility 0.1. Their Brownian motions have the correlation ${v.r}. At which rate does $XY$ grow?`, (v) => v.a + v.b + v.r * v.s * 0.1, (v, a) => r`$\mu_X + \mu_Y + \rho\sigma_X\sigma_Y = ${v.a} + ${v.b} + (${v.r}) \times ${v.s} \times 0.1 = ${a}$.`, { digits: 4 }),
    d("Drift of a ratio", { s: [0.2, 0.3, 0.4], r: [-0.5, 0.5], m: [0.03, 0.06] }, (v) => r`$X$ grows at ${v.m} with the volatility ${v.s}, $Y$ at 0.02 with the volatility 0.1. Their correlation is ${v.r}. At which rate does $X/Y$ grow?`, (v) => v.m - 0.02 + 0.01 - v.r * v.s * 0.1, (v, a) => r`$\mu_X - \mu_Y + \sigma_Y^2 - \rho\sigma_X\sigma_Y = ${v.m} - 0.02 + 0.01 - (${f(v.r * v.s * 0.1, 3)}) = ${a}$.`, { digits: 4 }),
    d("Making a martingale", { a: [1, 2, 3] }, (v) => r`For which $c$ is $e^{ct}\cos(${v.a}W_t)$ a martingale?`, (v) => v.a ** 2 / 2, (v, a) => r`The drift is $\left(c - \tfrac12 \cdot ${v.a}^2\right)e^{ct}\cos(${v.a}W_t)$. It vanishes for $c = ${a}$.`, { digits: 1 }),
  ],
  "7.6": [
    d("The middle point", { T: [1, 2, 4], w: [1, 3] }, (v) => r`What is the Stratonovich integral $\int_0^${v.T} W_t \circ dW_t$ on a path with $W_${v.T} = ${v.w}$?`, (v) => v.w ** 2 / 2, (v, a) => r`Stratonovich follows the ordinary chain rule: $\tfrac12 W_T^2 = ${a}$. The Itô integral is smaller by $T/2 = ${v.T / 2}$.`, { digits: 1 }),
    d("Changing the drift", { s: [0.2, 0.4, 0.6], m: [0.05, 0.1] }, (v) => r`$dX = ${v.m}X\,dt + ${v.s}X \circ dW$ in the sense of Stratonovich. What is the growth rate in the Itô form?`, (v) => v.m + v.s ** 2 / 2, (v, a) => r`Add $\tfrac12 b\,b' = \tfrac12\sigma^2X$: $${v.m} + \tfrac12 \times ${v.s}^2 = ${a}$.`, { digits: 4 }),
    d("Average of the difference", { k: [2, 3, 5], T: [1, 2] }, (v) => r`What is the average of the Stratonovich integral $\int_0^${v.T} ${v.k}W_t \circ dW_t$?`, (v) => (v.k * v.T) / 2, (v, a) => r`The Itô integral averages zero. The correction is $\tfrac12\int_0^${v.T} ${v.k}\,dt = ${a}$.`, { digits: 1 }),
  ],
  "7.7": [
    d("Is it a Brownian motion?", { a: [0.6, 0.8, 0.28] }, (v) => r`$dX = ${v.a}\,dW + c\,dB$ with independent $W$ and $B$. For which positive $c$ is $X$ a Brownian motion, by Lévy?`, (v) => Math.sqrt(1 - v.a ** 2), (v, a) => r`$X$ is a continuous martingale. It needs $d\langle X\rangle = dt$: $${v.a}^2 + c^2 = 1$ and $c = ${a}$.`, { digits: 4 }),
    d("Bracket of two motions", { a: [1, 2], b: [3, -1], p: [0.25, 0.5] }, (v) => r`$dX = ${v.a}\,dW + ${v.b}\,dB$, where $W$ and $B$ have the correlation ${v.p}. What is $d\langle X\rangle/dt$?`, (v) => v.a ** 2 + v.b ** 2 + 2 * v.p * v.a * v.b, (v, a) => r`$${v.a ** 2} + ${v.b ** 2} + 2 \times ${v.p} \times ${v.a} \times (${v.b}) = ${a}$.`, { digits: 2 }),
    d("A slow clock", { s: [0.5, 2, 3], t: [2, 4] }, (v) => r`$M_t = ${v.s}W_t$ is a Brownian motion on its own clock $\langle M\rangle_t$. What does this clock show at $t = ${v.t}$?`, (v) => v.s ** 2 * v.t, (v, a) => r`$\langle M\rangle_t = ${v.s}^2 \times ${v.t} = ${a}$.`),
  ],
  "7.8": [
    d("The market price of risk", { m: [6, 9, 12], r: [2, 3], s: [20, 30] }, (v) => r`A share has the drift ${v.m}% and the volatility ${v.s}%. The interest rate is ${v.r}%. Which $\theta$ takes you to the risk-neutral measure?`, (v) => (v.m - v.r) / v.s, (v, a) => r`$\theta = \frac{\mu - r}{\sigma} = \frac{${v.m} - ${v.r}}{${v.s}} = ${a}$.`, { digits: 4 }),
    d("The weight of a path", { q: [0.2, 0.5, 1], w: [-1, 1], T: [1, 4] }, (v) => r`$\frac{d\mathbb Q}{d\mathbb P} = e^{-\theta W_T - \theta^2T/2}$ with $\theta = ${v.q}$ and $T = ${v.T}$. How large is it on a path with $W_T = ${v.w}$?`, (v) => Math.exp(-v.q * v.w - (v.q ** 2 * v.T) / 2), (v, a) => r`$e^{-${v.q} \times (${v.w}) - ${f((v.q ** 2 * v.T) / 2, 3)}} = ${a}$.`, { digits: 4 }),
    d("A chance under both measures", { q: [0.2, 0.4, 0.5], T: [1, 4] }, (v) => r`$W$ is a Brownian motion under $\mathbb P$, and $W_t + ${v.q}t$ is one under $\mathbb Q$. What is $\mathbb Q(W_${v.T} > 0)$?`, (v) => N(-v.q * Math.sqrt(v.T)), (v, a) => r`Under $\mathbb Q$ the variable $W_${v.T}$ has the mean $-${f(v.q * v.T, 1)}$ and the variance ${v.T}. So $\Phi(-${f(v.q * Math.sqrt(v.T), 2)}) = ${a}$. Under $\mathbb P$ it is one half.`, { digits: 4 }),
  ],
  "7.9": [
    d("The hedge of a square", { w: [1, 2, -1], t: [0.5, 1] }, (v) => r`You hedge the payment $W_2^2$ by holding $W$. How many units do you hold at $t = ${v.t}$, when $W_t = ${v.w}$?`, (v) => 2 * v.w, (v, a) => r`$\mathbb E[W_2^2 \mid \mathcal F_t] = W_t^2 + 2 - t$. Its derivative in $W$ is $2W_t = ${a}$.`, { digits: 0 }),
    d("The hedge of a cube", { w: [1, 2], t: [0, 0.5, 1] }, (v) => r`You hedge $W_1^3$ by holding $W$. How many units do you hold at $t = ${v.t}$, when $W_t = ${v.w}$?`, (v) => 3 * v.w ** 2 + 3 * (1 - v.t), (v, a) => r`$\mathbb E[W_1^3 \mid \mathcal F_t] = W_t^3 + 3(1 - t)W_t$. Its derivative is $3 \cdot ${v.w ** 2} + 3 \cdot ${1 - v.t} = ${a}$.`, { digits: 1 }),
    d("The start of the hedge", { T: [1, 4, 9] }, (v) => r`A contract pays 1 if $W_{${v.T}} > 0$. How many units of $W$ does the hedge hold at time 0, where $W_0 = 0$?`, (v) => normPdf(0) / Math.sqrt(v.T), (v, a) => r`The value is $\Phi(W_t/\sqrt{T - t})$. Its slope at the start is $\varphi(0)/\sqrt{${v.T}} = ${a}$.`, { digits: 4 }),
  ],
};
