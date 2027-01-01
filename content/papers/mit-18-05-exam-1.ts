import { choice, formula, part, value, type Question } from "./types";

const r = String.raw;

export const questions: Question[] = [
  { title: "Two quick ones", points: 10, lessons: ["2.4", "2.1", "2.2"],
    parts: [
      part("a", r`Three bell-shaped densities stand on the same axes. The first is high and narrow, the second is lower and wider, the third is the lowest and the widest. Which variable has the greatest variance?`, choice(2, "The first", "The second", "The third", "You cannot tell"), r`The third. Variance measures the spread around the mean. The area under each curve is 1, so a wide curve has to be low.`),
      part("b1", r`$\mathbb P(A) = 0.7$, $\mathbb P(B) = 0.3$ and $\mathbb P(A \cap B) = 0.25$. What is $\mathbb P(A \cup B)$?`, value("0.75"), r`$0.7 + 0.3 - 0.25 = 0.75$.`),
      part("b2", r`What is $\mathbb P(A \mid B)$?`, value("5/6"), r`$\frac{0.25}{0.3} = \frac56$.`),
    ] },
  { title: "Passwords", points: 15, lessons: ["2.1"],
    given: r`A password has 10 places: 5 letters out of 52 (small and capital), 3 digits, and 2 *different* symbols out of 5. Letters and digits may repeat.`,
    parts: [
      part("a", r`How many passwords are there?`, value("C(10,2)*C(8,5)*20*10^3*52^5"), r`Choose the places for the symbols: $\binom{10}{2}$. Fill them: $5 \cdot 4$. Choose the places for the letters: $\binom85$. Fill them: $52^5$. The digits take the rest: $10^3$. Multiply: $\binom{10}{2}\binom85 \cdot 20 \cdot 52^5 \cdot 10^3 \approx 1.92 \cdot 10^{16}$.`, r`First choose the places, then fill them.`),
      part("b", r`What is the chance that the two symbols stand next to each other?`, value("1/5"), r`Only the places of the symbols matter. Of the $\binom{10}{2} = 45$ pairs, 9 are neighbours: $\frac{9}{45} = \frac15$.`),
    ] },
  { title: "Two kinds of dice", points: 25, lessons: ["2.2", "2.8"],
    given: r`A cup holds 5 dice with four sides and 3 dice with six sides. You draw one and roll it. $D$ is its number of sides and $R$ the result.`,
    parts: [
      part("a1", r`From the joint table: $\mathbb P(D = 4, R = 2)$`, value("5/32"), r`$\frac58 \cdot \frac14 = \frac{5}{32}$. The same holds for $R = 1, 3, 4$.`),
      part("a2", r`$\mathbb P(D = 6, R = 5)$`, value("1/16"), r`$\frac38 \cdot \frac16 = \frac{1}{16}$. The same holds for every other result of this die.`),
      part("b", r`$\mathbb P(R = 3)$`, value("7/32"), r`$\frac{5}{32} + \frac{1}{16} = \frac{7}{32}$. It lies between $\frac16$ and $\frac14$, as it must.`),
      part("c", r`$\mathbb P(D = 4 \mid R = 3)$`, value("5/7"), r`$\frac{5/32}{7/32} = \frac57$.`),
      part("d", r`Are $D$ and $R$ independent?`, choice(1, "Yes", "No"), r`No. $\mathbb P(D = 4, R = 6) = 0$, but neither $\mathbb P(D = 4)$ nor $\mathbb P(R = 6)$ is zero.`),
    ] },
  { title: "A test with three outcomes", points: 10, lessons: ["2.2"],
    parts: [part("", r`2% of people have a disease. For them a test is positive in 70% of cases, negative in 10% and uncertain in 20%. For the others it is positive in 10%, negative in 60% and uncertain in 30%. Somebody tests positive. What is the chance that they have the disease?`, value("1/8"), r`$\frac{0.02 \cdot 0.7}{0.02 \cdot 0.7 + 0.98 \cdot 0.1} = \frac{0.014}{0.112} = \frac18$.`)] },
  { title: "Late for lunch", points: 25, lessons: ["2.8", "0.4"],
    given: r`Two friends are late by $X$ and $Y$ hours, both between 0 and 1. The joint density is $f(x, y) = \frac54 - xy$.`,
    parts: [
      part("a", r`What is the density of $X$?`, formula("5/4-x/2", { x: [0, 1] }), r`$\int_0^1\left(\frac54 - xy\right)dy = \frac54 - \frac x2$. By symmetry $Y$ has the same.`),
      part("b", r`Are $X$ and $Y$ independent?`, choice(1, "Yes", "No"), r`No. The product of the two densities is not $\frac54 - xy$.`),
      part("c1", r`$\mathbb E[X]$`, value("11/24"), r`$\int_0^1\left(\frac{5x}{4} - \frac{x^2}{2}\right)dx = \frac58 - \frac16 = \frac{11}{24}$.`),
      part("c2", r`$\operatorname{Var}(X)$`, value("47/576"), r`$\mathbb E[X^2] = \frac{5}{12} - \frac18 = \frac{7}{24}$. So the variance is $\frac{7}{24} - \left(\frac{11}{24}\right)^2 = \frac{47}{576}$.`),
      part("d1", r`$\operatorname{Cov}(X, Y)$`, value("-5/576"), r`$\mathbb E[XY] = \frac{5}{16} - \frac19 = \frac{29}{144}$. Take away $\left(\frac{11}{24}\right)^2 = \frac{121}{576}$: $\frac{116 - 121}{576} = -\frac{5}{576}$.`),
      part("d2", r`The correlation of $X$ and $Y$`, value("-5/47"), r`$\frac{-5/576}{47/576} = -\frac{5}{47} \approx -0.106$.`),
      part("e", r`What is the chance that the second friend comes after the first, but at most 0.1 hours later? MIT only asked for the integral. Here you may compute it too.`, value("0.0879125", { tol: 0.006 }), r`The region is the strip $x < y < x + 0.1$ inside the square:

$$\int_0^{0.9}\int_x^{x+0.1}\left(\tfrac54 - xy\right)dy\,dx + \int_{0.9}^1\int_x^1\left(\tfrac54 - xy\right)dy\,dx \approx 0.0879.$$`, r`Draw the strip. Near the corner it is cut off.`),
    ] },
  { title: "Solar panels before the deadline", points: 10, lessons: ["2.14"],
    parts: [part("", r`A factory makes a random number of panels each day, independently, with mean 500 and variance 50,000. What is the chance of more than 10,500 panels in 20 days, roughly?`, value("Phi(-0.5)", { abs: 0.003 }), r`The sum has the mean 10,000 and the variance $20 \cdot 50{,}000 = 10^6$, so the standard deviation 1000. By the central limit theorem the chance is about $1 - \Phi(0.5) = 0.3085$.`)] },
];
