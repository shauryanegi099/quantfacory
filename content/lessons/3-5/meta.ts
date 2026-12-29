import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "smallest-total-of-squares", title: "Turn the line until the squares are smallest", line: "A line turns through five dots. The area of the squares shrinks, reaches one lowest point, and grows again." },
    { slug: "seesaw-of-lines", title: "A seesaw of lines", line: "The same house in many months. The lines swing around the middle, and more so when all days are alike." },
    { slug: "junk-columns", title: "Fifteen random columns explain your returns", line: "Columns of pure chance bend a line towards pure chance, and new days expose it." },
  ],
  terms: [
    { id: "r-squared", term: "R²", meaning: "The share of the variation in the data that a regression removes. It never falls when a column is added, so a high value alone proves little." },
    { id: "leverage", term: "Leverage", meaning: "How strongly a single point can pull the fitted line. It is large for points whose input lies far from the average input." },
    { id: "omitted-variable", term: "Omitted variable", meaning: "Something that matters for the result, moves together with an input, and is missing from the regression. The slope of that input then carries its effect too." },
    { id: "collinear", term: "Collinear", meaning: "Said of inputs that move almost together. The data then cannot tell their effects apart, and both slopes get large standard errors." },
    { id: "residual-degrees", term: "Degrees of freedom of a regression", meaning: "The number of data points minus the number of coefficients that were fitted to them. It is what remains to measure the noise with." },
  ],
  formulas: [
    { name: "Least-squares line", tex: "\\hat b = \\frac{\\sum (x_i-\\bar x)(y_i-\\bar y)}{\\sum (x_i-\\bar x)^2}, \\qquad \\hat a = \\bar y - \\hat b\\,\\bar x", says: "The line with the smallest total of squared vertical distances. It passes through the point of the averages." },
    { name: "Least squares with several columns", tex: "\\hat\\beta = (X^{\\mathsf T}X)^{-1}X^{\\mathsf T}y", says: "What is left over is at right angles to every column. It needs columns of which none is a combination of the others." },
    { name: "Standard error of a slope", tex: "\\mathrm{SE}(\\hat b) = \\frac{s}{\\sqrt{\\sum (x_i-\\bar x)^2}}, \\qquad s^2 = \\frac{\\sum r_i^2}{n-2}", says: "Here r are the residuals. Less noise, more data and more variety in the input make the slope sharper. It assumes unlinked errors with equal variance." },
    { name: "Omitted variable bias", tex: "\\mathbb E[\\hat b] = b + c\\,\\delta", says: "Leave out a variable with effect c that rises by δ per unit of x, and the slope is wrong by c·δ, however much data you have." },
  ],
};
