import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Costs grow with the square of the trade. A gap of 100 can be closed today, or in two steps of 50 today and tomorrow. What do the two steps cost, compared with the one?",
      options: [
        { text: "The same, because the same amount is traded", why: "That is true for costs in proportion to the trade. With a square, size is punished." },
        { text: "Half, but the gap stays open longer", correct: true, why: "$2 \\times 50^2$ is half of $100^2$. The price of waiting is one more day with a gap of 50." },
        { text: "Half, so many tiny steps are best", why: "Tiny steps make the trades nearly free, but then the gap stays open for a long time, and that is paid for every day." },
      ],
    },
    {
      question: "The cost number is 6. For one single day the best part of the gap is 1/7. Why does the rule trade 1/3?",
      options: [
        { text: "Because a trade today also saves trades on later days", correct: true, why: "The one-day view books the whole cost against one day of benefit. The step stays useful as long as the target is still there." },
        { text: "Because the target will probably move further in the same direction", why: "No. The rule trades 1/3 even for a target that wanders without direction." },
        { text: "Because 1/7 was computed without risk", why: "The distance from the target, which stands for risk and lost gain, is in both answers." },
      ],
    },
    {
      question: "Two signals ask for the same holding today. One keeps 98% of its strength a day, the other 70%. You trade one eighth of the gap a day. What do you aim at?",
      options: [
        { text: "The same for both, because today they say the same", why: "Today counts for only one eighth of the aim. The other seven eighths look at later days." },
        { text: "More for the fast one, to use it before it is gone", why: "You cannot use it before it is gone. You trade one eighth of the gap a day, and after two days half of the signal is lost." },
        { text: "Much more for the slow one", correct: true, why: "The factors are 0.88 and 0.32. The aim is the average of the targets to come." },
      ],
    },
    {
      question: "A signal has an IC of 0.03. A colleague adds it to a model and its weight comes out as zero. What does that say?",
      options: [
        { text: "The code is wrong, a positive IC needs a positive weight", why: "The weight looks at what a signal adds to the others and not at what it can do alone." },
        { text: "The signal may be an echo of another one that is already in the model", correct: true, why: "With ICs of 0.03 and 0.04 and a correlation of 0.75, the weight of the first is exactly zero." },
        { text: "The IC of 0.03 was luck", why: "It may be, but a zero weight does not show it. A real IC can lead to a zero weight too." },
      ],
    },
    {
      question: "You guess the cost number as 200, and the truth is 56. How much of the possible saving do you lose, roughly?",
      options: [
        { text: "Less than a tenth", correct: true, why: "In the test of the lesson, a factor of four costs about 8% of the saving. The valley around the best part is flat." },
        { text: "About three quarters, because the number is almost four times too high", why: "The part $a$ changes with about the root of $k$, and near its lowest point the bill changes little with $a$." },
        { text: "All of it", why: "Then the rule would be as bad as holding nothing. It is still close to the best." },
      ],
    },
    {
      question: "A rule has a ratio of 2.25 after costs in four years. Its holdings, shifted to other days, have −0.35 on average. Why is the average of the shifted copies below zero?",
      options: [
        { text: "The forecasts are wrong on other days, so they lose on purpose", why: "On other days the holdings have nothing to do with the returns. Their gains average about zero." },
        { text: "The copies still pay for their trades", correct: true, why: "Without skill the average gain is zero, and the costs remain. This is the empty market of lesson 19.2." },
        { text: "It is bad luck in these four years", why: "Luck would go either way. The costs push every copy down." },
      ],
    },
  ],
  cards: [
    { id: "19.10/part", front: "Quadratic costs, risk and hardly any discounting. Which part $a$ of the gap do you trade each day?", back: "The solution of $k\\,a^2 + a = 1$ with $k = \\lambda/\\gamma$, the cost of trading over the price of risk. For $k = 6$ it is one third." },
    { id: "19.10/aim", front: "What is the aim portfolio?", back: "The average of today's target and the targets expected later, with the weights $a(1-a)^j$ for $j$ days ahead. You trade towards it and not towards today's target." },
    { id: "19.10/decay", front: "On average the share $\\varphi$ of a signal is left after a day. How much of its target do you aim at?", back: "The factor $\\frac{a}{1-(1-a)\\varphi}$. It is 1 for a signal that never fades, and only $a$ for one that is gone after a day." },
    { id: "19.10/mix", front: "Signals with correlations $C$ and ICs $\\rho$. What are the best weights, and what is the IC of the mix?", back: "Weights in proportion to $C^{-1}\\rho$, and the IC is $\\sqrt{\\rho^\\top C^{-1}\\rho}$. An echo of another signal can get the weight zero." },
    { id: "19.10/one-day", front: "Why is it wrong to compare the cost of a trade with the forecast for tomorrow?", back: "The cost is paid once. The forecast goes on working on later days, as long as it lasts." },
    { id: "19.10/size", front: "A fund becomes ten times larger. What happens to its trading?", back: "$k$ grows by ten, so it trades about three times more slowly, and fast signals almost vanish from its aim." },
  ],
  model: {
    title: "Trade part of the way to an aim",
    decision: "What to trade today, when forecasts change every day and trades cost money.",
    equation: "H_t = H_{t-1} + a\\,(J_t - H_{t-1}), \\qquad k\\,a^2 + a = 1, \\qquad J_t = \\sum_s \\frac{a}{1-(1-a)\\varphi_s}M_t^{(s)}",
    assumptions: "Costs grow with the square of the trade and in proportion to risk (doubtful). Trades do not move later prices (doubtful). Signals fade at a steady speed (reasonable). The ICs are known (false).",
    check: "With a known future it equals the solution of one linear equation per day. With surprises, none of 400 other rules beats it by more than its error.",
    matters: "The speed at which a signal fades. The cost number may be wrong by a factor of four.",
    trust: "Both directions: go a part of the way, and lean towards what lasts.",
    doubt: "The aim, if the ICs are rough. And the whole form of the rule, if costs are fees and spreads and not squares.",
  },
};
