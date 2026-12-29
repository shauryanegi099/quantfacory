import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A share has a beta of 1.2, and $R^2$ is 39%. What do you know?",
      options: [
        { text: "39% of its days are explained by the market", why: "$R^2$ is a share of the variance, not of the days." },
        { text: "It follows the market weakly, so its beta must be below 1", why: "Beta says how far the share moves *with* the market. $R^2$ says how much else is going on. A high beta and a low $R^2$ go together well." },
        { text: "It moves 1.2% on average per 1% of the market, and most of its variance is its own", correct: true, why: "The two numbers answer different questions. Selling the market against it removes the 39% and leaves the other 61%." },
      ],
    },
    {
      question: "A fund's alpha is 8% a year with the market alone, and −1% with a second factor in the model. What happened?",
      options: [
        { text: "The 8% was mostly the average return of the second factor, which the fund held", correct: true, why: "This is the omitted variable of lesson 3.5. What the missing factor earned was booked as skill." },
        { text: "The second regression has a mistake, because alpha should not change", why: "Alpha is what is left after the factors in the model. Change the model and it changes." },
        { text: "The manager lost their skill", why: "Both regressions use the same days. Nothing about the manager changed, only the comparison." },
      ],
    },
    {
      question: "The errors of a regression are larger on wild days, but not linked over time. What do you do about the standard error?",
      options: [
        { text: "Nothing, the slope is still right on average", why: "The slope is, but its ordinary error is wrong. In the Python table the ranges held the truth in 82% of cases." },
        { text: "Use White's error, in which each day keeps its own squared residual", correct: true, why: "It needs no model of when the days are wild. In the table it brings the ranges back to about 94%." },
        { text: "Leave out the wild days", why: "Those days hold most of the information about the slope, because the input moves most on them." },
      ],
    },
    {
      question: "Each day keeps 80% of the day before. Your 250 days give an average and an ordinary 95% range. How do you make the range hold the truth more often?",
      options: [
        { text: "Collect 1,000 days and use the same formula", why: "The bars and the misses shrink together. The ranges still hold the truth only about half of the time." },
        { text: "Use White's error", why: "It repairs uneven variance. For linked days it gives almost the same number as the ordinary formula." },
        { text: "Count pairs of neighbouring days in the variance, with falling weights", correct: true, why: "The missing part of the variance sits in those pairs. That is what the Newey-West error adds." },
      ],
    },
    {
      question: "In the Newey-West formula you raise $L$ from 20 to 200, with 250 days of data. What happens to the error bar?",
      options: [
        { text: "It gets better, since more links are counted", why: "The far pairs hold no links any more, only noise, and the deviations from the average pull the sum towards zero." },
        { text: "It gets too short again", correct: true, why: "In the animation the share of ranges that hold the truth falls from 88% to below 70%. Too many neighbours are as harmful as too few." },
        { text: "Nothing, because the weights of far pairs are zero", why: "The weights are $1-\\ell/(L+1)$, so with $L = 200$ a pair 100 days apart still counts with half its weight." },
      ],
    },
    {
      question: "The errors are strongly linked over time. For which slope is the ordinary standard error most wrong?",
      options: [
        { text: "For an input that is 0 before a date and 1 after it", correct: true, why: "What counts is the link of input times error. An input that stays the same for months keeps the links of the errors in full." },
        { text: "For the daily market return as the input", why: "The market return jumps up and down from day to day. Multiplied with it, the links in the errors cancel out, and the ordinary error is fine." },
        { text: "For both in the same way, since the errors are the same", why: "The error of a slope depends on input times error, not on the error alone." },
      ],
    },
  ],
  cards: [
    { id: "3.6/beta", front: "What is beta, as a formula and in words?", back: "$\\operatorname{Cov}(r, r_m)/\\operatorname{Var}(r_m)$: how far the asset moves on average for 1% of the market." },
    { id: "3.6/alpha", front: "Why can alpha vanish when you add a factor?", back: "Alpha is the average that the model does **not** explain. If the fund holds a factor that is missing, the factor's return is counted as alpha." },
    { id: "3.6/own", front: "What happens to own risk and to market risk when you add more and more shares?", back: "Own risk falls like $1/n$ in variance. Market risk stays." },
    { id: "3.6/white", front: "What does White's standard error repair, and what not?", back: "It repairs **uneven** variance. It does not help when days are **linked**." },
    { id: "3.6/square", front: "The variance of an average is a sum over what? And what does the ordinary formula take?", back: "Over **all pairs** of days. The ordinary formula takes only the diagonal, each day with itself." },
    { id: "3.6/newey", front: "What does Newey-West add, and with which weights?", back: "The products of days up to $L$ apart, twice, with weights $1-\\ell/(L+1)$ that fall with the distance." },
    { id: "3.6/lags", front: "What goes wrong with too few, and with too many neighbours $L$?", back: "Too few: links are missed. Too many: noise comes in and the sum shrinks towards zero. With positive links, both make the error bar **too short**." },
  ],
  model: {
    title: "A factor regression with robust errors",
    decision: "Whether a fund has skill, or holds something you could buy for less.",
    equation: "r_t = \\alpha + \\beta_1 f_{1,t} + \\beta_2 f_{2,t} + e_t,\\qquad \\widehat{\\operatorname{Var}}(\\hat b)=\\sum_t w_t^2\\,\\hat e_t^2",
    assumptions: "Slopes that stay the same over the years (doubtful). All factors that matter are in the model (doubtful). Errors that are not linked from day to day (reasonable for daily returns, false for prices, volatilities and other levels).",
    check: "In 4,000 repeated studies with uneven errors, White's ranges hold the truth 95% of the time and the ordinary ones 82%.",
    matters: "Which factors are in the model. A missing one turns its average return into alpha.",
    trust: "Beta over a period in which the business did not change, with White errors.",
    doubt: "Alpha with a t of 2 after many models were tried, and any ordinary or White error when the errors are linked over time.",
  },
};
