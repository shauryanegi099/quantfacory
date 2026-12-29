import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Daily returns of a share have no correlation with each other. Are they independent?",
      options: [
        { text: "Yes, that is what no correlation means", why: "Correlation only sees straight-line links between the returns themselves. Their *sizes* can still be linked." },
        { text: "Not necessarily: their squares may be correlated", correct: true, why: "In a GARCH model the returns are uncorrelated, and a wild day still makes a wild day more likely." },
        { text: "No, prices always follow trends", why: "A trend would show as a correlation of the returns. Here there is none." },
      ],
    },
    {
      question: "A GARCH model has $\\omega = 0.05$, $\\alpha = 0.10$ and $\\beta = 0.85$, for returns in percent. What is the long-run spread of a day?",
      options: [
        { text: "0.05%", why: "$\\omega$ is only the constant part. The two other terms carry most of the variance." },
        { text: "0.95%", why: "$0.95$ is $\\alpha + \\beta$, the share of a jump that is kept from day to day." },
        { text: "1%", correct: true, why: "$\\omega/(1-\\alpha-\\beta) = 0.05/0.05 = 1$ is the variance, and its root is 1%." },
      ],
    },
    {
      question: "In the same model, how fast does a jump in the expected variance fade?",
      options: [
        { text: "By the factor 0.95 a day", correct: true, why: "The persistence is $\\alpha + \\beta$. The half-life is $\\ln 2/(-\\ln 0.95) = 13.5$ days." },
        { text: "By the factor 0.85 a day", why: "This forgets that wild days feed the $\\alpha$ term. On average the squared return equals the expected variance, so both parts are kept." },
        { text: "It is gone after one day", why: "That would be so in a model with $\\beta = 0$ and a small $\\alpha$, and even there not completely." },
      ],
    },
    {
      question: "What does EWMA with $\\lambda = 0.94$ expect for the volatility of a day three months from now?",
      options: [
        { text: "The long-run average", why: "EWMA has no long-run level. That is what $\\omega$ gives to GARCH." },
        { text: "The same as for tomorrow", correct: true, why: "The weights add up to 1, so the expected variance stays where it is. For one day this is fine. For a year it is not." },
        { text: "Zero", why: "The *expected* variance stays constant. Typical paths of such a model do sink towards zero, which is why it is a rule for forecasts and not a model of a market." },
      ],
    },
    {
      question: "A 99% loss limit was broken 10 times in 1,000 days, 7 of them within one month. What does that say?",
      options: [
        { text: "The limit is good, since 10 were expected", why: "The number is right and the timing is not. In that month the limit was far too small." },
        { text: "The limit is too strict", why: "The total is as expected. Nothing says that it is too strict." },
        { text: "The limit does not follow the changes of volatility", correct: true, why: "Breaches of a good limit are spread out like independent events. Groups mean that the limit knew less than it could have." },
      ],
    },
    {
      question: "You fit GARCH to ten years and divide each return by its expected spread. What should be left if the model is right?",
      options: [
        { text: "Numbers with equal spread and no links between their squares", correct: true, why: "Then the model has explained the clusters. Fat tails or a difference between falls and rises show what it has missed." },
        { text: "Zeros", why: "The model expects the *spread* of a day and not its return. The shock remains." },
        { text: "The same clusters, but smaller", why: "Then the model would have missed part of the pattern it was made for." },
      ],
    },
  ],
  cards: [
    { id: "3.11/model", front: "Write down the GARCH(1,1) model.", back: "$r_t = \\sigma_t z_t$ with $\\sigma_{t+1}^2 = \\omega + \\alpha r_t^2 + \\beta\\sigma_t^2$. The shocks $z_t$ are independent draws from one distribution with average 0 and variance 1." },
    { id: "3.11/long", front: "When does GARCH(1,1) have a finite long-run variance, and what is it?", back: "Exactly if $\\alpha + \\beta < 1$ (for $\\omega > 0$). It is $\\frac{\\omega}{1-\\alpha-\\beta}$." },
    { id: "3.11/fade", front: "How does a jump in the expected variance fade?", back: "By the factor $\\alpha+\\beta$ each day. Its half-life is $\\frac{\\ln 2}{-\\ln(\\alpha+\\beta)}$: 34 days for 0.98." },
    { id: "3.11/ewma", front: "How is EWMA related to GARCH?", back: "It is the case $\\omega = 0$, $\\alpha = 1-\\lambda$, $\\beta = \\lambda$. It has no long-run level, so its forecast is the same for every day ahead." },
    { id: "3.11/average", front: "How do you get the expected volatility over the next 30 days?", back: "Average the expected **variances** of the 30 days, multiply by 252, and take the root at the end." },
    { id: "3.11/fit", front: "How do you fit a GARCH model?", back: "Run through the days, compute the variance expected for each one, and maximise $-\\frac12\\sum(\\ln\\sigma_t^2 + r_t^2/\\sigma_t^2)$." },
    { id: "3.11/missing", front: "What does a plain GARCH model miss?", back: "It treats a fall and a rise alike, although a fall may raise volatility more. Shocks can have fat tails. And it learns of an event only after the first wild day, even if the date was known." },
  ],
  model: {
    title: "GARCH(1,1)",
    decision: "Tomorrow's loss limit, and the volatility to expect over a longer time.",
    equation: "r_t = \\sigma_t z_t, \\qquad \\sigma_{t+1}^2 = \\omega + \\alpha r_t^2 + \\beta\\sigma_t^2",
    assumptions: "Returns have an average close to zero from day to day (reasonable). The parameters stay the same for years (doubtful). The shocks are normal (false). A fall and a rise of the same size have the same effect (false for shares).",
    check: "20,000 simulated markets give the long-run variance, the fourth moment and the forecast of the formulas.",
    matters: "For tomorrow, the size of the last move and its weight. For a year, the long-run level.",
    trust: "The forecast for the next days, after both calm and wild times.",
    doubt: "The half-life, which ten years of data pin down only roughly, and any forecast across an event with a known date.",
  },
};
