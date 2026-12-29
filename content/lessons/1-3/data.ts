import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Why does (f(x + h) − f(x)) / h get worse when h is made extremely small?",
      options: [
        { text: "The Taylor series stops being valid for tiny h", why: "It gets better and better. The part of the error that comes from the series shrinks with h." },
        { text: "The rounding of the two values is divided by h", correct: true, why: "Each value is off by about 16 digits down. The difference keeps that error, and dividing by a tiny $h$ makes it large." },
        { text: "The computer cannot divide by such small numbers", why: "It divides them without trouble and precisely. The numbers on top are the ones that are damaged." },
      ],
    },
    {
      question: "The slope rule with one neighbour has its best step near 10⁻⁸ for eˣ. What is a good step for the bend, with both neighbours?",
      options: [
        { text: "About 10⁻⁴", correct: true, why: "The bend divides by $h^2$, so rounding hurts much earlier. The balance is at $\\sqrt[4]{48\\eta/M} \\approx 3 \\times 10^{-4}$." },
        { text: "About 10⁻⁸ as well", why: "Then $h^2 = 10^{-16}$, the size of the rounding itself. The answer can only be a multiple of 4.4, such as 0, and the truth is 2.7." },
        { text: "About 10⁻¹², since a second derivative is finer", why: "It is the other way round. The higher the derivative, the larger the step has to be." },
      ],
    },
    {
      question: "You halve a fairly large step. The error of a rule falls to a quarter. Which rule could it be?",
      options: [
        { text: "The slope with one neighbour", why: "Its error is $Mh/2$, which falls to one half." },
        { text: "Any rule, a quarter is normal", why: "The factor tells you the order of the rule. For one neighbour it is 2, for both neighbours it is 4." },
        { text: "The slope with both neighbours", correct: true, why: "Its error goes with $h^2$. Seeing the factor 4 is a good test that the rule has been programmed correctly." },
      ],
    },
    {
      question: "A price list shows whole cents. You measure gamma with a bump of 0.1 and get exactly 0. What do you conclude?",
      options: [
        { text: "The option has no curvature", why: "A true gamma of 0.0188 would lift the price by a hundredth of a cent here. The list cannot show that, so the 0 says nothing." },
        { text: "The bump is too small for this list", correct: true, why: "With $h = 0.1$ the result can only be a multiple of $0.01/0.01 = 1$. Take a bump of several units." },
        { text: "The list contains an error", why: "Each price is correct to half a cent. That is all it promises, and it is not enough for this bump." },
      ],
    },
    {
      question: "The prices become 100 times more precise. By how much does the best bump for gamma shrink?",
      options: [
        { text: "By a factor of about 3", correct: true, why: "It goes with the fourth root of the rounding, and $100^{1/4} = 3.2$. The error there falls by a factor of 10." },
        { text: "By a factor of 10", why: "That is the square root, which belongs to the slope with one neighbour. It is also the factor by which the error of gamma falls." },
        { text: "By a factor of 100", why: "The error from the bend would then be tiny, but the rounding would be divided by a number $10{,}000$ times smaller." },
      ],
    },
    {
      question: "You measure a delta with three bumps: h, h/2 and h/4. The answers are 0.6347, 0.6363 and 0.6367. What does that suggest?",
      options: [
        { text: "Rounding is already taking over", why: "Rounding makes the answers jump about. These settle, and each change is a quarter of the one before." },
        { text: "The answers do not agree, so none can be trusted", why: "They differ in a very regular way. That pattern is what the theory promises for large steps." },
        { text: "The error is from the step, and the truth is near 0.6368", correct: true, why: "The changes are 0.0016 and 0.0004. The next would be 0.0001, and so on. You are on the good side of the best step." },
      ],
    },
  ],
  cards: [
    { id: "1.3/two", front: "Which two errors does a finite difference have, and how do they move with $h$?", back: "The **neglected Taylor terms**, which shrink with $h$. And the **rounding of the values**, which is divided by $h$ and grows as $h$ shrinks." },
    { id: "1.3/digits", front: "How precisely does a computer store a number in Python?", back: "With 53 binary digits: a relative error of at most $2^{-53} \\approx 1.1 \\times 10^{-16}$, or about **16 digits**." },
    { id: "1.3/forward", front: "Best step and best error of $\\frac{f(x+h)-f(x)}{h}$, if each value is off by up to $\\eta$?", back: "Step $2\\sqrt{\\eta/M}$, error at most $2\\sqrt{\\eta M}$, with $M$ a bound on $|f''|$. **Half of the digits are lost.**" },
    { id: "1.3/central", front: "Why is it better to use a neighbour on each side?", back: "The $h^2$ terms of the two Taylor series are equal and **cancel**. The error falls with $h^2$ and not with $h$." },
    { id: "1.3/bend", front: "Write the rule for the bend $f''(x)$, and say what happens to rounding in it.", back: "$\\frac{f(x+h)-2f(x)+f(x-h)}{h^2}$. Rounding of size $\\eta$ becomes up to $4\\eta/h^2$." },
    { id: "1.3/cancel", front: "What is cancellation?", back: "Two nearly equal numbers are subtracted. The common digits vanish, and **the errors in the last digits are what remains**." },
    { id: "1.3/test", front: "How do you find out whether a bump is good if you do not know the truth?", back: "Try $h$, $h/2$, $h/4$. Regular shrinking changes: the step dominates. Jumping answers: rounding or noise dominates." },
  ],
  model: {
    title: "The error of a bumped derivative",
    decision: "Which bump to use when a Greek is measured from prices.",
    equation: "|\\text{error}| \\le \\frac{M h^2}{12} + \\frac{4\\eta}{h^2}",
    assumptions: "The function is smooth near the point (doubtful near expiry, false at the strike at expiry). Each value is off by at most η (reasonable for rounding, false for simulated prices). M is about the same over the whole bump (doubtful for large bumps).",
    check: "Halving a large step divides the error by 2 for the slope with one neighbour and by 4 for the bend. For 49 steps the error stays below the bound.",
    matters: "The step. A bump of 0.1 on prices in cents gives an error of 0.6, thirty times gamma itself. A bump near 8 gives 0.0002.",
    trust: "A bump that has been tried at half and at double its size.",
    doubt: "Error bars of a parabola fitted over a wide range. In the synthetic list the width of 20 gave 0.0179 ± 0.0005, and the truth is 0.0188.",
  },
};
