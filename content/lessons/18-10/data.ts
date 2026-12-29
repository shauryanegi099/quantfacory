import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A desk has a 99% limit of 40,000. A loss of 300,000 with a chance of 0.4% a day becomes a loss of 900,000 with the same chance. What happens to the 99% limit and the 99% expected shortfall?",
      options: [
        { text: "Both rise", why: "The limit is the edge of the worst 1%. This loss lies behind the edge before and after." },
        { text: "Only the limit rises", why: "It is the other way round: the limit is the measure that does not look behind its own edge." },
        { text: "The limit stays, the shortfall rises by 240,000", correct: true, why: "The loss fills 0.4 of the worst 1%, so 0.4 of the extra 600,000 goes into the average." },
        { text: "Neither changes, because the chance is the same", why: "The shortfall averages the size of the losses in the worst 1%, and one of them has grown." },
      ],
    },
    {
      question: "Desk A has a limit of 10 and desk B has a limit of 15. What do you know about the limit of both together?",
      options: [
        { text: "It is at most 25", why: "That is subadditivity, and Value at Risk does not have it in general." },
        { text: "It can be larger than 25", correct: true, why: "Losses that are too rare for each limit alone can together be common enough to count." },
        { text: "It is exactly 25 if the desks are independent", why: "Independence gives no such rule. For normal losses the pair would have less than 25." },
      ],
    },
    {
      question: "Why is expected shortfall subadditive?",
      options: [
        { text: "The two desks must share one choice of worst days, while each alone may choose its own", correct: true, why: "This is the step $\\max(\\ldots + \\ldots) \\le \\max + \\max$ in the proof." },
        { text: "Losses of two desks always cancel in part", why: "They need not. If the worst days are the same, nothing cancels and the two shortfalls add up exactly." },
        { text: "Averages of any kind are smaller for sums", why: "The plain average of a sum is the sum of the averages. The point is the choice of the worst days." },
      ],
    },
    {
      question: "A model has the right number of breaks over ten years, but nearly all of them come in a few bad weeks. Which question finds the fault?",
      options: [
        { text: "How many breaks were there?", why: "The number is right, so a counting test sees nothing over ten years." },
        { text: "How large is the average loss of all days?", why: "Breaks are 1% of the days. The average of all days says next to nothing about them." },
        { text: "When did the breaks come?", correct: true, why: "Under a right model every placement of the breaks is equally likely. Breaks that huddle together speak against it." },
      ],
    },
    {
      question: "A 99% limit had 4 breaks in 250 days. The rule of the Basel Committee puts it into the green zone. What follows?",
      options: [
        { text: "The true chance of a break is 1%", why: "With a true chance of 2% a year ends green in 44% of the cases." },
        { text: "The count gives no reason to reject the model, and that is weak evidence", correct: true, why: "A test can reject. Passing it after one year is easy, also for a wrong model." },
        { text: "The model must be rejected, because more than 2.5 breaks came", why: "4 or more breaks have a chance of 24% under a right model. That is ordinary luck." },
      ],
    },
    {
      question: "Two and a half days form the worst 1% of a list of 250 days. How does the third-worst day count in the 99% shortfall?",
      options: [
        { text: "With half of the weight of the two worst days", correct: true, why: "The average is $(L_1 + L_2 + 0.5\\,L_3)/2.5$." },
        { text: "Not at all, only full days count", why: "Then the average would be over the worst 0.8% and not the worst 1%." },
        { text: "Like the two others", why: "Then the average would be over the worst 1.2%, and the number would be too small." },
      ],
    },
  ],
  cards: [
    { id: "18.10/shortfall", front: "What is the expected shortfall at the level $\\alpha$?", back: "The average of the worst part $1-\\alpha$ of the losses: $q + \\mathbb E[(L-q)^+]/(1-\\alpha)$ with $q = \\mathrm{VaR}_\\alpha$." },
    { id: "18.10/numbers", front: "Shares for 1,000,000, 1% a day, bell curve: 99% limit, 97.5% and 99% shortfall?", back: "23,263, then 23,378 and 26,652. For fat tails the shortfall is much larger than the limit suggests." },
    { id: "18.10/coherent", front: "What are the four properties of a coherent risk measure?", back: "A loss that is always larger never gets a smaller number. Two risks together get at most the two numbers added. Twice the position, twice the number. Sure cash moves the number by its amount." },
    { id: "18.10/proof", front: "Why is expected shortfall subadditive? One line.", back: "$\\mathrm{ES}(L) = \\max_Z \\mathbb E[LZ]$ over weights $0 \\le Z \\le \\frac1{1-\\alpha}$ with average 1, and one $Z$ for the sum is less free than two." },
    { id: "18.10/questions", front: "Which three questions does a backtest of a limit ask?", back: "How many breaks (binomial), when (random placements), how deep (loss over promised shortfall, by simulation)." },
    { id: "18.10/slow", front: "Breaks come on 2% of days and not on 1%. How long does a count need to find this with 90%?", back: "About 1,350 days, more than five years, for a test with 5% false alarms." },
    { id: "18.10/basel", front: "What do the Basel rules use shortfall for, and what the limit?", back: "Capital comes from the 97.5% shortfall. The model is tested by counting breaks of one-day limits: up to 4 green, 5 to 9 amber, 10 or more red, in 250 days at 99%." },
  ],
  model: {
    title: "Expected shortfall and three backtests",
    decision: "How much cash to hold for the worst days, and whether to go on trusting the model that says so.",
    equation: "\\mathrm{ES}_\\alpha = q + \\frac{\\mathbb E[(L-q)^+]}{1-\\alpha}",
    assumptions: "The average loss is finite (reasonable). Breaks of a right one-day limit are independent (doubtful). The position is held for the day (doubtful). A few hundred days show the tail (false).",
    check: "In 200,000 small worlds the shortfall of a pair is never larger than the parts added. The limit is, in a quarter of them.",
    matters: "The few worst days, and how many years of results stand behind a test.",
    trust: "As a ruler that adds up, and for finding limits that are far too small.",
    doubt: "A shortfall from 250 days, and a green light after one year.",
  },
};
