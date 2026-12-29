import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A series typically moves by 1 in one day and by 2 in sixteen days. What is its exponent H?",
      options: [
        { text: "0.125", why: "$16^{0.125} = 1.41$, not 2." },
        { text: "0.25", correct: true, why: "$16^{0.25} = 2$. A random walk would have moved by 4." },
        { text: "0.5", why: "For a random walk the move after 16 days would be $\\sqrt{16} = 4$." },
        { text: "2", why: "H lies between 0 and 1. The 2 is the ratio of the moves, not the exponent." },
      ],
    },
    {
      question: "You estimate H = 0.1 from daily volatilities with 20 returns each. What do you do next?",
      options: [
        { text: "Collect more days, so that the estimate gets more exact", why: "More days make the wrong number more exact. The errors of each day stay as large as they are." },
        { text: "Conclude that the volatility is rough", why: "Errors in each day's value give a small exponent for a random walk too." },
        { text: "Repeat it with many more returns per day", correct: true, why: "If the errors make the number, it climbs when they shrink. If it stays, the claim gets stronger." },
      ],
    },
    {
      question: "Why does an error of measuring make a path look rough?",
      options: [
        { text: "It adds the same amount to the squared move of a day and of a month", correct: true, why: "So the short moves grow most in proportion, and the line on doubling axes becomes flat." },
        { text: "It makes all moves larger by the same percentage", why: "Then the line would move up and keep its slope." },
        { text: "It adds up from day to day", why: "Then the errors would be a random walk themselves. Each value has its own error, and yesterday's is gone." },
      ],
    },
    {
      question: "For a rough volatility that is independent of the price, what does the smile look like near expiry?",
      options: [
        { text: "It has a slope that grows without limit", why: "This needs a correlation. The factor ρ stands in front of the whole formula." },
        { text: "It has the finite slope of an ordinary model", why: "Without correlation the ordinary model has no slope at the forward either." },
        { text: "It has no slope at the forward", correct: true, why: "Without correlation the smile is symmetric, whatever the exponent is." },
      ],
    },
    {
      question: "In a rough market with H = 0.1 the one-year slope is −0.10. Roughly, what is it for options with 8 trading days (252 days are a year)?",
      options: [
        { text: "−0.10", why: "That is the ordinary case with H = ½, where the power is zero." },
        { text: "−0.40", correct: true, why: "$(252/8)^{0.4} = 31.5^{0.4} = 4.0$." },
        { text: "−3.2", why: "This multiplies by 31.5. But the power is 0.4 and not 1." },
      ],
    },
    {
      question: "Which statement about a path with H = 0.2 is true?",
      options: [
        { text: "It moves less than a random walk over every time", why: "Compared at one day they can be equal, and for times below a day the rough path then moves *more*." },
        { text: "Its last value contains all that is needed to forecast it", why: "That holds for H = ½. Here the way in which it got there matters." },
        { text: "A move up is more often followed by a move down than by another move up", correct: true, why: "Neighbouring moves have the correlation $2^{-0.6} - 1 = -0.34$." },
      ],
    },
  ],
  cards: [
    { id: "14.11/h", front: "What does the exponent H of a path say?", back: "The typical move over a time $h$ grows like $h^H$. A random walk has ½; below ½ the path is rough." },
    { id: "14.11/corr", front: "What is the correlation of two neighbouring moves of a fractional Brownian motion?", back: "$2^{2H-1} - 1$, whatever the length of the moves. For $H = 0.1$ it is −0.43." },
    { id: "14.11/noise", front: "Why can a random walk look rough?", back: "Errors of measuring add $2\\eta^2$ to the mean squared move of every span. That flattens the line for short spans, and the fitted H is too small." },
    { id: "14.11/test", front: "How do you test whether a small H comes from the measuring?", back: "Measure each value from more returns. If H climbs towards ½, it was the error. If it stays, the claim that the path is rough gets stronger." },
    { id: "14.11/error", front: "How large is the error of a log volatility measured from m returns?", back: "About $1/\\sqrt{2m}$ for independent normal returns with one volatility: 20% for 12 returns, 8% for 78." },
    { id: "14.11/slope", front: "How does the slope of the smile grow near expiry under rough volatility, and under which condition?", back: "Like $\\tau^{H-1/2}$, if the volatility is correlated with the price. Without correlation the slope is zero." },
    { id: "14.11/debate", front: "What is open in the debate about rough volatility?", back: "Measured volatility looks rough. How much of that comes from the error of measuring, and how much from the volatility itself, is not settled." },
  ],
  model: {
    title: "Rough volatility",
    decision: "Whether forecasts and short options need a volatility with H below ½.",
    equation: "\\begin{aligned} dS_t &= \\sigma_tS_t\\,dB_t \\\\ \\log\\sigma_t &= \\log\\sigma_0 + \\nu W^H_t \\end{aligned}",
    assumptions: "One exponent for all times, normal moves of the log volatility, and measuring errors that are independent and of known size.",
    check: "The slope finds the H that was put in, and the estimate is repeated with more and with fewer returns per day.",
    matters: "The number of returns behind each measured value, compared with the true daily move.",
    trust: "The law for the slope of the smile, and the exponent of a path that is seen without errors.",
    doubt: "Any H from measured volatility that changes with the ruler, and long times, over which volatility returns to a level.",
  },
};
