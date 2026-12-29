import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A test of a speed display gives $p = 0.03$. What does that say?",
      options: [
        { text: "The chance that the display does nothing is 3%", why: "The p-value is worked out as if the display did nothing. It cannot also say how likely that is. For that you need to know how often displays work, as in lesson 2.2." },
        { text: "If the display did nothing, a change at least this large, up or down, would come up in 3% of such studies", correct: true, why: "It compares your result with what luck alone produces. Whether 3% is rare enough depends on how many studies you ran." },
        { text: "The display slows cars by 3%", why: "The p-value says nothing about the size of the effect. The range does." },
      ],
    },
    {
      question: "The 95% range for an average speed runs from 52.4 to 55.6 km/h. Which statement is right?",
      options: [
        { text: "95% of the cars drive between 52.4 and 55.6", why: "The range is about the average, not about single cars. Those spread much more widely, here by 8 km/h." },
        { text: "With a chance of 95%, the average of the next survey lies in it", why: "For a survey of the same size that chance is about 83%. The next average has luck of its own, and the range was not built for it." },
        { text: "Ranges made in this way hold the true average in 95% of surveys", correct: true, why: "The promise belongs to the method. This one range either holds the truth or it does not, and you cannot see which." },
      ],
    },
    {
      question: "You run 20 independent tests at 5%, and in truth there is nothing to find. How likely is at least one \"significant\" result?",
      options: [
        { text: "64%", correct: true, why: "$1 - 0.95^{20} = 0.64$. So one find among twenty is what you expect from luck." },
        { text: "5%", why: "That is the chance for each single test. With twenty tickets, somebody usually wins." },
        { text: "100%", why: "$20 \\times 5\\% = 100\\%$ is the average *number* of false alarms, which is 1. Some towns have none and some have three." },
      ],
    },
    {
      question: "A short study gives $p = 0.40$. What should you conclude?",
      options: [
        { text: "There is no effect", why: "The study did not find one. A short study often misses effects that are real." },
        { text: "The study cannot tell. Look at how wide the range is", correct: true, why: "If the range holds zero and also effects that would matter to you, the study has answered nothing yet." },
        { text: "The effect is there, but it is small", why: "The study does not show that either. A large effect may also hide behind a wide range." },
      ],
    },
    {
      question: "Two averages with independent errors have the 95% ranges $10.0 \\pm 1.0$ and $11.6 \\pm 1.0$. The ranges overlap. Are the averages significantly different at 5%?",
      options: [
        { text: "No, because the ranges overlap", why: "This rule of thumb is too strict. The errors of the two averages rarely push in opposite directions at full strength." },
        { text: "Nobody can say without the sample sizes", why: "The sample sizes are already inside the ranges. The half-widths are all you need." },
        { text: "Yes", correct: true, why: "The difference is 1.6, and its half-width is $\\sqrt{1^2 + 1^2} = 1.41$. Zero lies outside, with $p = 0.027$. Always build the range of the difference." },
      ],
    },
    {
      question: "A strategy passes a test at 5% on five years of data, with a measured Sharpe ratio of 1.2. What should you expect in the coming years?",
      options: [
        { text: "About 1.2", why: "That would be fair if you looked at every result. You look at this one because it passed, and passing takes luck." },
        { text: "Less than 1.2", correct: true, why: "With so little data, most records that pass are lucky ones. In the animation, a true 0.5 was reported as 1.1 on average." },
        { text: "More than 1.2, because it was significant", why: "Being significant says that zero is an unlikely explanation. It does not push the truth above the measurement." },
      ],
    },
  ],
  cards: [
    { id: "3.3/interval", front: "What does the 95% in a 95% confidence interval refer to?", back: "To the **method**. In 95% of samples the range it produces holds the true value. The truth stands still and the range moves." },
    { id: "3.3/p", front: "Say in one sentence what a p-value is.", back: "The chance of a result at least as far out as yours, **if the claim under test were true**." },
    { id: "3.3/uniform", front: "Nothing is going on and you run many tests. How are the p-values spread?", back: "Evenly between 0 and 1, if the standard error is right. So 5% of them are below 0.05." },
    { id: "3.3/power", front: "What is the power of a test, and when does it reach 80%?", back: "The chance of finding an effect that is there. It is 80% when the effect is **2.8 standard errors** large (two-sided, at 5%)." },
    { id: "3.3/many", front: "Twenty independent tests of nothing, each at 5%. Chance of at least one false alarm, and the simplest repair?", back: "$1-0.95^{20}=64\\%$. Bonferroni: demand $p<5\\%/20$ for each." },
    { id: "3.3/winner", front: "Why do significant results from short records disappoint later?", back: "Only results that came out too high get past the limit. A selected estimate overstates the truth." },
    { id: "3.3/duality", front: "How are the 95% range and the test at 5% connected?", back: "With the same standard error, the range holds exactly those values that the test does not reject." },
  ],
  model: {
    title: "A test for a change in an average",
    decision: "Whether a town should buy more speed displays after a survey before and a survey after.",
    equation: "z = \\frac{\\bar X_{\\text{after}} - \\bar X_{\\text{before}}}{\\mathrm{SE}},\\qquad p = 2\\,\\bigl(1-\\Phi(|z|)\\bigr)",
    assumptions: "Averages of 200 cars are close to normal (reasonable). Cars are independent of each other (doubtful). Nothing but the display differs between the two weeks (false: the weather does).",
    check: "Shuffling the labels gives the same p-value as the formula. In 5,000 repeated studies the ranges hold the truth 95% of the time.",
    matters: "The size of the change you hope to find. Half the change needs four times the cars.",
    trust: "The range, when the standard error is honest and the test was chosen before the data were seen.",
    doubt: "A single p-value below 5% when many tests were run, or when placebo weeks give more than 5% false alarms.",
  },
};
