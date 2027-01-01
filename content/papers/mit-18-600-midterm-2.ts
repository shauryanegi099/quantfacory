import { formula, part, value, type Question } from "./types";

const r = String.raw;

export const questions: Question[] = [
  { title: "Applications", points: 20, lessons: ["2.5", "2.14"],
    parts: [
      part("a", r`Somebody applies to 20 schools, and each says yes with the chance $\frac{1}{20}$, independently. Use a Poisson approximation: what is the chance of at least two offers?`, value("1-2/e"), r`The count is close to Poisson with $\lambda = 20 \cdot \frac{1}{20} = 1$. So $1 - e^{-1} - e^{-1} = 1 - \frac2e \approx 0.2642$.`),
      part("b1", r`Somebody else applies to 25 schools and gets an interview at each with the chance $\frac15$, independently. $X$ counts the interviews. What is $\mathbb E[X]$?`, value("5"), r`$X$ is binomial: $np = 25 \cdot \frac15 = 5$.`),
      part("b2", r`What is $\operatorname{Var}(X)$?`, value("4"), r`$np(1 - p) = 25 \cdot \frac15 \cdot \frac45 = 4$.`),
      part("c", r`Use a normal approximation: about how likely are fewer than 2.5 interviews? You may write "Phi(…)".`, value("Phi(-1.25)", { tol: 0.01 }), r`The standard deviation is 2. The limit 2.5 is $\frac{2.5 - 5}{2} = -1.25$ of them from the mean. So $\Phi(-1.25) \approx 0.1056$.`),
    ] },
  { title: "Four light bulbs", points: 20, lessons: ["2.6", "2.15"],
    given: r`Four bulbs have independent exponential lifetimes $X_1, \dots, X_4$ with the rate 1. Let $X$ be their sum, $Y$ the time when the first bulb fails and $Z$ the time when the last one fails.`,
    parts: [
      part("a", r`The density of $X$, for $x > 0$`, formula("x^3*exp(-x)/6", { x: [0.2, 8] }), r`A sum of four exponentials with the rate 1 has the gamma density $\frac{x^3e^{-x}}{3!}$.`, r`The fourth event of a Poisson process with the rate 1 comes at time $X$.`),
      part("b", r`The density of $Y$, as a function of $y > 0$`, formula("4*exp(-4*y)", { y: [0.05, 2] }), r`$\mathbb P(Y > y) = (e^{-y})^4 = e^{-4y}$. The density is $4e^{-4y}$: the first failure has four times the rate.`),
      part("c", r`$\mathbb E[Z]$`, value("25/12"), r`The first failure takes $\frac14$ on average. Then three bulbs are as good as new, and the next failure takes $\frac13$, then $\frac12$, then 1. Together $\frac14 + \frac13 + \frac12 + 1 = \frac{25}{12}$.`, r`The exponential distribution has no memory. Add the waiting times between failures.`),
      part("d", r`$\operatorname{Cov}(Y, Z)$`, value("1/16"), r`Write $Z = Y + (Z - Y)$. After the first failure the other three bulbs start afresh, so $Z - Y$ is independent of $Y$. What is left is $\operatorname{Cov}(Y, Y) = \operatorname{Var}(Y) = \frac{1}{4^2} = \frac{1}{16}$.`),
    ] },
  { title: "The two best scores", points: 20, lessons: ["2.15"],
    given: r`Five candidates get independent scores $X_1, \dots, X_5$, uniform on $[0, 1]$. $Y$ is the best score and $Z$ the second best.`,
    parts: [
      part("a", r`$F_Y(x) = \mathbb P(Y \le x)$ for $0 \le x \le 1$`, formula("x^5", { x: [0.1, 0.95] }), r`The best score is at most $x$ when all five are: $x^5$.`),
      part("b", r`The density of $Y$, as a function of $x$`, formula("5*x^4", { x: [0.1, 0.95] }), r`The derivative of $x^5$ is $5x^4$.`),
      part("c1", r`The density of $Z$, as a function of $x$`, formula("20*x^3*(1-x)", { x: [0.1, 0.95] }), r`One of five candidates has the score $x$, one of the other four lies above, and three lie below: $5 \cdot 4 \cdot (1 - x)\,x^3 = 20x^3(1 - x)$.`, r`Who is second best, who is above, and who is below?`),
      part("c2", r`$\mathbb E[Z]$`, value("2/3"), r`$\int_0^1 20x^4(1 - x)\,dx = 20\left(\frac15 - \frac16\right) = \frac23$. In general number $k$ from below out of $n$ lies at $\frac{k}{n+1}$ on average, here $\frac46$.`),
      part("d", r`$\mathbb P(X_2 > 2X_1)$`, value("1/4"), r`The pair is uniform on the unit square. The part with $y > 2x$ is a triangle with the base $\frac12$ and the height 1. Its area is $\frac14$.`, r`Draw the unit square.`),
    ] },
  { title: "Two Cauchy variables", points: 15, lessons: ["2.7", "2.11"],
    given: r`$X$ and $Y$ are independent, and both have the density $\frac{1}{\pi(1 + x^2)}$.`,
    parts: [
      part("a", r`$\mathbb P(X < 1)$`, value("3/4"), r`$\frac12 + \frac1\pi\arctan(1) = \frac12 + \frac14 = \frac34$.`),
      part("b", r`The density of $Z = \frac{X - Y}{2}$, as a function of $z$`, formula("1/(pi*(1+z^2))", { z: [-3, 3] }), r`The characteristic function of $X$ is $e^{-|t|}$. That of $-Y$ is the same. So $Z$ has $e^{-|t/2|}e^{-|t/2|} = e^{-|t|}$: it is Cauchy again, with the density $\frac{1}{\pi(1 + z^2)}$. An average of Cauchy variables does not get any narrower.`, r`Use the characteristic function $e^{-|t|}$.`),
      part("c", r`$\mathbb E[e^{-X^2 - Y^2}]$. The paper accepts a double integral. Here give its value to three digits.`, value("0.18279", { abs: 0.002 }), r`The variables are independent, so this is the square of

$$\int_{-\infty}^\infty\frac{e^{-x^2}}{\pi(1 + x^2)}\,dx = e\,\operatorname{erfc}(1) \approx 0.42758.$$

The square is 0.1828. To get the integral, set $I(a) = \int\frac{e^{-ax^2}}{\pi(1 + x^2)}dx$. Then $I - I' = \frac{1}{\sqrt{\pi a}}$ with $I(0) = 1$, and solving up to $a = 1$ gives the value above.`),
    ] },
  { title: "Ten dice", points: 10, lessons: ["2.11"],
    given: r`$X_1, \dots, X_{10}$ are throws of a fair die, independent of each other, and $S$ is their sum.`,
    parts: [
      part("a", r`The moment generating function of $X_1$, as a function of $t$`, formula("(exp(t)+exp(2*t)+exp(3*t)+exp(4*t)+exp(5*t)+exp(6*t))/6", { t: [-1, 0.6] }), r`$\mathbb E[e^{tX_1}] = \frac16\left(e^t + e^{2t} + e^{3t} + e^{4t} + e^{5t} + e^{6t}\right)$.`),
      part("b", r`The moment generating function of $S$, as a function of $t$`, formula("((exp(t)+exp(2*t)+exp(3*t)+exp(4*t)+exp(5*t)+exp(6*t))/6)^10", { t: [-0.5, 0.4] }), r`For independent variables they multiply, so it is the function from (a) to the power 10.`),
    ] },
  { title: "A round normal density", points: 15, lessons: ["2.9", "2.10"],
    given: r`$X$ and $Y$ have the joint density $\frac{1}{2\pi}e^{-(x^2 + y^2)/2}$, and $Z = X + Y$.`,
    parts: [
      part("a", r`$\mathbb E[XY]$`, value("0"), r`The density is a product, so $X$ and $Y$ are independent standard normals. $\mathbb E[X]\,\mathbb E[Y] = 0$.`),
      part("b", r`$\mathbb E[Y \mid Z]$, as a function of $z$`, formula("z/2", { z: [-3, 3] }), r`$Z = \mathbb E[X \mid Z] + \mathbb E[Y \mid Z]$, and by symmetry both terms are equal. So $Z/2$.`, r`What is $\mathbb E[X + Y \mid Z]$?`),
      part("c", r`$\mathbb P(X^2 + Y^2 \le 4)$`, value("1-exp(-2)"), r`In polar coordinates $\int_0^2 r\,e^{-r^2/2}\,dr = 1 - e^{-2} \approx 0.8647$.`, r`Use polar coordinates.`),
    ] },
];
