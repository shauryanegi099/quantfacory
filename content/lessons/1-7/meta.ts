import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "squares-on-a-line", title: "Squares on a line", line: "Turn a line until the squares on its misses are as small as they can be. The total area is a bowl with one lowest point." },
    { slug: "bells-on-a-line", title: "Bells on a line", line: "Put a bell curve on the line at every point and multiply the heights. The product collapses long before a bell looks wrong." },
    { slug: "one-strange-bill", title: "One strange bill", line: "One wrong value drags the least squares line along. A line with another idea about misses lets it go." },
  ],
  terms: [
    { id: "residual", term: "Miss (residual)", meaning: "What the data says minus what the fitted model says, for one point." },
    { id: "least-squares", term: "Least squares", meaning: "Choosing the parameters that make the sum of the squared misses as small as possible. Also called ordinary least squares, OLS." },
    { id: "likelihood", term: "Likelihood", meaning: "The probability, or the density, that a model gives to the data that came, read as a function of the model's parameters." },
    { id: "log-likelihood", term: "Log-likelihood", meaning: "The logarithm of the likelihood. Products become sums, and the best parameters stay the same." },
    { id: "maximum-likelihood", term: "Maximum likelihood", meaning: "Choosing the parameters under which the data that came is most likely." },
    { id: "gradient-descent", term: "Gradient descent", meaning: "Finding a lowest point by many small steps, each against the direction in which the function rises fastest." },
    { id: "laplace-distribution", term: "Laplace distribution", meaning: "A distribution shaped like a tent with a sharp peak. Its tails are fatter than those of the normal distribution." },
    { id: "outlier", term: "Outlier", meaning: "A value far away from what the others suggest. It may be a mistake or the most important value of all." },
    { id: "market-impact", term: "Market impact", meaning: "The amount by which an order moves the price against the one who trades. Large orders move it more." },
  ],
  formulas: [
    { name: "Least squares line", tex: "\\hat b = \\frac{\\sum (x_i-\\bar x)(y_i-\\bar y)}{\\sum (x_i-\\bar x)^2}, \\qquad \\hat a = \\bar y - \\hat b\\,\\bar x", says: "The one line with the smallest sum of squared misses, if the x are not all equal." },
    { name: "Log-likelihood for normal misses", tex: "\\ell = -n\\log\\bigl(s\\sqrt{2\\pi}\\bigr) - \\frac{1}{2s^2}\\sum (y_i-a-bx_i)^2", says: "Independent misses with mean 0 and the same spread s. For every s the best line is the least squares line." },
    { name: "Best spread", tex: "\\hat s^2 = \\frac1n \\sum (y_i-\\hat a-\\hat b x_i)^2", says: "The most likely spread. It is a little too small on average, because the line was fitted to the same points. Dividing by n − 2 corrects the variance." },
    { name: "Error of the slope", tex: "\\operatorname{SE}(\\hat b) = \\frac{s}{\\sqrt{\\sum (x_i-\\bar x)^2}}", says: "Independent misses with spread s. A wide range of x makes the slope precise." },
    { name: "Points with different spreads", tex: "w_i = \\frac{1}{s_i^2}", says: "The most likely line for normal misses weighs each square with one over its variance." },
  ],
};
