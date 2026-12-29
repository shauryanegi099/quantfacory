import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "$X$ is normal and $Y$ is normal. What follows for $X + Y$?",
      options: [
        { text: "It is normal", why: "Only if the two are **jointly** normal. With the cross in the animation, the sum is exactly 0 half of the time." },
        { text: "Nothing about its shape", correct: true, why: "The two bells say nothing about how they are linked. The link decides the shape of the sum." },
        { text: "It is normal if the correlation is 0", why: "The cross has a correlation of 0, and its sum is not normal. Independence would be enough." },
      ],
    },
    {
      question: "Two quantities have a correlation of 0.9. You see the first at $+1$ and the second at $-1$ standard deviations. How strange is the pair?",
      options: [
        { text: "Ordinary, both are within one standard deviation", why: "Each is ordinary alone. Together they break a very tight link: $r^2 = 3.8/0.19 = 20$." },
        { text: "Very strange: about 1 in 22,000", correct: true, why: "$r^2 = \\frac{1 + 1.8 + 1}{0.19} = 20$ and $e^{-10}$ is 1 in 22,026." },
        { text: "Impossible with a correlation of 0.9", why: "Only a correlation of 1 would make it impossible. But it is a good reason to look for an error." },
      ],
    },
    {
      question: "A fund beat the average by 2 standard deviations last year. The correlation of one year's result with the next is 0.2. What do you expect next year, for a joint normal?",
      options: [
        { text: "0.4 standard deviations above average", correct: true, why: "$\\rho \\times 2 = 0.4$. Most of a very good result does not come back." },
        { text: "2 standard deviations above average again", why: "That would need a correlation of 1." },
        { text: "Below average, to make up for the good year", why: "Regression to the mean goes *towards* the average and not past it. With a positive correlation you still expect a little more than average." },
      ],
    },
    {
      question: "Knowing one quantity narrows the spread of the other to $\\sqrt{1-\\rho^2}$ of what it was. Which correlation cuts the spread in half?",
      options: [
        { text: "0.5", why: "It leaves $\\sqrt{0.75} = 0.87$, so only 13% of the spread is gone." },
        { text: "0.75", why: "It leaves $\\sqrt{1-0.5625} = 0.66$." },
        { text: "0.87", correct: true, why: "$\\sqrt{1-0.75} = 0.5$ needs $\\rho^2 = 0.75$. Correlations have to be high before they help much." },
      ],
    },
    {
      question: "You want 10,000 draws of three jointly normal returns with covariance matrix $\\Sigma$. What do you do?",
      options: [
        { text: "Draw each return alone, with its own volatility", why: "That gives the right three bells and correlations of 0. The links are lost." },
        { text: "Draw independent normals $Z$ and multiply by the Cholesky factor of $\\Sigma$", correct: true, why: "$LZ$ has covariance matrix $LL^\\top = \\Sigma$, and every weighted sum of it is a sum of independent normals." },
        { text: "Draw independent normals $Z$ and multiply by $\\Sigma$", why: "The covariance matrix would then be $\\Sigma\\Sigma^\\top$. You need the square root of the table." },
      ],
    },
    {
      question: "Your model says that a pair of moves comes once in a billion days, and it happened this morning. What is the most sensible first step?",
      options: [
        { text: "Trade on it, such a chance will not come back", why: "If the number is an error, you trade on a price that does not exist." },
        { text: "Check the data, then the model", correct: true, why: "A bad quote or a wrong assumption is far more likely than one in a billion. Most alarms are one of the two." },
        { text: "Ignore it, each move alone was ordinary", why: "The pair is exactly where a fault shows that no single number reveals." },
      ],
    },
  ],
  cards: [
    { id: "2.9/definition", front: "When are $X_1, \\dots, X_n$ jointly normal?", back: "When every weighted sum $w_1X_1 + \\cdots + w_nX_n$ is normal. That each $X_i$ is normal is not enough." },
    { id: "2.9/build", front: "How do you build a multivariate normal with mean $\\mu$ and covariance matrix $\\Sigma$?", back: "$X = \\mu + LZ$, with $Z$ independent standard normals and $LL^\\top = \\Sigma$ (Cholesky)." },
    { id: "2.9/guess", front: "$X$ and $Y$ are jointly normal, and $X$ is 2 sd above its mean. What do you know about $Y$?", back: "It is normal, on average $2\\rho$ sd above its mean, with a spread of $\\sqrt{1-\\rho^2}$ sd." },
    { id: "2.9/independent", front: "When does zero correlation mean independence?", back: "When the quantities are **jointly** normal. Two separate bells are not enough: $Y = \\pm X$ with a coin toss is a counterexample." },
    { id: "2.9/ellipse", front: "For a normal pair, how likely is a point further out than distance $r$?", back: "$e^{-r^2/2}$, with $r^2 = \\frac{z_1^2 - 2\\rho z_1z_2 + z_2^2}{1-\\rho^2}$." },
    { id: "2.9/hedge", front: "How much of a hedge with volatility $\\sigma_H$ do you sell against an asset with volatility $\\sigma_A$ and correlation $\\rho$?", back: "$\\rho\\,\\sigma_A/\\sigma_H$ for every unit. The risk left is $\\sigma_A\\sqrt{1-\\rho^2}$." },
  ],
  model: {
    title: "Checking a quote against its neighbours",
    decision: "Whether to use a price, or stop and ask if it is wrong.",
    equation: "\\text{score} = \\frac{y - b^\\top x}{\\sqrt{\\sigma_Y^2 - c^\\top b}}, \\qquad \\Sigma_K\\, b = c",
    assumptions: "Moves are jointly normal (false in the tails). Volatilities and correlations are known (doubtful). They are the same every day (doubtful). Average daily moves are close to 0 (reasonable).",
    check: "Among two million simulated days, those with the same moves of A and B have the predicted average and spread of C, within three standard errors.",
    matters: "The moves of the neighbours and the correlation. The volatility of C matters less.",
    trust: "It to rank quotes from ordinary to strange.",
    doubt: "Its probabilities far out. Real moves break the pattern more often than a normal says.",
  },
};
