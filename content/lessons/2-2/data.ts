import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "It is known that $\\mathbb P(\\text{late}\\mid\\text{rain}) = 40\\%$. What does this say about $\\mathbb P(\\text{rain}\\mid\\text{late})$?",
      options: [
        { text: "It is 40% too", why: "The two fractions share the top (rainy and late mornings) and not the bottom. One divides by rainy mornings, the other by late ones." },
        { text: "It is 60%", why: "60% is the chance of a bus on time when it rains. That is still a statement about rainy mornings." },
        { text: "Nothing yet. You also need how often it rains, and how often the bus is late when it is dry", correct: true, why: "Those give the number of late mornings with and without rain, which is what Bayes' rule needs." },
      ],
    },
    {
      question: "A spam filter catches 95% of spam and wrongly stops 2% of good mail. Half of all mail is spam. A message is stopped. What are the odds that it is spam?",
      options: [
        { text: "47.5 to 1", correct: true, why: "The odds before are 1 to 1 and the strength is $0.95/0.02 = 47.5$. That is a probability of 97.9%. With an even start, the test decides nearly everything." },
        { text: "95 to 5", why: "95% is the share of spam that is caught. It ignores how rarely good mail is stopped, which makes the evidence stronger." },
        { text: "1 to 1", why: "That is where you were before the filter spoke. The filter's strength multiplies these odds." },
      ],
    },
    {
      question: "Two events have probabilities 0.3 and 0.4, and they cannot both happen. Are they independent?",
      options: [
        { text: "Yes, because they have nothing in common", why: "Having no outcome in common is the opposite of independence. If one happens, you know for certain that the other did not." },
        { text: "No, because knowing one rules out the other", correct: true, why: "Independence would need $\\mathbb P(A\\cap B) = 0.12$. Here it is 0." },
        { text: "It depends on whether they happen at the same time", why: "Independence is about probabilities and not about timing. The test is whether $\\mathbb P(A\\cap B)$ equals the product." },
      ],
    },
    {
      question: "A trading idea passes a test with hit rate 60% and false alarm rate 5%. Your belief was 10%. Which number is closest to your new belief?",
      options: [
        { text: "95%", why: "This reads the 5% as the chance that you are wrong. It is the chance that luck passes." },
        { text: "60%", why: "That is the chance that a real idea passes, $\\mathbb P(E\\mid H)$, and you want $\\mathbb P(H\\mid E)$." },
        { text: "57%", correct: true, why: "The odds go from 1/9 to $\\tfrac19\\times 12 = 1.33$, which is 57%." },
      ],
    },
    {
      question: "The same idea passes a second backtest on the same ten years, with slightly different settings. What should happen to your belief?",
      options: [
        { text: "It barely moves", correct: true, why: "Given that luck helped once on this data, it helps again. A result you expected either way has a strength close to 1." },
        { text: "Multiply the odds by 12 again", why: "That needs a second test whose luck is independent of the first. The same ten years bring the same luck." },
        { text: "It falls", why: "Passing again is not evidence against the idea. It is close to no evidence at all." },
      ],
    },
    {
      question: "A strategy wins on 55% of days and you watch for 100 days. Why are you still unsure?",
      options: [
        { text: "Because 100 days is an unlucky choice", why: "Any 100 days have the same problem. The number of days is too small, whichever ones you take." },
        { text: "Because each day multiplies the odds by only 1.1 or 0.9", correct: true, why: "On average the log of the odds gains 0.005 a day, so 0.5 in 100 days. That multiplies the odds by about 1.65." },
        { text: "Because 55% is not a real edge", why: "It is a large edge. Being real and being visible are different things." },
      ],
    },
  ],
  cards: [
    { id: "2.2/definition", front: "What is $\\mathbb P(A\\mid B)$, and when is it defined?", back: "$\\mathbb P(A\\cap B)/\\mathbb P(B)$, when $\\mathbb P(B) > 0$. Keep the cases where $B$ holds, and count again." },
    { id: "2.2/odds", front: "Say Bayes' rule with odds.", back: "Odds after = odds before × $\\mathbb P(E\\mid H)/\\mathbb P(E\\mid H^c)$." },
    { id: "2.2/rare", front: "Why is a positive test for a rare disease usually a false alarm?", back: "The healthy group is so large that a small share of it outnumbers the ill. With 1% ill, 90% found and 5% false alarms, only **15%** of positives are ill." },
    { id: "2.2/level", front: "A backtest passes at the 5% level. Why is it not 95% likely to be real?", back: "5% is $\\mathbb P(\\text{pass}\\mid\\text{luck})$. You want $\\mathbb P(\\text{luck}\\mid\\text{pass})$, and that depends on how many ideas are real." },
    { id: "2.2/independent", front: "When are two events independent? How is that different from disjoint?", back: "When $\\mathbb P(A\\cap B) = \\mathbb P(A)\\mathbb P(B)$: one says nothing about the other. Disjoint events with positive probability rule each other out, so they are dependent." },
    { id: "2.2/twice", front: "When may you multiply the strengths of two tests?", back: "When their errors are independent, given the truth. New data, not the same data again." },
  ],
  model: {
    title: "Belief in a trading idea",
    decision: "How many tests an idea must pass before it gets money.",
    equation: "\\pi' = \\frac{\\pi h}{\\pi h + (1-\\pi)\\alpha}",
    assumptions: "An idea is real or luck (reasonable). The share of real ideas is known (doubtful). New tests are independent (doubtful). Real edges stay as strong as they were (false).",
    check: "In 400,000 simulated ideas, the share of real ones among the survivors agrees with the rule. A useless test changes nothing.",
    matters: "The share of real ideas and the false alarm rate. The hit rate matters far less.",
    trust: "The size of the correction: with 2% real ideas, a pass at the 5% level means about 25%, not 95%.",
    doubt: "The exact number, and any second test on data that was used before.",
  },
};
