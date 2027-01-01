import { d, show as f, type Drill } from "@/lib/drill";
import { normCdf as N } from "@/lib/quant/normal";
const r = String.raw;

export const drills: Record<string, Drill[]> = {
  "6.1": [
    d("The right step size", { n: [100, 252, 400, 10000] }, (v) => r`A fair walk takes ${v.n} equal steps in one unit of time. How large must each step be, so that the walk looks like Brownian motion?`, (v) => 1 / Math.sqrt(v.n), (v, a) => r`The variances must add to 1: $${v.n}\,h^2 = 1$. So $h = 1/\sqrt{${v.n}} = ${a}$.`, { digits: 4 }),
    d("From the walk to the normal", { n: [400, 900, 2500], k: [1, 2] }, (v) => r`A fair walk takes ${v.n} steps of size 1. What is the chance that it ends above ${v.k * Math.sqrt(v.n)}, in the limit of Donsker's theorem?`, (v) => 1 - N(v.k), (v, a) => r`Divide by $\sqrt{${v.n}} = ${Math.sqrt(v.n)}$. The question becomes $\mathbb P(W_1 > ${v.k}) = ${a}$.`, { digits: 4, tol: 0.02 }),
    d("Steps of any shape", { a: [1, 2, 3], n: [100, 400] }, (v) => r`A step is uniform on $[-${v.a}, ${v.a}]$. What is the standard deviation of the sum of ${v.n} independent steps?`, (v) => v.a * Math.sqrt(v.n / 3), (v, a) => r`One step has the variance $${v.a}^2/3$. So $\sqrt{${v.n} \times ${v.a ** 2}/3} = ${a}$. For the limit only this variance counts, not the shape.`),
  ],
  "6.2": [
    d("Covariance at two times", { s: [1, 2, 3], t: [4, 5, 9] }, (v) => r`What is the correlation of $W_${v.s}$ and $W_${v.t}$?`, (v) => Math.sqrt(v.s / v.t), (v, a) => r`$\frac{\min(${v.s}, ${v.t})}{\sqrt{${v.s}}\sqrt{${v.t}}} = \sqrt{${v.s}/${v.t}} = ${a}$.`, { digits: 4 }),
    d("An increment", { s: [1, 2], t: [3, 6], x: [1, 2] }, (v) => r`What is $\mathbb P(W_${v.t} - W_${v.s} > ${v.x})$?`, (v) => 1 - N(v.x / Math.sqrt(v.t - v.s)), (v, a) => r`The increment is normal with the variance $${v.t} - ${v.s} = ${v.t - v.s}$. So $1 - \Phi(${v.x}/\sqrt{${v.t - v.s}}) = ${a}$.`, { digits: 4, tol: 0.015 }),
    d("Variance of a sum", { a: [1, 2, 3], b: [1, 2] }, (v) => r`What is the variance of $${v.a}W_1 + ${v.b}W_3$?`, (v) => v.a ** 2 + 3 * v.b ** 2 + 2 * v.a * v.b, (v, a) => r`$${v.a}^2 \cdot 1 + ${v.b}^2 \cdot 3 + 2 \cdot ${v.a} \cdot ${v.b} \cdot \min(1, 3) = ${a}$.`, { digits: 0 }),
  ],
  "6.3": [
    d("Average size of a slope", { h: [0.01, 0.04, 0.0001] }, (v) => r`What is the average size of $\left|\frac{W_{t+h} - W_t}{h}\right|$ for $h = ${v.h}$?`, (v) => Math.sqrt(2 / Math.PI / v.h), (v, a) => r`$\mathbb E|W_h| = \sqrt{2h/\pi}$. Divided by $h$ this is $\sqrt{2/(\pi h)} = ${a}$. It grows without end as $h$ shrinks, so there is no slope.`),
    d("Another clock", { c: [4, 9, 25] }, (v) => r`$X_t = a\,W_{${v.c}t}$ is again a Brownian motion. Which positive $a$ does this?`, (v) => 1 / Math.sqrt(v.c), (v, a) => r`$\operatorname{Var}X_t = a^2 \cdot ${v.c}t$ must be $t$. So $a = 1/\sqrt{${v.c}} = ${a}$.`, { digits: 4 }),
    d("From a day to a year", { s: [0.8, 1.2, 2], T: [5, 21, 252] }, (v) => r`A log price moves like a Brownian motion with a standard deviation of ${v.s}% a day. What is the standard deviation over ${v.T} days, in percent?`, (v) => v.s * Math.sqrt(v.T), (v, a) => r`Self-similar: $${v.s} \times \sqrt{${v.T}} = ${a}$.`, { unit: "%" }),
  ],
  "6.4": [
    d("Sum of the squares", { T: [1, 2, 5], s: [0.2, 0.5, 2] }, (v) => r`You cut $[0, ${v.T}]$ into more and more pieces and add the squared moves of $${v.s}W$. What number comes out?`, (v) => v.s ** 2 * v.T, (v, a) => r`The quadratic variation is $\sigma^2T = ${v.s}^2 \times ${v.T} = ${a}$.`, { digits: 3 }),
    d("How well it settles", { n: [50, 200, 5000] }, (v) => r`You add the squared moves of $W$ on $[0, 1]$ over ${v.n} equal pieces. What is the standard deviation of this sum?`, (v) => Math.sqrt(2 / v.n), (v, a) => r`Each squared move has the variance $2/n^2$. The sum has $2/n$, and the root is $\sqrt{2/${v.n}} = ${a}$.`, { digits: 4 }),
    d("Sum of the sizes", { n: [100, 400, 10000] }, (v) => r`You add the *sizes* of the moves of $W$ on $[0, 1]$ over ${v.n} equal pieces. What is the average of this sum?`, (v) => Math.sqrt((2 * v.n) / Math.PI), (v, a) => r`$n \cdot \sqrt{\tfrac{2}{\pi n}} = \sqrt{2n/\pi} = ${a}$. It grows without end: the path has infinite length.`, { digits: 2 }),
  ],
  "6.5": [
    d("Where it stands later", { w: [-1, 1, 2], s: [1, 4], x: [0, 3] }, (v) => r`$W_${v.s} = ${v.w}$. What is the chance that $W_{${v.s + 4}} > ${v.x}$?`, (v) => N((v.w - v.x) / 2), (v, a) => r`Only the present counts. $W_{${v.s + 4}}$ is normal with the mean ${v.w} and the variance 4. So $\Phi\!\left(\frac{${v.w - v.x}}{2}\right) = ${a}$.`, { digits: 4, tol: 0.015 }),
    d("The cube", { w: [1, 2, 3], h: [1, 2] }, (v) => r`$W_1 = ${v.w}$. What is $\mathbb E[W_{${1 + v.h}}^3 \mid \mathcal F_1]$?`, (v) => v.w ** 3 + 3 * v.w * v.h, (v, a) => r`Write $W = ${v.w} + Z$ with $Z$ normal and the variance ${v.h}. Odd powers of $Z$ average to zero: $${v.w}^3 + 3 \cdot ${v.w} \cdot ${v.h} = ${a}$.`, { digits: 0 }),
    d("The exponential", { a: [0.5, 1, 2], w: [0, 1] }, (v) => r`$W_1 = ${v.w}$. What is $\mathbb E[e^{${v.a}W_2} \mid \mathcal F_1]$?`, (v) => Math.exp(v.a * v.w + v.a ** 2 / 2), (v, a) => r`$e^{${v.a} \cdot ${v.w}} \cdot e^{${v.a}^2/2} = ${a}$.`, { digits: 4 }),
  ],
  "6.6": [
    d("Ever above a level", { a: [1, 2, 3], T: [1, 4, 9] }, (v) => r`What is the chance that $W$ reaches ${v.a} before time ${v.T}?`, (v) => 2 * (1 - N(v.a / Math.sqrt(v.T))), (v, a) => r`By reflection it is twice the chance to *end* above ${v.a}: $2\left(1 - \Phi(${v.a}/\sqrt{${v.T}})\right) = ${a}$.`, { digits: 4, tol: 0.02 }),
    d("Out on one side", { a: [1, 2, 3], b: [1, 4, 5] }, (v) => r`$W$ starts at 0. What is the chance that it reaches $+${v.b}$ before $-${v.a}$?`, (v) => v.a / (v.a + v.b), (v, a) => r`The average at the exit is zero: $${v.b}p - ${v.a}(1 - p) = 0$. So $p = ${v.a}/${v.a + v.b} = ${a}$.`, { digits: 4 }),
    d("Average of the maximum", { T: [1, 2, 4, 9] }, (v) => r`What is the average of the highest value of $W$ on $[0, ${v.T}]$?`, (v) => Math.sqrt((2 * v.T) / Math.PI), (v, a) => r`The maximum has the same distribution as $|W_{${v.T}}|$. Its mean is $\sqrt{2 \cdot ${v.T}/\pi} = ${a}$.`, { digits: 4 }),
  ],
  "6.7": [
    d("The middle of a bridge", { a: [0, 1, 2], b: [3, 5], T: [1, 4] }, (v) => r`A Brownian path is ${v.a} at time 0 and ${v.b} at time ${v.T}. What is the standard deviation at the middle of the time?`, (v) => Math.sqrt(v.T) / 2, (v, a) => r`The variance of a bridge is $\frac{t(T - t)}{T}$, and at $t = T/2$ it is $T/4 = ${v.T / 4}$. The root is ${a}. The two end values do not matter.`, { digits: 3 }),
    d("The line between", { b: [2, 4, -3], t: [0.2, 0.5, 0.75] }, (v) => r`$W_0 = 0$ and $W_1 = ${v.b}$. What is the average of $W_{${v.t}}$?`, (v) => v.b * v.t, (v, a) => r`The bridge follows the straight line on average: $${v.t} \times (${v.b}) = ${a}$.`),
    d("Crossing between two points", { a: [0.5, 1], b: [1, 2], h: [1, 4] }, (v) => r`A Brownian path is ${v.a} above a barrier at one moment and ${v.b} above it after ${v.h} unit(s) of time. What is the chance that it touched the barrier in between?`, (v) => Math.exp((-2 * v.a * v.b) / v.h), (v, a) => r`For a bridge it is $e^{-2ab/h} = e^{-${f((2 * v.a * v.b) / v.h, 2)}} = ${a}$.`, { digits: 5 }),
  ],
  "6.8": [
    d("With a drift", { m: [0.25, 0.5, 1], s: [1, 2], t: [1, 4] }, (v) => r`$X_t = ${v.m}t + ${v.s}W_t$. What is $\mathbb P(X_${v.t} < 0)$?`, (v) => N((-v.m * Math.sqrt(v.t)) / v.s), (v, a) => r`The mean is ${v.m * v.t} and the standard deviation $${v.s}\sqrt{${v.t}}$. So $\Phi(-${f((v.m * Math.sqrt(v.t)) / v.s, 3)}) = ${a}$.`, { digits: 5 }),
    d("Mixing two motions", { r: [0.3, 0.6, 0.8] }, (v) => r`$B$ and $C$ are independent. You want $\rho B + cC$ to be a Brownian motion that has the correlation ${v.r} with $B$. Which positive $c$ do you need?`, (v) => Math.sqrt(1 - v.r ** 2), (v, a) => r`The variance must be 1: $c = \sqrt{1 - ${v.r}^2} = ${a}$.`, { digits: 4 }),
    d("A spread", { a: [1, 2], b: [1, 3], p: [-0.5, 0.5] }, (v) => r`$W$ and $B$ have the correlation ${v.p}. What is the standard deviation of $${v.a}W_1 - ${v.b}B_1$?`, (v) => Math.sqrt(v.a ** 2 + v.b ** 2 - 2 * v.p * v.a * v.b), (v, a) => r`$\sqrt{${v.a ** 2} + ${v.b ** 2} - 2 \times (${v.p}) \times ${v.a} \times ${v.b}} = ${a}$.`, { digits: 4 }),
  ],
};
