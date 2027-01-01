import { part, value, type Question } from "./types";

const r = String.raw;

export const questions: Question[] = [
  { title: "Very rare eruptions", points: 15, lessons: ["2.5", "4.4"],
    given: r`Each year, independently of all others, there is a chance of $\frac{1}{25{,}000}$ of one super-eruption somewhere on Earth. More than one in a year is ruled out.`,
    parts: [
      part("a", r`How many super-eruptions do you expect in the next 100,000 years?`, value("4"), r`The number is binomial with $n = 100{,}000$ and $p = 1/25{,}000$. Its mean is $np = 4$.`),
      part("b", r`Use a Poisson approximation: what is the chance of exactly 3 in the next 100,000 years?`, value("exp(-4)*4^3/3!"), r`With $\lambda = 4$ the chance is $e^{-4}\,\frac{4^3}{3!} = \frac{32}{3}e^{-4} \approx 0.1954$.`, r`A binomial count with large $n$ and small $p$ is close to Poisson with $\lambda = np$.`),
      part("c", r`Use a Poisson approximation: what is the chance of at least one in the next 100 years?`, value("1-exp(-1/250)"), r`Now $\lambda = 100/25{,}000 = 1/250$. The chance of none is $e^{-1/250}$. So the answer is $1 - e^{-1/250} \approx 0.00399$, or about 1 in 250.`),
    ] },
  { title: "A football match", points: 15, lessons: ["2.5", "2.8"],
    given: r`Two teams score independent Poisson numbers of goals: $X$ with the mean 1 and $Y$ with the mean 2. There is no extra time.`,
    parts: [
      part("a", r`What is $\mathbb P(X = Y)$? The paper accepts an infinite sum. Here give its value to three digits.`, value("0.21172", { abs: 0.002 }), r`The teams are independent, so

$$\mathbb P(X = Y) = \sum_{k=0}^\infty \frac{e^{-1}}{k!}\cdot\frac{e^{-2}2^k}{k!} = e^{-3}\sum_{k=0}^\infty\frac{2^k}{(k!)^2}.$$

The terms are $1, 2, 1, 0.2222, 0.0278, \dots$ and add to 4.2525. Times $e^{-3} = 0.049787$ this is 0.2117.`, r`Sum over the common score $k$.`),
      part("b", r`What is the chance that the weaker team wins, $\mathbb P(X > Y)$? Again give the value of the double sum.`, value("0.18258", { abs: 0.002 }), r`$$\mathbb P(X > Y) = \sum_{j=1}^\infty\sum_{k=0}^{j-1}\frac{e^{-1}}{j!}\cdot\frac{e^{-2}2^k}{k!}.$$

Inside is $e^{-1}/j!$ times the chance that $Y \le j - 1$. Those chances are 0.1353, 0.4060, 0.6767, 0.8571, 0.9473 for $j = 1, \dots, 5$. The sum is 0.1826.`),
      part("c", r`What is the chance that exactly two goals fall in all?`, value("9/2*exp(-3)"), r`$X + Y$ is Poisson with the mean 3. So $e^{-3}\,\frac{3^2}{2!} = \frac92e^{-3} \approx 0.2240$. Adding the three ways $(0,2), (1,1), (2,0)$ gives the same.`, r`What is the distribution of the sum of two independent Poisson counts?`),
    ] },
  { title: "Partners in a class", points: 20, lessons: ["2.1", "2.4"],
    given: r`A teacher splits 14 students at random into 7 pairs. Neither the pairs nor the two people in a pair have an order, and all splits are equally likely.`,
    parts: [
      part("a", r`How many splits are there?`, value("14!/(2^7*7!)", { tol: 0 }), r`Line the students up. The first has 13 possible partners, the next one without a partner has 11, and so on: $13 \cdot 11 \cdot 9 \cdot 7 \cdot 5 \cdot 3 \cdot 1 = 135{,}135$. This is also $\frac{14!}{2^7\,7!}$.`, r`Let the first student choose, then the next one who is free.`),
      part("b", r`What is the chance that two given friends become partners?`, value("1/13"), r`The first friend is equally likely to get any of the 13 others. So $1/13$.`),
      part("c", r`Now 7 of the students are men and 7 are women. Let $N$ be the number of mixed pairs. What is $\mathbb E[N]$?`, value("49/13"), r`Let $N_i = 1$ if woman number $i$ gets a man. Her partner is one of 13 people, 7 of them men, so $\mathbb E[N_i] = 7/13$. Averages add, whether or not the $N_i$ are independent: $7 \cdot \frac{7}{13} = \frac{49}{13}$.`, r`Count with indicators, one for each woman.`),
      part("d", r`What is $\mathbb E[N^2]$?`, value("49/13+42*7/13*6/11"), r`$N^2 = \sum_i\sum_j N_iN_j$. The 7 terms with $i = j$ give $7/13$ each, because $N_i^2 = N_i$.

For $i \neq j$ the first woman gets a man with chance $7/13$. Then 11 people are possible for the second one, 6 of them men: $\frac{7}{13}\cdot\frac{6}{11}$. There are 42 such terms.

$$\mathbb E[N^2] = \frac{49}{13} + 42\cdot\frac{7}{13}\cdot\frac{6}{11} = \frac{2303}{143} \approx 16.10.$$`),
    ] },
  { title: "Four short sums", points: 20, lessons: ["0.1", "0.3", "2.5"],
    parts: [
      part("a", r`$\displaystyle\lim_{n\to\infty}\left(1 - \frac{1}{4n}\right)^n$`, value("exp(-1/4)"), r`$(1 + x/n)^n \to e^x$. Here $x = -\frac14$, so $e^{-1/4} \approx 0.7788$.`),
      part("b", r`$\displaystyle\sum_{k=0}^{9}\binom9k\,2^k\,8^{9-k}$`, value("10^9", { tol: 0 }), r`This is the binomial theorem for $(2 + 8)^9 = 10^9$.`),
      part("c", r`$\displaystyle\sum_{k=0}^\infty\frac{1}{2^k\,k!}$`, value("exp(1/2)"), r`It is the series of $e^x$ at $x = \frac12$: $\sqrt e \approx 1.6487$.`),
      part("d", r`$\displaystyle\sum_{k=0}^\infty\left(\frac56\right)^{k-1}\frac16\,k$`, value("6"), r`The terms are $k\,\mathbb P(T = k)$, where $T$ is the number of throws until the first six. Its mean is $1/p = 6$.`, r`Which random variable has these weights?`),
    ] },
  { title: "Three winners by lot", points: 15, lessons: ["2.1", "2.2"],
    given: r`In a contest with ten people, three winners are drawn at random, with all groups of three equally likely. Three of the ten are friends. $A$ is the event that all three friends win, and $B$ the event that at least two of them win.`,
    parts: [
      part("a", r`$\mathbb P(A)$`, value("1/120"), r`One of the $\binom{10}{3} = 120$ groups: $1/120$.`),
      part("b", r`$\mathbb P(B)$`, value("22/120"), r`Either all three win (1 way), or one of the three friends is left out and one of the seven others wins ($3 \cdot 7 = 21$ ways). So $22/120 = 11/60 \approx 0.1833$.`),
      part("c", r`$\mathbb P(A \mid B)$`, value("1/22"), r`$A$ lies inside $B$. So $\frac{1/120}{22/120} = \frac{1}{22}$. Two friends among the winners still make the third one unlikely: there is one way for all three, and 21 ways for two.`),
    ] },
  { title: "A thermometer", points: 15, lessons: ["2.4"],
    given: r`A thermometer shows $X$, one of 98, 99, 100, 101 and 102, each with the chance $\frac15$.`,
    parts: [
      part("a", r`$\operatorname{Var}(X)$`, value("2"), r`The mean is 100. The squared distances are $4, 1, 0, 1, 4$ with the average 2.`),
      part("b", r`$\mathbb E[X^2]$`, value("10002", { tol: 0 }), r`$\mathbb E[X^2] = \operatorname{Var}(X) + \mathbb E[X]^2 = 2 + 10{,}000 = 10{,}002$.`),
      part("c", r`Independently, $N$ is 0, 1 or 2 with equal chance. What is $\mathbb E[2N^3 + 3X^2]$?`, value("30012", { tol: 0 }), r`$\mathbb E[N^3] = \frac{0 + 1 + 8}{3} = 3$. So $2 \cdot 3 + 3 \cdot 10{,}002 = 30{,}012$.`),
    ] },
];
