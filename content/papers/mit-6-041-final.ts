import { choice, formula, own, part, value, type Question } from "./types";

const r = String.raw;

export const questions: Question[] = [
  { title: "A chain with three states", points: 32, lessons: ["4.3", "5.4", "2.2"],
    given: r`A Markov chain has the states 1, 2, 3. From 1 it stays with 0.6 and goes to 2 with 0.4. From 2 it goes to 1 with 0.2, stays with 0.5 and goes to 3 with 0.3. From 3 it goes to 2 with 0.1 and stays with 0.9.`,
    parts: [
      part("a", r`It starts in 1. What is the chance that it is in 2 after two steps?`, value("0.44"), r`Stay and go, or go and stay: $0.6 \cdot 0.4 + 0.4 \cdot 0.5 = 0.44$.`),
      part("b", r`What is the share of time in state 3 in the long run?`, value("2/3"), r`Flows between neighbours balance: $0.4\pi_1 = 0.2\pi_2$ and $0.3\pi_2 = 0.1\pi_3$. So $\pi_2 = 2\pi_1$ and $\pi_3 = 6\pi_1$, which gives $\left(\frac19, \frac29, \frac69\right)$.`, r`The chain only moves between neighbours. So the flow from 1 to 2 equals the flow back.`),
      part("c", r`Let $Y_n = X_n - X_{n-1}$. What is $\mathbb P(Y_n = 1)$ for large $n$?`, value("1/9"), r`$\frac19 \cdot 0.4 + \frac29 \cdot 0.3 = \frac19$.`),
      part("d", r`Is $Y_n$ a Markov chain?`, own("You answer no.", "After two steps up in a row the chain is in 3, so a third is impossible.", "After one step up, another is possible. So more of the past matters."), r`No. After $Y = 1, 1$ the chain is in state 3, and $Y = 1$ cannot follow. But after only one $Y = 1$ the chain may have come from 1 to 2, and then it can go up again. So the last value of $Y$ does not say all that matters.`, r`Can the chain go up three times in a row?`),
      part("e", r`The last move was up, and $n$ is large. What is the chance that it started in state 1?`, value("2/5"), r`$\frac{\frac19 \cdot 0.4}{\frac19} = 0.4$.`),
      part("f", r`It starts in 1. How many steps does it take on average until it is in 1 again? (Staying counts as one step.)`, value("9"), r`In the long run the chain is in 1 for a share $\pi_1 = \frac19$ of the time. So the average return time is $\frac{1}{\pi_1} = 9$.

Or with equations: $t_2 = 1 + 0.5t_2 + 0.3t_3$ and $t_3 = 1 + 0.1t_2 + 0.9t_3$ give $t_2 = 20$, $t_3 = 30$, and $1 + 0.4 \cdot 20 = 9$.`),
      part("g", r`Does $X_n$ converge in probability?`, choice(1, "Yes, to 3", "No", "Yes, to the long-run average"), r`No. Its *law* converges, but the chain keeps moving for ever.`),
      part("h", r`Does $\max(X_1, \dots, X_n)$ converge in probability?`, choice(0, "Yes, to 3", "No", "Yes, to 2"), r`Yes, to 3. The chain reaches state 3 sooner or later with probability 1, and then the maximum stays at 3.`),
    ] },
  { title: "Emails at a rate", points: 18, lessons: ["4.4", "2.6", "2.15"],
    given: r`Alice sends emails as a Poisson process with the rate $a$ an hour, from time 0. $Y_1$ and $Y_2$ are the times of her first and second email. Write a in your formulas.`,
    parts: [
      part("a", r`The chance of exactly three emails between time 1 and time 2`, formula("a^3*exp(-a)/6", { a: [0.3, 5] }), r`The number in one hour is Poisson with mean $a$: $\frac{a^3e^{-a}}{3!}$.`),
      part("b", r`$\mathbb E[Y_2 \mid Y_1 = y]$. Write y and a.`, formula("y+1/a", { y: [0.1, 3], a: [0.3, 5] }), r`The waiting time after the first email is exponential and independent of it: $y + \frac1a$.`),
      part("c", r`The density of $Y_1^2$ at $z > 0$. Write z and a.`, formula("a*exp(-a*sqrt(z))/(2*sqrt(z))", { z: [0.1, 4], a: [0.3, 3] }), r`$\mathbb P(Y_1^2 \le z) = 1 - e^{-a\sqrt z}$. The derivative is $\frac{a}{2\sqrt z}e^{-a\sqrt z}$.`, r`First the distribution function, then its derivative.`),
      part("d", r`The joint density of $Y_1$ and $Y_2$ at $0 \le x \le y$. Write x, y and a, as far as you need them.`, formula("a^2*exp(-a*y)", { x: [0, 0.5], y: [0.5, 3], a: [0.3, 3] }), r`$ae^{-ax} \cdot ae^{-a(y-x)} = a^2e^{-ay}$. It does not depend on $x$. So given $Y_2$, the first email is uniform before it.`),
      part("e", r`At time 1 you learn that she has sent exactly one email. What is $\mathbb E[Y_2]$ now?`, formula("1+1/a", { a: [0.3, 5] }), r`From time 1 the wait starts anew: $1 + \frac1a$.`),
      part("f", r`And $\mathbb E[Y_1]$?`, value("1/2"), r`Given one arrival in $[0, 1]$, its time is uniform there.`),
    ] },
  { title: "A second sender", points: 20, lessons: ["4.4", "2.5"],
    given: r`Bob joins at time 1 and sends emails from then on, as an independent Poisson process with the rate $b$. Write a and b in your formulas.`,
    parts: [
      part("a", r`The chance that both together send exactly $k$ emails up to time 2. Write k, a and b.`, formula("(2*a+b)^k*exp(-(2*a+b))/k!", { k: [1, 4], a: [0.3, 2], b: [0.3, 2] }), r`Alice sends a Poisson number with mean $2a$ and Bob one with mean $b$. The sum is Poisson with mean $2a + b$.`),
      part("b", r`Look at the email that Alice is writing at time 1. She started it right after the one before, or at time 0. How long does she write it in all, on average?`, formula("(2-exp(-a))/a", { a: [0.3, 5] }), r`The rest from time 1 on has the mean $\frac1a$. The part before is $\min(T, 1)$ with an exponential $T$ (look backwards in time), and its mean is $\int_0^1e^{-at}\,dt = \frac{1 - e^{-a}}{a}$. Together $\frac{2 - e^{-a}}{a}$. It is longer than a typical email, because a long one is more likely to be caught.`, r`Split it at time 1. The part before is at most one hour long.`),
      part("c", r`How long does it take on average, from time 0, until each of them has sent at least one email?`, formula("1+1/b+exp(-a)*(1/a-1/(a+b))", { a: [0.3, 3], b: [0.3, 3] }), r`If Alice sends one before time 1, we only wait for Bob: $1 + \frac1b$. This has the chance $1 - e^{-a}$.

If not, we wait from time 1 for the later of two exponential times: $\frac1a + \frac1b - \frac{1}{a+b}$. Together

$$1 + \frac1b + e^{-a}\left(\frac1a - \frac{1}{a+b}\right).$$

The posted solution has a longer form with the same value.`, r`Has Alice sent something before time 1? For the maximum of two times use max = sum − min.`),
      part("d", r`Up to time 2 there were 10 emails in all. What is the chance that exactly 4 came from Alice?`, formula("C(10,4)*(2*a)^4*b^6/(2*a+b)^10", { a: [0.3, 2], b: [0.3, 2] }), r`Each email comes from Alice with the chance $\frac{2a}{2a+b}$, independently. So $\binom{10}{4}\left(\frac{2a}{2a+b}\right)^4\left(\frac{b}{2a+b}\right)^6$.`),
    ] },
  { title: "What the counts say about the rate", points: 20, lessons: ["2.12", "3.2", "2.14", "3.3"],
    given: r`$N$ is the number of emails that Alice sends in the first hour.`,
    parts: [
      part("a1", r`Let $a = 4$. Which upper bound for $\mathbb P(N \ge 5)$ does Chebyshev's inequality give, if you use it for $|N - 4| \ge 1$?`, value("4"), r`$\frac{\operatorname{Var}(N)}{1^2} = 4$. This says nothing, since every chance is at most 1.`),
      part("a2", r`And Markov's inequality?`, value("4/5"), r`$\frac{\mathbb E[N]}{5} = \frac45$. Here it is better. The exact chance is 0.371.`),
      part("b", r`You do not know $a$, and you see 5 emails in an hour. What is the maximum likelihood estimate of $a$?`, value("5"), r`$5\ln a - a$ has the derivative $\frac5a - 1$, which is zero at $a = 5$.`),
      part("c", r`Why may you use the central limit theorem for $N$ when $a$ is large? State it exactly.`, own("The hour is cut into about $a$ equal pieces. The counts in them are independent and Poisson with mean about 1.", "So $N$ is a sum of many independent variables with the same law.", "$\\mathbb P\\left(\\frac{N - a}{\\sqrt a} \\le z\\right) \\to \\Phi(z)$ as $a \\to \\infty$."), r`Let $a$ be a whole number, and cut the hour into $a$ equal pieces. The counts in them are independent and Poisson with mean 1. So $N$ is a sum of $a$ independent variables with the same law, with mean $a$ and variance $a$:

$$\mathbb P\left(\frac{N - a}{\sqrt a} \le z\right) \to \Phi(z) \quad\text{as } a \to \infty.$$

If $a$ is not whole, the small rest does not matter in the limit.`),
      part("d", r`You see $N$, and it is large. What is an approximate 95% confidence interval for $a$?`, choice(1, r`$N \pm 1.645\sqrt N$`, r`$N \pm 1.96\sqrt N$`, r`$N \pm 1.96N$`, r`$N \pm \frac{1.96}{\sqrt N}$`), r`$N$ is nearly normal with mean $a$ and variance $a$, and we put $N$ for the unknown variance. So $N \pm 1.96\sqrt N$.`),
    ] },
  { title: "A rate that is random itself", points: 10, lessons: ["2.10", "5.5", "3.4"],
    given: r`Now the rate is random: $\Lambda$ has the density $2e^{-2\lambda}$ for $\lambda \ge 0$. Given $\Lambda$, the number $N$ in the first hour is Poisson with mean $\Lambda$.`,
    parts: [
      part("a", r`$\mathbb E[N^2]$`, value("1"), r`Given $\Lambda$ it is $\Lambda + \Lambda^2$. With $\mathbb E[\Lambda] = \frac12$ and $\mathbb E[\Lambda^2] = \frac{2}{4} = \frac12$ the result is 1.`, r`Condition on $\Lambda$ first.`),
      part("b", r`What is the best *linear* guess of $\Lambda$ from $N$, in the sense of least squares? Write n for the value of $N$.`, formula("(n+1)/3", { n: [0, 12] }), r`$\operatorname{Cov}(N, \Lambda) = \operatorname{Var}(\Lambda) = \frac14$ and $\operatorname{Var}(N) = 1 - \frac14 = \frac34$. So the guess is $\frac12 + \frac{1/4}{3/4}\left(n - \frac12\right) = \frac{n+1}{3}$.

Here it is even the best guess of all: the posterior is a gamma law with shape $n + 1$ and rate 3, and its mean is $\frac{n+1}{3}$.`),
    ] },
];
