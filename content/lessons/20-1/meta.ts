import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "greenhouse-worlds", title: "The same afternoon, sixty times", line: "A straight line misses in the same way every time. A curve through every point misses in a new way every time." },
    { slug: "one-more-column", title: "One more column", line: "Each added column lifts the result on old days and lowers it on new ones, even if it holds nothing but random numbers." },
    { slug: "years-until-it-pays", title: "Years until it pays", line: "Thirty teams fit the same true signals. For the first fifteen years, forecasting zero is better." },
  ],
  terms: [
    { id: "training-data", term: "Training data", meaning: "The rows from which a model learns its numbers. How well it fits them says little about new rows." },
    { id: "overfitting", term: "Overfitting", meaning: "Learning the luck of the training data along with the pattern. The fit looks better, and the forecasts get worse." },
    { id: "bias-variance", term: "Bias-variance trade-off", meaning: "A stiff model misses the truth in the same way each time. A flexible one follows the luck of each sample. Curing one fault often feeds the other." },
    { id: "new-data-r2", term: "R² on new data", meaning: "One minus the squared misses on rows the model has not seen, divided by those of a plain forecast such as zero. It is negative if the plain forecast was better." },
    { id: "break-even-record", term: "Break-even record", meaning: "The number of rows a fitted forecast needs before it is better, on average, than forecasting nothing." },
  ],
  formulas: [
    { name: "Two errors of a regression", tex: "\\begin{aligned} \\text{own rows:}&\\quad B + \\sigma^2\\bigl(1 - \\tfrac pn\\bigr) \\\\ \\text{new rows:}&\\quad B + \\sigma^2\\bigl(1 + \\tfrac pn\\bigr) \\end{aligned}", says: "Average squared miss of a least-squares fit with p columns on n rows. B is what the columns cannot follow. New results at the same inputs, unlinked errors with equal variance σ²." },
    { name: "R² on new rows", tex: "R^2_{\\text{new}} \\approx R^2 - (1-R^2)\\,\\frac pn", says: "What is left of a true share R² after p slopes have been learned from n rows. The columns contain the whole signal, and the comparison is with forecasting zero." },
    { name: "Break-even record", tex: "n^* = p\\,\\frac{1-R^2}{R^2}", says: "With fewer rows, forecasting zero is better on average. For 20 signals and an R² of 0.5% it is 3,980 days." },
    { name: "Does a column pay?", tex: "|\\beta_j| > \\operatorname{SE}(\\hat\\beta_j)", says: "Keeping a column lowers the average error on new rows only if its true slope is larger than its standard error. For columns that are unrelated to the others." },
  ],
};
