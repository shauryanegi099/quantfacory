import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A curve with 12 numbers goes through all 12 readings of a thermometer. What does its miss of zero tell you about tomorrow?",
      options: [
        { text: "The curve is right, so tomorrow's miss is only the error of the thermometer", why: "That holds for a curve that knows the truth. This one has copied today's errors as well." },
        { text: "Nothing, since any 12 readings can be met with 12 numbers", correct: true, why: "The fit would be perfect for pure noise too. On new readings it misses by $\\sqrt2$ times the error of the thermometer." },
        { text: "Tomorrow's miss will be close to zero too", why: "Tomorrow's errors are new. No curve can know them." },
      ],
    },
    {
      question: "You add a useless column to a least-squares fit. What happens on average?",
      options: [
        { text: "Nothing, its slope comes out as zero", why: "Its slope comes out near zero, but not at zero. The difference is luck, and it enters every forecast." },
        { text: "The fit gets worse on both old and new rows", why: "On the old rows a further column can only lower the sum of squares." },
        { text: "The fit improves on its own rows and gets worse on new ones", correct: true, why: "By $\\sigma^2/n$ in each direction. The two lines of the theorem move apart." },
      ],
    },
    {
      question: "Fifty true signals share an $R^2$ of 1%. About how many days do you need until least squares beats the forecast zero?",
      options: [
        { text: "About 5,000", correct: true, why: "$n^* = 50 \\times 0.99/0.01 = 4{,}950$ days, or nearly 20 years." },
        { text: "About 500, ten for each signal", why: "Ten rows for each number may do when the signal is strong. Here it explains 1%." },
        { text: "Any number above 50, because the signals are true", why: "With 51 days the slopes are almost pure luck. True signals help only if their slopes are measured well enough." },
      ],
    },
    {
      question: "$R^2$ on new data is −0.3%, measured against the forecast zero. What does it mean?",
      options: [
        { text: "There is a mistake in the code, a square cannot be negative", why: "This $R^2$ is one minus a ratio of squared misses. The ratio may be larger than 1." },
        { text: "The forecasts have a negative correlation with the returns", why: "Perhaps, but not necessarily. Forecasts with the right sign that are far too large also lose." },
        { text: "The signals are useless", why: "They may be true. The fitted slopes can be too noisy to use them." },
        { text: "Forecasting zero would have had smaller squared misses", correct: true, why: "That is what the comparison says, no more and no less." },
      ],
    },
    {
      question: "The true slope of a signal is half as large as its standard error on your data. You may keep its column or drop it. For new days you should",
      options: [
        { text: "keep it, because the signal is real", why: "It brings $\\beta^2$ and costs $\\operatorname{SE}^2$, which is four times as much." },
        { text: "drop it", correct: true, why: "The noise in its slope does more damage than the signal does good. With four times as many days it would break even." },
        { text: "keep it, if its estimate is significant", why: "The estimate is then significant by luck, and far too large. The question gave you the true slope." },
      ],
    },
    {
      question: "The true slope of a signal changes slowly over the years. Which window is best for one slope?",
      options: [
        { text: "All years, since more rows mean less noise", why: "Less noise, but around an average of old slopes. At some length the bias costs more than the noise saved." },
        { text: "Only the last month, since it is closest to today", why: "A month has about 21 rows. The slope would be nearly pure luck." },
        { text: "Something in between, long enough for the noise and short enough for the change", correct: true, why: "In the example of the lesson it is 3.5 years. The best length depends on the speed of the change and on the size of the noise." },
      ],
    },
  ],
  cards: [
    { id: "20.1/two", front: "What are the two ways in which a trained model can be wrong on new data, beside the noise?", back: "Bias: it is too stiff and misses the truth in the same way each time. Variance: it is flexible and has followed the luck of its training data." },
    { id: "20.1/price", front: "What does one more column cost in least squares, on new results?", back: "$\\sigma^2/n$ in the average squared miss, whether the column is useful or not. (Fixed inputs, uncorrelated errors with equal variance.)" },
    { id: "20.1/gap", front: "By how much does a fit with $p$ columns look better on its own rows than on new results?", back: "By $2\\sigma^2p/n$ in the average squared miss, in expectation." },
    { id: "20.1/new", front: "How is $R^2$ on new data defined, and can it be negative?", back: "One minus the squared misses of the forecasts divided by those of a plain rival, such as zero. It is negative if the rival was better." },
    { id: "20.1/break", front: "How many rows does a regression with $p$ true signals need before it beats the forecast zero?", back: "More than $n^* = p(1-R^2)/R^2$. For 20 signals with 0.5% it is 3,980 days, or 15.8 years." },
    { id: "20.1/pays", front: "When does a true signal deserve a slope of its own?", back: "If its true slope is larger than the standard error of its estimate (for a column unrelated to the others). Else leave it out or shrink it." },
    { id: "20.1/window", front: "Why can a longer window make a forecast worse?", back: "If the true slopes change, old rows pull the estimate towards the past. The noise falls and the bias grows." },
  ],
  model: {
    title: "A regression with many weak signals",
    decision: "How many signals get a slope of their own.",
    equation: "R^2_{\\text{new}} \\approx R^2 - (1-R^2)\\,\\frac pn",
    assumptions: "The columns contain the whole signal (reasonable). Errors are uncorrelated with equal variance (doubtful). Slopes stay the same (doubtful). The columns were chosen before anybody saw the data (false).",
    check: "40,000 simulated days in the greenhouse and 4,000 simulated years of returns agree with the formulas within their errors.",
    matters: "The number of slopes and the true R². Only the first one is yours to choose.",
    trust: "The price of a slope, because p and n can be counted.",
    doubt: "Any R² from the days of the fit, and a comparison of two methods on one stretch of new days.",
  },
};
