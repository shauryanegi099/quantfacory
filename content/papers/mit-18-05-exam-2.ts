import { choice, formula, part, value, type Question } from "./types";

const r = String.raw;

export const questions: Question[] = [
  { title: "Frequentist or Bayesian?", points: 10, lessons: ["3.3", "3.4"],
    given: r`To which way of thinking does each belong?`,
    parts: [
      part("a", r`A p-value`, choice(0, "Frequentist", "Bayesian", "Both"), r`Frequentist. It is a probability of data, computed as if the null hypothesis were true.`),
      part("b", r`A prior distribution`, choice(1, "Frequentist", "Bayesian", "Both"), r`Bayesian. A frequentist gives no probabilities to hypotheses.`),
      part("c", r`The average of the data`, choice(2, "Frequentist", "Bayesian", "Both"), r`Both. It is a statistic, computed from the data alone.`),
      part("d", r`"The mean weight lies between 92.3 and 100 mg with probability 3%."`, choice(1, "Frequentist", "Bayesian", "Both"), r`Bayesian. It gives a probability to a statement about an unknown parameter.`),
      part("e", r`"The odds of the null hypothesis against the alternative are 1 to 3."`, choice(1, "Frequentist", "Bayesian", "Both"), r`Bayesian. Odds of hypotheses are probabilities of hypotheses.`),
    ] },
  { title: "Two kinds of error", points: 6, lessons: ["3.3"],
    given: r`A test has the significance level 0.025 and the power 95%.`,
    parts: [
      part("a", r`The null hypothesis is true. What is the chance of a type I error?`, value("0.025"), r`A type I error is to reject a true null hypothesis. Its chance is the significance level.`),
      part("b", r`The alternative is true. What is the chance of a type II error?`, value("0.05"), r`A type II error is not to reject a false null hypothesis: $1 - 0.95 = 0.05$.`),
    ] },
  { title: "Which test has more power?", points: 3, lessons: ["3.3"],
    parts: [part("", r`Two tests each have a picture with the density of the data under the null hypothesis and under the alternative. In the first picture the two curves are far apart, and the region of rejection holds most of the alternative curve. In the second they nearly cover each other, and it holds little of it. Which test has more power?`, choice(0, "The first", "The second", "Both the same"), r`The first. Power is the area under the *alternative* curve above the region of rejection.`)] },
  { title: "A coin from the street", points: 3, lessons: ["3.4"],
    parts: [part("", r`You find a coin with the unknown chance $\theta$ of heads. Which prior makes sense?`, choice(1, r`Uniform on $[0, 0.5]$`, "Beta(2, 2)", r`$N(0.5, 0.25)$`), r`Beta(2, 2). It lives on $[0, 1]$ and treats heads and tails alike. The uniform one rules out every $\theta$ above one half. The normal one gives weight to values below 0 and above 1.`)] },
  { title: "Conjugate priors", points: 4, lessons: ["3.4"],
    parts: [
      part("a", r`The prior is proportional to $\theta^a(1-\theta)^b$, and the data are $x$ successes in 10 trials. Is it conjugate?`, choice(0, "Yes", "No"), r`Yes. Prior times likelihood is proportional to $\theta^{a+x}(1-\theta)^{b+10-x}$, which has the same form.`),
      part("b", r`The prior is proportional to $\lambda^{a-1}e^{-b\lambda}$, and the likelihood is $\lambda e^{-\lambda x}$. Is it conjugate?`, choice(0, "Yes", "No"), r`Yes. The product is proportional to $\lambda^ae^{-(b+x)\lambda}$, which has the same form.`),
    ] },
  { title: "A rate by maximum likelihood", points: 12, lessons: ["3.2"],
    parts: [part("", r`The density is $f(x) = \frac12\beta^3x^2e^{-\beta x}$ for $x > 0$. You see 1, 1, 2, 3 and 5. What is the maximum likelihood estimate of $\beta$?`, value("5/4"), r`The log-likelihood is $15\ln\beta - 12\beta$ plus a constant, as the data add up to 12. Its derivative $\frac{15}{\beta} - 12$ is zero at $\beta = \frac54$.`, r`Only two terms of the log-likelihood contain $\beta$.`)] },
  { title: "Three letters, one unknown", points: 15, lessons: ["3.4"],
    parts: [part("", r`A process gives A, B or C with the chances $\frac\theta2, \frac\theta2, 1 - \theta$. The prior density of $\theta$ on $[0, 1]$ is $3\theta^2$. You see A, B, C, A, B. What is the posterior density? Write theta.`, formula("56*theta^6*(1-theta)", { theta: [0, 1] }), r`The likelihood is $\left(\frac\theta2\right)^4(1-\theta)$. Times the prior it is proportional to $\theta^6(1-\theta)$. Since $\int_0^1\theta^6(1-\theta)\,d\theta = \frac17 - \frac18 = \frac{1}{56}$, the posterior density is $56\,\theta^6(1-\theta)$.`, r`Leave out every constant, and fix the total to 1 at the end.`)] },
  { title: "Children with superpowers", points: 12, lessons: ["2.2", "3.4"],
    parts: [part("", r`The odds that a child has a superpower are 1 to 100. A question is answered correctly by every child with the power and by 10% of the others. A child answers correctly. What are the odds now? Write them as a fraction.`, value("1/10"), r`New odds = old odds × likelihood ratio: $\frac{1}{100} \cdot \frac{1}{0.1} = \frac{1}{10}$.`)] },
  { title: "A one-sided z-test", points: 15, lessons: ["3.3"],
    given: r`You reject in the right tail with the significance level 0.1. The data give $z = 2$. In the language R, pnorm(x) is $\Phi(x)$ and qnorm(p) is its inverse.`,
    parts: [
      part("a", r`Which command gives the critical value?`, choice(3, "pnorm(0.1)", "pnorm(0.9)", "qnorm(0.1)", "qnorm(0.9)", "qnorm(0.95)"), r`qnorm(0.9). A tail of 0.1 on the right leaves 0.9 on the left.`),
      part("b", r`What is the critical value?`, value("Phiinv(0.9)", { abs: 0.012 }), r`$\Phi(1.28) \approx 0.90$.`),
      part("c", r`Which command gives the p-value?`, choice(1, "pnorm(2)", "1 - pnorm(2)", "qnorm(0.9)", "1 - qnorm(0.9)"), r`1 - pnorm(2), the area to the right of 2.`),
      part("d", r`What is the p-value?`, value("Phi(-2)", { abs: 0.0006 }), r`$1 - 0.9772 = 0.0228$.`),
      part("e", r`Do you reject the null hypothesis?`, choice(0, "Yes", "No"), r`Yes. $2 > 1.28$, or in other words $0.0228 < 0.1$.`),
    ] },
  { title: "Genes and diabetes", points: 15, lessons: ["3.3"],
    given: r`Among 50 people with diabetes 15 carry a certain gene, and 35 do not. Among 50 people without it 5 carry the gene, and 45 do not. Test at the level 0.05 whether the gene is equally frequent in both groups.`,
    parts: [
      part("a", r`How many of the 50 people with diabetes would you expect to carry the gene, if it made no difference?`, value("10"), r`In all, 20 of 100 carry it. So 10 of 50.`),
      part("b", r`What is the chi-squared statistic?`, value("6.25", { abs: 0.02 }), r`The expected counts are 10, 40, 10, 40, and each differs by 5 from what was seen: $\frac{25}{10} + \frac{25}{40} + \frac{25}{10} + \frac{25}{40} = 6.25$.`),
      part("c", r`How many degrees of freedom?`, value("1", { tol: 0 }), r`$(2 - 1)(2 - 1) = 1$.`),
      part("d", r`The limit for this level is 3.84. What do you conclude?`, choice(0, "Reject: the frequencies differ", "Do not reject", "The gene causes diabetes"), r`$6.25 > 3.84$, so you reject equal frequencies. The p-value is about 0.012. A test like this says nothing about causes.`),
    ] },
];
