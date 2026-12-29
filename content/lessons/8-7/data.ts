import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Every simulated path ends far from the true path with the same luck, and the average payment is right to the last digit. Which error is large?",
      options: [
        { text: "The weak error", why: "The weak error is the miss of the average, and the average is right." },
        { text: "The strong error", correct: true, why: "It compares path with path. The average does not see it, because the misses cancel." },
        { text: "The sampling error", why: "That is the error from having only a limited number of paths. It has nothing to do with the length of the steps." },
      ],
    },
    {
      question: "Milstein's rule adds a term to Euler's. When is this term zero in every step?",
      options: [
        { text: "When the luck $b$ does not depend on $X$", correct: true, why: "Then $b' = 0$, and Euler's rule itself has strong order one, if the push is smooth enough." },
        { text: "When the push $a$ is zero", why: "The term is $\\frac12bb'(\\Delta B^2-h)$. The push is not in it." },
        { text: "When the steps are short enough", why: "The term gets smaller with $h$, but it is what lifts the strong order from one half to one." },
      ],
    },
    {
      question: "A scheme has strong order one half. With 25 steps the strong error is 2.0. About how many steps give 0.5?",
      options: [
        { text: "50", why: "That halves the step, and divides the error by $\\sqrt2$ only." },
        { text: "100", why: "Four times the steps halve the error, to 1.0. With order one this would be the answer." },
        { text: "400", correct: true, why: "The error must fall by a factor of 4, and for that the steps must grow by a factor of $4^2 = 16$." },
      ],
    },
    {
      question: "A price from two long steps per path is reported as 10.33 ± 0.01. The desk sends ten times as many paths. What happens?",
      options: [
        { text: "The error bar shrinks, and the number settles on the true price", why: "It settles on the average of the *rough* rule, which is another number." },
        { text: "The error bar shrinks around the same wrong number", correct: true, why: "More paths remove the sampling error. The error from the steps stays, and the bar does not show it." },
        { text: "Nothing changes", why: "The bar becomes about three times narrower." },
      ],
    },
    {
      question: "You have eight times the computing time, for an average with weak order one. What is the best use?",
      options: [
        { text: "Twice the steps and four times the paths", correct: true, why: "Both parts of the error are halved. The error falls with the third root of the budget." },
        { text: "Eight times the paths", why: "The error from the steps would stay as it is, and soon it is the larger part." },
        { text: "Eight times the steps", why: "The sampling error would stay as it is." },
      ],
    },
    {
      question: "A European call in the Black-Scholes model is priced by simulation. How many steps does each path need?",
      options: [
        { text: "About 250, one for each trading day", why: "Only a contract that looks at the price on each day needs that." },
        { text: "At least 16, because of the order one half", why: "The orders belong to rough steps. Here an exact step exists." },
        { text: "One", correct: true, why: "The logarithm of the price has constant push and luck, so one step $e^{(r-\\frac12\\sigma^2)T+\\sigma\\sqrt TZ}$ has exactly the right distribution." },
      ],
    },
  ],
  cards: [
    { id: "8.7/errors", front: "Define the strong and the weak error at the time $T$.", back: "Strong: $\\mathbb E|\\hat X_T - X_T|$, with the same Brownian motion for both paths. Weak: $|\\mathbb E[g(\\hat X_T)] - \\mathbb E[g(X_T)]|$ for a payment $g$." },
    { id: "8.7/orders", front: "Which orders do Euler and Milstein have, and when?", back: "Euler: strong $\\frac12$, weak 1. Milstein: strong 1, weak 1. For smooth push and luck with the usual Lipschitz and growth conditions, Milstein in one dimension, weak order for smooth payments $g$ of polynomial growth." },
    { id: "8.7/milstein", front: "Write one Milstein step for $dX = a\\,dt + b\\,dB$ (one dimension).", back: "$\\hat X + a\\,h + b\\,\\Delta B + \\frac12\\,b\\,b'\\,(\\Delta B^2 - h)$, with $a$, $b$, $b'$ at the start of the step." },
    { id: "8.7/why-half", front: "Why does Euler lose only $\\sqrt h$ on a path, but $h$ on the average?", back: "Each step misses about $\\frac12bb'(\\Delta B^2-h)$: size $h$, mean zero. Over $T/h$ steps these add like a random walk to size $\\sqrt h$. In the average they cancel, and misses of mean size $h^2$ are left, $T/h$ of them." },
    { id: "8.7/split", front: "Weak error $c\\,h$, sampling error $s/\\sqrt N$, target error $\\varepsilon$. Best choice?", back: "$h = \\varepsilon/(\\sqrt3\\,|c|)$ and $N = 3s^2/(2\\varepsilon^2)$. One third of the squared error goes to the steps. The cost grows like $\\varepsilon^{-3}$." },
    { id: "8.7/exact", front: "When is no small step needed at all?", back: "When the exact law of a step is known and the contract does not look between the steps: geometric Brownian motion (step the logarithm), the mean-reverting process of 8.3, the square-root process of 8.4." },
    { id: "8.7/root", front: "What goes wrong with Euler for $\\xi\\sqrt X$?", back: "The slope of the root is unbounded at 0, so the theorem does not apply, and a step can end below 0. Repairs: full truncation or mirroring. The strong order may still fall below one half." },
  ],
  model: {
    title: "The error of a simulated price",
    decision: "How many steps and how many paths, before the number is quoted.",
    equation: "\\hat P = P + c\\,h + \\frac{s}{\\sqrt N}\\,Z",
    assumptions: "The error from the steps is proportional to h (reasonable for short steps). The constant from small runs also holds for the large one (doubtful). The differential equation is the true market (false).",
    check: "Constant push and luck give no error, no luck gives order one, and mean square and average of the miss agree with exact formulas within their standard errors.",
    matters: "The length of the step for the error that no error bar shows, and the number of paths for the one that it does.",
    trust: "The slope on log axes, if it has an error bar from separate groups of paths.",
    doubt: "Any error bar that counts paths only.",
  },
};
