import { choice, formula, part, value, type Question } from "./types";

const r = String.raw;

export const questions: Question[] = [
  { title: "Thirty girls in one room", points: 10, lessons: ["2.1", "2.2", "2.4"],
    given: r`30 boys and 30 girls are split at random into two classes of 30. $A$ is the event that class 1 has only girls. $B$ is the event that it has at least 29 girls.

You hear that $B$ has happened. Three parents argue about the chance of $A$. The first says $\frac12$, because any child is a girl with this chance. The second says $\frac{1}{31}$, because one girl is left among 31 children. The third says that it is lower still.`,
    parts: [
      part("a", r`What is $\mathbb P(B)/\mathbb P(A)$?`, value("901", { tol: 0 }), r`One of the $\binom{60}{30}$ splits gives $A$. For exactly 29 girls, choose the girl who is missing (30 ways) and the boy who is there (30 ways). So $\mathbb P(A) = 1/\binom{60}{30}$ and $\mathbb P(B) = 901/\binom{60}{30}$.`, r`Count the splits with exactly 29 girls.`),
      part("b1", r`What is $\mathbb P(A \mid B)$?`, value("1/901"), r`$A$ lies inside $B$: $\mathbb P(A)/\mathbb P(B) = 1/901$.`),
      part("b2", r`Who is right?`, choice(2, "The first parent", "The second parent", "The third parent", "None of them"), r`The third. The second parent takes 29 *given* girls and asks for the last child. But the news is only that *some* 29 are girls, and that can happen in 900 ways.`),
      part("c", r`$G$ and $B$ are the numbers of girls and boys in class 1. What is $\mathbb E[GB]$?`, value("900*29/118"), r`Sum over all 900 pairs of a girl and a boy. Both are in class 1 with the chance $\frac12 \cdot \frac{29}{59}$. So $900 \cdot \frac{29}{118} = \frac{13050}{59} \approx 221.2$.`, r`Use one indicator for each pair of a girl and a boy.`),
    ] },
  { title: "Two noisy exams", points: 10, lessons: ["2.8", "2.9", "2.10"],
    given: r`A child's scores in two exams are $S_1 = A + 2B_1$ and $S_2 = A + 2B_2$. The ability $A$ and the noise $B_1, B_2$ are independent standard normals.`,
    parts: [
      part("a", r`$\mathbb E[S_1S_2]$`, value("1"), r`Multiply out. Only $\mathbb E[A^2] = 1$ does not vanish.`),
      part("b1", r`$\operatorname{Var}(S_1)$`, value("5"), r`$1 + 2^2 \cdot 1 = 5$. The second score has the same.`),
      part("b2", r`The correlation of $S_1$ and $S_2$`, value("1/5"), r`The covariance is 1 and both variances are 5: $\frac15$.`),
      part("c", r`$\mathbb E[S_2 \mid S_1]$, as a function of $s$, the value of $S_1$`, formula("s/5", { s: [-4, 4] }), r`For jointly normal variables with the mean 0 it is $\frac{\operatorname{Cov}}{\operatorname{Var}(S_1)}\,s = \frac s5$. A score of 5 promises only 1 in the second exam: most of it was noise.`),
    ] },
  { title: "The entropy of a song", points: 10, lessons: ["2.4", "2.1"],
    given: r`A song has 16 bars. In each bar, independently, a chord is played: chord 1 with the chance $\frac12$, and each of four others with $\frac18$. $X = (X_1, \dots, X_{16})$ is the whole song.

The entropy of a random variable is $H(X) = -\sum_x p(x)\log_2p(x)$. It measures in bits how much you learn from its value.`,
    parts: [
      part("a", r`$H(X_1)$, in bits`, value("2"), r`$\frac12\cdot\log_22 + 4\cdot\frac18\cdot\log_28 = \frac12 + \frac32 = 2$.`),
      part("b", r`$H(X)$, in bits`, value("32"), r`For independent parts entropies add: $16 \cdot 2 = 32$.`),
      part("c", r`You find out the song with questions that are answered yes or no. What is the smallest possible average number of questions?`, value("32"), r`For each bar ask first: is it chord 1? If not, two more questions single out one of the four others. This takes 1 question with the chance $\frac12$ and 3 with the chance $\frac12$: 2 on average, 32 for the song. No plan can do better than the entropy.`, r`Ask first about what is most likely.`),
      part("d1", r`$S$ is the set of bars in which chord 1 is played. What is $H(S)$?`, value("16"), r`$S$ is the result of 16 fair coin tosses. That is 16 bits.`),
      part("d2", r`What is the entropy of the pair $(S, X)$?`, value("32"), r`The song determines $S$. So the pair tells no more than $X$: 32 bits.`),
      part("d3", r`What is the entropy of $X$ that is left on average when $S$ is known?`, value("16"), r`$H(S, X) = H(S) + H(X \mid S)$, so $32 - 16 = 16$. Check: 8 bars are open on average, with 2 bits each.`),
    ] },
  { title: "Changing subjects", points: 10, lessons: ["4.3"],
    given: r`Each week a student has one of five subjects. From Maths, the student stays with the chance $\frac12$ and goes to each other subject with $\frac18$. From any other subject, all five are equally likely for the next week. Business is one of the other four.`,
    parts: [
      part("a", r`Write down the transition matrix. In the row for Maths, what is the sum of the squares of the entries? (This checks your row.)`, value("1/4+4/64"), r`With Maths first, the first row is $\left(\frac12, \frac18, \frac18, \frac18, \frac18\right)$, and all other rows are $\left(\frac15, \frac15, \frac15, \frac15, \frac15\right)$. The squares of the first row add to $\frac14 + \frac{4}{64} = \frac{5}{16}$.`),
      part("b", r`The student has Maths this week. What is the chance of Business two weeks later?`, value("13/80"), r`Through Maths: $\frac12\cdot\frac18$. Through any other subject: $\frac12\cdot\frac15$. Together $\frac12\left(\frac18 + \frac15\right) = \frac{13}{80} = 0.1625$.`),
      part("c1", r`In the long run, which share of the weeks is spent on Maths?`, value("2/7"), r`Let $c$ be the share of each other subject, so Maths has $1 - 4c$. The balance for Maths is $1 - 4c = \frac12(1 - 4c) + \frac45c$. So $c = \frac{5}{28}$, and Maths has $\frac{8}{28} = \frac27$.`, r`By symmetry the other four shares are equal.`),
      part("c2", r`And on each of the others?`, value("5/28"), r`$\frac{5}{28}$, from the same balance. Check: $\frac{8}{28} + 4\cdot\frac{5}{28} = 1$.`),
    ] },
  { title: "A call on an exponential variable", points: 10, lessons: ["2.6", "14.5", "9.5"],
    given: r`$X$ is exponential with the rate 1, and $C(K) = \mathbb E[\max(X - K, 0)]$.`,
    parts: [
      part("a", r`$C(K)$ for $K \ge 0$, as a function of $K$`, formula("exp(-K)", { K: [0.1, 5] }), r`$\int_K^\infty(x - K)e^{-x}\,dx = e^{-K}\int_0^\infty ye^{-y}\,dy = e^{-K}$. Without memory, what lies above $K$ is again exponential with the mean 1, and it exists with the chance $e^{-K}$.`),
      part("b1", r`$C'(K)$`, formula("-exp(-K)", { K: [0.1, 5] }), r`$-e^{-K}$. In general $C'(K) = -\mathbb P(X > K)$.`),
      part("b2", r`$C''(K)$`, formula("exp(-K)", { K: [0.1, 5] }), r`$e^{-K}$, the density of $X$. This is the theorem of Breeden and Litzenberger: the second derivative of call prices in the strike is the density.`),
      part("c", r`$\mathbb E[X^3 + 3X^2 + 3X + 1]$`, value("16"), r`$\mathbb E[X^k] = k!$. So $6 + 3\cdot2 + 3\cdot1 + 1 = 16$.`, r`What is $\mathbb E[X^k]$?`),
    ] },
  { title: "An election as a martingale", points: 10, lessons: ["4.6", "4.7", "4.2"],
    given: r`100 voters support 23 candidates. Fifteen candidates have 2 voters each, five have 3 each, and the last three have 11, 21 and 23.

Again and again two voters, drawn at random, talk. If they support different candidates, a fair coin decides which of them changes to the other's candidate. This goes on until time $T$, when all 100 agree. $A_i(t)$ is the number of supporters of candidate $i$.`,
    parts: [
      part("a", r`Is each $A_i(t)$ a martingale?`, choice(0, "Yes, for every candidate", "Only for the largest candidate", "No, because large candidates attract voters", "No, because the process stops"), r`Yes. $A_i$ changes only when a supporter of $i$ meets a voter of somebody else. Then it goes up or down by 1, each with the chance $\frac12$. So the expected change is zero.`),
      part("b", r`What is the chance that the leader, who starts with 23, is down to a single voter at some moment before $T$?`, value("7/9"), r`Stop when $A$ reaches 1 or 100. The average stays 23: $1\cdot p + 100(1 - p) = 23$. So $p = \frac{77}{99} = \frac79$.`, r`Stop the martingale at 1 or at 100.`),
      part("c", r`$N$ counts the candidates who have exactly one voter at some moment before $T$. What is $\mathbb E[N]$?`, value("200/9"), r`For a candidate who starts with $a$ the chance is $\frac{100 - a}{99}$. Add over all 23: $\frac{2300 - 100}{99} = \frac{2200}{99} = \frac{200}{9}$.`),
      part("d", r`What is the chance that the winner is somebody who once had a single voter?`, value("2/9"), r`Candidate $i$ falls to 1 with the chance $\frac{100 - a_i}{99}$, and from there wins with the chance $\frac{1}{100}$. Only one candidate can win, so add: $\frac{2200}{99}\cdot\frac{1}{100} = \frac29$.`, r`From one voter, what is the chance to reach 100?`),
    ] },
  { title: "A point in a disc", points: 10, lessons: ["2.8", "2.15"],
    given: r`$(X, Y)$ is uniform on the disc $x^2 + y^2 \le 1$.`,
    parts: [
      part("a1", r`The joint density inside the disc`, value("1/pi"), r`The area is $\pi$, so the density is $\frac1\pi$.`),
      part("a2", r`The density of $X$, as a function of $x$ in $(-1, 1)$`, formula("2*sqrt(1-x^2)/pi", { x: [-0.9, 0.9] }), r`At $x$ the disc is $2\sqrt{1 - x^2}$ high. So $\frac2\pi\sqrt{1 - x^2}$.`),
      part("b", r`$\mathbb P(0 < X < Y)$`, value("1/8"), r`This is the slice between the angles $45°$ and $90°$: one eighth of the disc.`),
      part("c", r`The density of $Z = X^2 + Y^2$ at any point of $(0, 1)$`, value("1"), r`$\mathbb P(Z \le a) = \frac{\pi(\sqrt a)^2}{\pi} = a$. So $Z$ is uniform with the density 1.`),
    ] },
  { title: "The third event", points: 10, lessons: ["4.4", "4.6"],
    given: r`Events come as a Poisson process with the rate 3 a year, at the times $X_1 < X_2 < X_3 < \dots$`,
    parts: [
      part("a", r`The density of $X_3$, as a function of $y > 0$`, formula("27*y^2*exp(-3*y)/2", { y: [0.1, 4] }), r`A gamma density with $n = 3$ and $\lambda = 3$: $\frac{\lambda^3y^2}{2!}e^{-\lambda y} = \frac{27}{2}y^2e^{-3y}$.`),
      part("b", r`The chance of at least three events in the first year`, value("1-17/2*exp(-3)"), r`$1 - e^{-3}\left(1 + 3 + \frac92\right) = 1 - \frac{17}{2}e^{-3} \approx 0.5768$.`),
      part("c", r`$Y_0 = 0$ and $Y_k = X_k - \frac k3$. Is $Y_0, Y_1, \dots$ a martingale?`, choice(0, "Yes", "No, because the times only grow", "No, because the steps are not symmetric", "Only if you stop it"), r`Yes. The waiting times are independent with the mean $\frac13$. So each step of $Y$ has the mean zero, whatever came before. A martingale does not need symmetric steps.`),
    ] },
  { title: "Twelve hats", points: 10, lessons: ["2.1", "2.4"],
    given: r`Three people own four hats each. All 12 hats are mixed, and each person gets four of them at random. $N$ is the number of people who get exactly their own four back.`,
    parts: [
      part("a1", r`$a = \mathbb P(\text{person 1 gets the own hats})$`, value("1/495"), r`One of $\binom{12}{4} = 495$ possible hands.`),
      part("a2", r`$b = \mathbb P(\text{persons 1 and 2 both get their own})$`, value("1/34650"), r`After the first, 8 hats are left: $\frac{1}{495}\cdot\frac{1}{\binom84} = \frac{1}{495 \cdot 70} = \frac{1}{34{,}650}$.`),
      part("b1", r`$\mathbb E[N]$`, value("3/495"), r`$3a = \frac{1}{165}$.`),
      part("b2", r`$\operatorname{Var}(N)$`, value("3/495+6/34650-9/495^2"), r`$\mathbb E[N^2] = 3a + 6b$, from 3 equal and 6 different pairs. So $3a + 6b - 9a^2 \approx 0.006197$.`),
      part("c", r`$\mathbb P(N > 0)$`, value("3/495-2/34650"), r`If two people have their own hats, so has the third. So the chance for all three is $b$ too. Inclusion and exclusion: $3a - 3b + b = 3a - 2b \approx 0.006003$.`, r`Can exactly two people get their own hats?`),
    ] },
  { title: "A sum of small numbers", points: 10, lessons: ["2.11", "2.14", "2.8"],
    given: r`$X_1, X_2, \dots$ are independent. Each is 0 with the chance $\frac18$, 1 with $\frac34$ and 2 with $\frac18$. $S_n$ is the sum of the first $n$, and $A_n = S_n/n$.`,
    parts: [
      part("a1", r`The moment generating function of $S_{50}$, as a function of $t$`, formula("(1/8+3/4*exp(t)+1/8*exp(2*t))^50", { t: [-0.15, 0.15] }), r`One term has $\frac18 + \frac34e^t + \frac18e^{2t}$. Fifty independent terms give its power 50.`),
      part("a2", r`The moment generating function of $A_{50}$, as a function of $t$`, formula("(1/8+3/4*exp(t/50)+1/8*exp(t/25))^50", { t: [-3, 3] }), r`$\mathbb E[e^{tS_{50}/50}]$ is the same function at $t/50$.`),
      part("b1", r`$\mathbb E[X_1]$`, value("1"), r`The values lie evenly around 1.`),
      part("b2", r`$\operatorname{Var}(X_1)$`, value("1/4"), r`$\frac18\cdot1 + \frac18\cdot1 = \frac14$.`),
      part("c", r`Use the central limit theorem: about what is $\mathbb P(S_{100} > 110)$?`, value("Phi(-2)", { tol: 0.02 }), r`The mean is 100 and the standard deviation $\sqrt{100/4} = 5$. So 110 is two of them above: $\Phi(-2) \approx 0.0228$.`),
      part("d", r`The correlation of $S_{50}$ and $S_{200}$`, value("1/2"), r`The covariance is the variance of the shared part, $\frac{50}{4}$. So $\frac{50/4}{\sqrt{(50/4)(200/4)}} = \sqrt{\frac{50}{200}} = \frac12$.`, r`Split $S_{200}$ into $S_{50}$ and the rest.`),
    ] },
];
