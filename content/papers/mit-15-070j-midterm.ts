import { choice, own, part, value, type Question } from "./types";

const r = String.raw;

export const questions: Question[] = [
  { title: "Large deviations at the edge", points: 30, lessons: ["2.11", "2.12", "2.13"],
    given: r`$X$ is never above 1, but $\mathbb P(X > 1 - \varepsilon) > 0$ for every $\varepsilon > 0$. Let $M(\theta) = \mathbb E[e^{\theta X}]$, and let

$$I(x) = \sup_\theta\left(\theta x - \ln M(\theta)\right)$$

be the rate function. Roughly, the average of $n$ independent copies is near $x$ with the chance $e^{-nI(x)}$.`,
    parts: [
      part("a", r`Show that $I(x) = \infty$ for every $x > 1$.`, own("For $\\theta \\ge 0$: $M(\\theta) \\le e^\\theta$, because $X \\le 1$.", "So $\\theta x - \\ln M(\\theta) \\ge \\theta(x - 1)$, which grows without limit."), r`For $\theta \ge 0$ we have $e^{\theta X} \le e^\theta$, so $\ln M(\theta) \le \theta$. Then $\theta x - \ln M(\theta) \ge \theta(x-1)$. For $x > 1$ this goes to infinity with $\theta$. It fits: the average can never be above 1.`, r`Bound $M(\theta)$ from above.`),
      part("b", r`Show that $I(x) < \infty$ for $\mathbb E[X] \le x < 1$.`, own("For $x \\ge \\mathbb E[X]$ only $\\theta \\ge 0$ matters, by Jensen.", "Choose $\\varepsilon$ with $x < 1 - \\varepsilon$.", "$M(\\theta) \\ge e^{\\theta(1-\\varepsilon)}\\mathbb P(X > 1 - \\varepsilon)$.", "So $I(x) \\le -\\ln\\mathbb P(X > 1 - \\varepsilon)$, which is finite."), r`By Jensen $\ln M(\theta) \ge \theta\,\mathbb E[X]$. So for $\theta < 0$ the bracket is at most $\theta(x - \mathbb E[X]) \le 0$, which is its value at $\theta = 0$. Only $\theta \ge 0$ matters.

Choose $\varepsilon > 0$ with $x < 1 - \varepsilon$. Keep only the part where $X > 1 - \varepsilon$: $M(\theta) \ge e^{\theta(1-\varepsilon)}\mathbb P(X > 1 - \varepsilon)$. Then

$$\theta x - \ln M(\theta) \le \theta\left(x - (1 - \varepsilon)\right) - \ln\mathbb P(X > 1 - \varepsilon) \le -\ln\mathbb P(X > 1 - \varepsilon) < \infty.$$`, r`Bound $M(\theta)$ from below by the part of $X$ near 1.`),
      part("c", r`Suppose $\mathbb P(1 - \varepsilon \le X \le 1) \to 0$ as $\varepsilon \to 0$. Show that $I(1) = \infty$.`, own("$e^{-\\theta}M(\\theta) = \\mathbb E[e^{-\\theta(1-X)}]$.", "The condition says $\\mathbb P(X = 1) = 0$.", "By dominated convergence the expectation goes to zero as $\\theta \\to \\infty$.", "So $\\theta - \\ln M(\\theta) \\to \\infty$."), r`Write $\theta - \ln M(\theta) = -\ln\mathbb E[e^{-\theta(1-X)}]$. The condition says $\mathbb P(X = 1) = 0$. So $1 - X > 0$ almost surely, and $e^{-\theta(1-X)} \to 0$ as $\theta \to \infty$. It is never above 1, so dominated convergence sends the expectation to zero. Its negative logarithm goes to infinity.

The posted solution splits the integral at $1 - \varepsilon$ and lets $\theta$ grow with $\varepsilon$. Both ways work.`, r`Pull $e^\theta$ out of $M(\theta)$.`),
      part("d", r`A check made for this page: $X$ is $+1$ or $-1$, each with the chance $\frac12$. What is $I(1)$?`, value("ln(2)"), r`$-\ln\mathbb E[e^{-\theta(1-X)}] = -\ln\left(\frac12 + \frac12e^{-2\theta}\right) \to \ln2$. It is finite, because $\mathbb P(X = 1) = \frac12$. And it fits: $n$ times $+1$ in a row has the chance $2^{-n} = e^{-n\ln2}$.`),
    ] },
  { title: "A Markov chain without memory", points: 20, lessons: ["4.3", "2.11", "0.7"],
    given: r`For a Markov chain with transition matrix $P$ the averages of $f(X_i)$ have the rate function $\sup_\theta(\theta x - \ln\rho(\theta))$. Here $\rho(\theta)$ is the largest eigenvalue of the matrix with the entries $e^{\theta f(j)}P_{ij}$. Now let every row of $P$ be the same: $P_{ij} = \pi_j$. Then the $X_i$ are independent with the law $\pi$.`,
    parts: [
      part("a", r`What is $\rho(\theta)$?`, choice(1, r`$e^{\theta\sum_j\pi_jf(j)}$`, r`$\sum_j\pi_je^{\theta f(j)}$`, r`$\max_j e^{\theta f(j)}$`, r`1`), r`It is $\mathbb E[e^{\theta f(X)}]$, the moment generating function $M(\theta)$.`),
      part("b", r`Prove it, and say why the two rate functions are then the same.`, own("The vector of ones is an eigenvector with the eigenvalue $\\sum_j\\pi_je^{\\theta f(j)}$.", "All rows are equal, so the matrix has rank 1 and every other eigenvalue is zero.", "So $\\ln\\rho = \\ln M$, and the two suprema agree."), r`Each row of the matrix is $(\pi_1e^{\theta f(1)}, \dots, \pi_Ne^{\theta f(N)})$. Multiply it by the vector of ones: each entry becomes $M(\theta) = \sum_j\pi_je^{\theta f(j)} > 0$. So $M(\theta)$ is an eigenvalue. All rows are equal, so the rank is 1 and the other eigenvalues are zero. Hence $\rho(\theta) = M(\theta)$, and $\sup_\theta(\theta x - \ln\rho(\theta))$ is the rate function for independent draws.`, r`Multiply the matrix by the vector of ones.`),
    ] },
  { title: "Two martingales", points: 30, lessons: ["4.6", "4.7", "2.10"],
    parts: [
      part("a", r`$X_n$ is a martingale. All $X_n$ have the same law, with a finite second moment. Show that $X_n = X_0$ almost surely.`, own("$\\mathbb E[X_0X_n] = \\mathbb E[X_0\\,\\mathbb E[X_n \\mid \\mathcal F_0]] = \\mathbb E[X_0^2]$.", "$\\mathbb E[(X_n - X_0)^2] = \\mathbb E[X_n^2] - \\mathbb E[X_0^2]$.", "This is zero, because the laws are the same."), r`By the tower property $\mathbb E[X_0X_n] = \mathbb E\left[X_0\,\mathbb E[X_n \mid \mathcal F_0]\right] = \mathbb E[X_0^2]$. So

$$\mathbb E[(X_n - X_0)^2] = \mathbb E[X_n^2] - 2\mathbb E[X_0^2] + \mathbb E[X_0^2] = \mathbb E[X_n^2] - \mathbb E[X_0^2] = 0.$$

A martingale that moves must spread out.`, r`Compute $\mathbb E[(X_n - X_0)^2]$.`),
      part("b", r`An urn holds 2 white balls and 1 black one. At each step one ball is added. It is white with a chance equal to the present share of white balls, otherwise black. Let $T$ be the first time at which exactly half are white ($T = \infty$ if never). Show that $\mathbb P(T < \infty) \le \frac23$.`, own("The share of white balls $M_t$ is a martingale with $M_0 = \\frac23$.", "It lies between 0 and 1, so optional stopping applies and the limit exists.", "$\\frac23 = \\frac12p + (1-p)\\alpha$ with $\\alpha \\le 1$, where $p = \\mathbb P(T < \\infty)$.", "So $\\frac23 \\le 1 - \\frac p2$, which gives $p \\le \\frac23$."), r`With $W$ white balls among $n$, the next share is on average

$$\frac Wn \cdot \frac{W+1}{n+1} + \frac{n-W}{n} \cdot \frac{W}{n+1} = \frac{W(n+1)}{n(n+1)} = \frac Wn.$$

So the share is a martingale, and it lies between 0 and 1. It converges, and optional stopping gives $\mathbb E[M_T] = \frac23$, where $M_\infty$ is the limit if $T = \infty$.

Let $p = \mathbb P(T < \infty)$. Then $\frac23 = \frac12p + \alpha(1-p)$ with the average $\alpha \le 1$ on the other paths. So $\frac23 \le \frac12p + 1 - p$, and $p \le \frac23$.`, r`Show that the share of white balls is a martingale.`),
      part("c", r`More than MIT asked: what is $\mathbb P(T < \infty)$ exactly? You may use that the share of white balls converges to a variable with the density $2x$ on $[0, 1]$.`, value("1/2"), r`The limit is below $\frac12$ with the chance $\int_0^{1/2}2x\,dx = \frac14$. The number of white minus black balls changes by 1 at each step, so the share must hit $\frac12$ before it can end below it. And once the urn is balanced, both colours play the same part: the limit is below $\frac12$ with the chance $\frac12$.

So $\frac14 = \frac12\,\mathbb P(T < \infty)$, and $\mathbb P(T < \infty) = \frac12$. The bound $\frac23$ was not far off.`, r`How can the limit end up below one half? What happens once the urn is balanced?`),
    ] },
];
