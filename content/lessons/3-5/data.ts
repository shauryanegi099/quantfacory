import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The fitted line for the house has a slope of −4 kWh per degree. What does it tell you?",
      options: [
        { text: "On the next day that is 3 degrees warmer, the house will use exactly 12 kWh less", why: "Single days scatter around the line by about 3.5 kWh. The slope speaks about averages." },
        { text: "Among days like these, those that are 3 degrees warmer use 12 kWh less on average", correct: true, why: "It compares averages, within the range of temperatures that were observed, and its standard error of 0.37 belongs to the statement." },
        { text: "Gas use falls by 4% for each degree", why: "The slope has units, here kWh per degree. It is not a percentage." },
      ],
    },
    {
      question: "You add a column to a regression, and $R^2$ rises from 40% to 43%. What have you learned?",
      options: [
        { text: "The column belongs in the model", why: "A column of random numbers also raises $R^2$. Each one adds $1/(n-1)$ on average." },
        { text: "The forecasts for new days will be better", why: "They may well be worse. A useless column bends the line towards the noise of the old days." },
        { text: "Next to nothing, because $R^2$ never falls when a column is added", correct: true, why: "The old line is still available with a coefficient of zero, so the best line can only get closer. Test the column on new data, or look at its standard error." },
      ],
    },
    {
      question: "Which condition makes the average of the fitted slopes equal to the true slope?",
      options: [
        { text: "The errors average zero at every value of the input", correct: true, why: "This is the condition that something left out would break. Neither the bell curve nor equal variances are needed for it." },
        { text: "The errors are normally distributed", why: "That is only needed for exact ranges in small samples. Lopsided errors did no harm in the Python cell." },
        { text: "The input is normally distributed", why: "Nothing is assumed about how the input is spread, except that it varies." },
      ],
    },
    {
      question: "A shop advertises more in December, when it sells more anyway. It regresses sales on advertising alone. What happens to the slope?",
      options: [
        { text: "It is right on average, but its standard error is too large", why: "The December effect does not average out. It is the same in every sample." },
        { text: "It is too large, and more years of data do not help", correct: true, why: "The slope also carries the effect of December. The error is the effect of the missing variable times its slope on advertising. It does not shrink with $n$." },
        { text: "It is too small, because December is left out", why: "The sign goes the other way. Both links are positive, so the bias is positive." },
      ],
    },
    {
      question: "In a second house the temperatures are spread only half as widely. How many days do you need for the same standard error of the slope?",
      options: [
        { text: "The same number", why: "The error is the noise divided by $\\sqrt n$ times the spread of the input. The spread matters." },
        { text: "Twice as many", why: "The number of days enters under a square root, and the spread does not." },
        { text: "Four times as many", correct: true, why: "Half the spread doubles the error. To halve it again you need $2^2 = 4$ times the days." },
      ],
    },
    {
      question: "Two inputs move almost together. The regression has a high $R^2$, but neither slope is significant. What is the right reading?",
      options: [
        { text: "Together they matter, and these data cannot say which one", correct: true, why: "One can rise and the other fall with hardly any change in the fit. So each slope is uncertain, while their joint effect is not." },
        { text: "Neither input matters, so drop both", why: "Then $R^2$ would collapse. A test of each slope alone cannot see what they do together." },
        { text: "The software has made a mistake", why: "This is what least squares should report. The uncertainty is real." },
      ],
    },
  ],
  cards: [
    { id: "3.5/rule", front: "What does least squares make as small as possible?", back: "The sum of the squared **vertical** distances between the data and the line." },
    { id: "3.5/slope", front: "Give the slope of the least-squares line of $y$ on $x$.", back: "$\\hat b = \\dfrac{\\sum(x_i-\\bar x)(y_i-\\bar y)}{\\sum(x_i-\\bar x)^2}$. The line passes through $(\\bar x, \\bar y)$." },
    { id: "3.5/matrix", front: "Which picture explains $X^{\\mathsf T}(y - X\\hat\\beta) = 0$?", back: "What is left over is at right angles to every column. If it leaned on one, more of that column would improve the fit." },
    { id: "3.5/error", front: "Which three things make the standard error of a slope small?", back: "Little noise, many points, and a **widely spread** input." },
    { id: "3.5/gauss", front: "What does the Gauss-Markov theorem promise, and when?", back: "Smallest variance among linear unbiased estimators, if the errors have mean zero, equal variances and no correlation. Normal errors are not needed." },
    { id: "3.5/omitted", front: "You leave out a variable with effect $c$ that rises by $\\delta$ per unit of $x$. How wrong is the slope?", back: "By $c\\,\\delta$ on average, however much data you have." },
    { id: "3.5/junk", front: "Thirty days, 15 columns of random numbers. How large is $R^2$ on average?", back: "$15/29 = 52\\%$. And on new days the squared error is about twice that of a plain average." },
  ],
  model: {
    title: "A line through data, with an honest error",
    decision: "Whether a new boiler saved gas, when the weather changed at the same time.",
    equation: "y_i = a + b\\,x_i + e_i,\\qquad \\hat b = \\frac{\\sum (x_i-\\bar x)(y_i-\\bar y)}{\\sum (x_i-\\bar x)^2},\\qquad \\mathrm{SE}=\\frac{s}{\\sqrt{\\sum (x_i-\\bar x)^2}}",
    assumptions: "A straight line in the range of the data (reasonable for days below 15 °C). Errors of equal size that are not linked from day to day (doubtful). Nothing that matters is left out (false: wind, sun, people at home).",
    check: "In 20,000 simulated weeks the slope is right on average, its spread equals the formula, and the ranges hold the truth 95% of the time.",
    matters: "What is left out. A missing variable that moves with the input makes the slope wrong for ever, and the standard error does not show it.",
    trust: "Comparisons inside the range of the data, after a look at what is left over.",
    doubt: "A high R² with many columns, forecasts outside the data, and standard errors when neighbouring days are linked.",
  },
};
