import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The likelihood of a lake with 500 fish is 0.128. What does this number mean?",
      options: [
        { text: "The lake holds 500 fish with a probability of 12.8%", why: "That is a statement about lakes. It needs to know how likely each lake was before the catch, which is the subject of lesson 3.4." },
        { text: "If the lake holds 500 fish, a catch with exactly 12 tags has a probability of 12.8%", correct: true, why: "The likelihood is always a probability, or a density, of the *data*, for a given parameter." },
        { text: "The estimate of 500 is wrong by about 12.8%", why: "The error comes from the width of the peak, not from its height." },
      ],
    },
    {
      question: "A log-likelihood has a sharp peak in one direction and is nearly flat in another. What follows?",
      options: [
        { text: "The search has failed and needs a better start", why: "A flat direction is a fact about the data. No search can remove it." },
        { text: "The model is wrong", why: "Not by itself. A right model can have parameters that the data hardly tell apart." },
        { text: "Some mixture of the parameters is known well, and another one hardly at all", correct: true, why: "The bend measures the information. For fat tails, the middle of the curve is known well, and the pair of tail and scale is not." },
      ],
    },
    {
      question: "You want to halve the standard error of a maximum likelihood estimate. What do you need, if the model is right?",
      options: [
        { text: "Four times as many independent observations", correct: true, why: "The bends add up, so the information grows with $n$ and the error shrinks with $1/\\sqrt n$." },
        { text: "Twice as many independent observations", why: "That divides the error by $\\sqrt 2 = 1.41$ only." },
        { text: "A search with a stricter stopping rule", why: "The error comes from the sample. A better search finds the same peak with more digits." },
      ],
    },
    {
      question: "A coin shows 7 heads in 10 throws. The log-likelihood at 0.7 is 0.82 higher than at 0.5. Does the coin look unfair?",
      options: [
        { text: "Yes, because 0.7 fits better", why: "The best value always fits at least as well as any other. The question is by how much." },
        { text: "Yes, because 0.82 is a high probability", why: "0.82 is a difference of logarithms and not a probability." },
        { text: "No, the difference is far below 1.92", correct: true, why: "A fair coin lies inside the likelihood range. Ten throws cannot rule it out." },
      ],
    },
    {
      question: "You fit a normal distribution to returns with fat tails and compute the error of the volatility from the bend at the peak. What happens?",
      options: [
        { text: "Nothing, because maximum likelihood is always right in large samples", why: "The estimate settles down, but the formula for its error assumes that the model is right." },
        { text: "The computed error is too small", correct: true, why: "For a kurtosis $\\kappa$ the true error is larger by $\\sqrt{(\\kappa-1)/2}$. For a Student t with 5 degrees of freedom that is a factor of 2." },
        { text: "The search does not find a peak", why: "It finds one at the standard deviation of the data. That is what makes the mistake hard to see." },
      ],
    },
    {
      question: "The best estimate lies exactly at the edge of what is allowed, for example a failure rate of 0. What do you report?",
      options: [
        { text: "Zero, with an error of zero, as the formula $\\sqrt{\\hat p(1-\\hat p)/n}$ says", why: "The formula uses the bend at an inner peak. At the edge there is a slope and no peak, so the formula does not apply." },
        { text: "Nothing, because there is no estimate", why: "The estimate is 0, and the data say a lot about how large the rate can be." },
        { text: "The highest value that still fits, with the rule used to find it", correct: true, why: "200 clean loans rule out 3% and do not rule out 0.5%. The end of the range is the useful number." },
      ],
    },
  ],
  cards: [
    { id: "3.2/likelihood", front: "What is a likelihood, and what is it not?", back: "The probability (or density) of the data you have, read as a function of the parameter. It is not the probability of the parameter." },
    { id: "3.2/method", front: "Maximum likelihood in one sentence, and why the logarithm?", back: "Take the parameter that makes the data you have most likely. The logarithm turns the product into a sum, has its peak at the same place, and does not run below the smallest computer number." },
    { id: "3.2/error", front: "How do you read the standard error from the log-likelihood?", back: "From its bend at the peak: $1/\\sqrt{-\\ell''(\\hat\\theta)}$. A sharp peak means a small error. It needs a large sample, a right model and a peak away from the edge." },
    { id: "3.2/drop", front: "Where does the 1.92 of the likelihood range come from?", back: "Twice the drop from the peak to the truth behaves like the square of a standard normal number. $1.96^2/2 = 1.92$, for one parameter and about 95%. It needs a large sample, a right model and a truth away from the edge." },
    { id: "3.2/rate", front: "40 orders in 10 minutes. The rate and its error?", back: "4 a minute, with a standard error of $4/\\sqrt{40} = 0.63$. The number of events sets the precision, not the time." },
    { id: "3.2/ridge", front: "Why is the tail of returns so hard to estimate?", back: "Fatter tails with a smaller scale give almost the same ordinary days. The likelihood has a long ridge, and only rare days could tell the pairs apart." },
    { id: "3.2/wrong", front: "What does maximum likelihood do when the model is wrong?", back: "It still gives an answer: the closest member of the family. The error from the bend is then wrong, often too small. Check the fit by other means." },
  ],
  model: {
    title: "Student t for daily returns, fitted by maximum likelihood",
    decision: "How large a position may be, so that a loss that comes once in 1,000 days stays below a limit.",
    equation: "\\ell(\\mu, s, \\nu) = \\sum_{i=1}^{n} \\log f_\\nu\\!\\Bigl(\\frac{r_i - \\mu}{s}\\Bigr) - n \\log s",
    assumptions: "The days are independent (false for their size). One scale and one tail hold for the whole period (false over years). The shape is a Student t (doubtful, and it can be checked with a QQ plot).",
    check: "Waiting times have a formula for the best rate and its error, and the search agrees with both. In 20,000 fresh records the ranges hold the truth in about 95% of cases.",
    matters: "The number of days, for the tail. With one year, every ν from 2.6 to 7.8 fits, and the rare loss differs by a factor of about 2 from end to end.",
    trust: "The estimate together with its range, from years with similar volatility.",
    doubt: "A single best ν, a range from data with changing volatility, and any estimate that sits at an edge.",
  },
};
