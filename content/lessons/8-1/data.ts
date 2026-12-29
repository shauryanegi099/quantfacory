import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What does $dX = a(X)\\,dt + b(X)\\,dB$ mean exactly?",
      options: [
        { text: "The derivative of $X$ is $a + b\\,dB/dt$", why: "Brownian motion has no derivative, so $dB/dt$ does not exist. That is why the equation is written with small moves." },
        { text: "$X_t = X_0 + \\int_0^t a(X_s)\\,ds + \\int_0^t b(X_s)\\,dB_s$", correct: true, why: "The line with the $d$'s is short for this one. The first integral is an ordinary one, the second is an Itô integral." },
        { text: "$X$ is normal with mean $a$ and variance $b^2$", why: "That is roughly true of one small step. Over a longer time $a$ and $b$ change with the path, and the result is in general not normal." },
      ],
    },
    {
      question: "The coefficients of an equation do not satisfy the Lipschitz condition. What follows?",
      options: [
        { text: "Nothing yet. The theorem is silent", correct: true, why: "The conditions are sufficient and not necessary. The deer equation breaks both and still has exactly one solution." },
        { text: "The equation has no solution", why: "The equation of the street breaks it and has weak solutions. The deer equation breaks it and has a strong one." },
        { text: "The equation has more than one solution", why: "That can happen, as in $dX = 3X^{1/3}dt + 3X^{2/3}dB$ from 0, but it need not." },
      ],
    },
    {
      question: "What is the difference between a strong and a weak solution?",
      options: [
        { text: "A weak solution is an approximation", why: "Both satisfy the equation exactly. Approximations with small steps are the subject of lesson 8.7." },
        { text: "A weak solution holds only with a certain probability", why: "Both hold with probability 1." },
        { text: "A strong solution is worked out from the given noise. A weak one brings its own noise with it", correct: true, why: "For a weak solution you may choose the path and the Brownian motion together, as long as they fit the equation." },
      ],
    },
    {
      question: "You need the price of an option that depends on the path of $X$ up to a date. Which kind of uniqueness is enough for the price to be well defined?",
      options: [
        { text: "Pathwise uniqueness, nothing less", why: "It is enough, but more than you need. A price is an average, and an average depends only on probabilities." },
        { text: "Uniqueness in law", correct: true, why: "The price is the average of a payment. If all solutions have the same probabilities, all give the same average." },
        { text: "None, since a simulation gives one number anyway", why: "A program returns a number for every rule. It does not tell you whether that number means anything." },
      ],
    },
    {
      question: "A simulation of a new model returns `nan` for 24 of 1,000 paths. More steps do not help. What do you do first?",
      options: [
        { text: "Leave these paths out and average the rest", why: "They may be the most important paths. If the model sends them to infinity, the average is infinite and not a little too low." },
        { text: "Raise the number of paths", why: "You will get the same share of lost paths, with less noise." },
        { text: "Look at how the push and the luck grow for large values", correct: true, why: "If they grow faster than a straight line, paths can reach infinity in finite time. Then the model is at fault, not the computer." },
      ],
    },
    {
      question: "A herd follows $dX = 0.2X(1 - X/1000)\\,dt + 0.3X\\,dB$. Why is its long-run average below 1,000?",
      options: [
        { text: "The luck is negative on average", why: "The average of each $dB$ is 0, at every size of the herd." },
        { text: "The luck multiplies the herd, and that costs $\\tfrac12 \\times 0.3^2$ of growth a year", correct: true, why: "It is the term from Itô's lemma for $\\log X$. The herd settles where the push makes up for it, at 775 on average." },
        { text: "Some herds die out", why: "With these numbers no herd reaches 0. Every one of them wanders around, with the average 775." },
      ],
    },
  ],
  cards: [
    { id: "8.1/meaning", front: "What does $dX = a\\,dt + b\\,dB$ say in plain words?", back: "From here, for a very short time: a push of $a$ times the time, plus luck of size $b$ times a Brownian move. Exactly, it stands for an equation between $X$ and two integrals." },
    { id: "8.1/strong-weak", front: "What is a strong solution, and what is a weak one?", back: "Strong: worked out from the given noise and the start. Weak: a path and a noise, chosen together, that satisfy the equation." },
    { id: "8.1/conditions", front: "Which two conditions give exactly one strong solution?", back: "Lipschitz: $|a(t,x)-a(t,y)| + |b(t,x)-b(t,y)| \\le K|x-y|$. Linear growth: $|a(t,x)| + |b(t,x)| \\le K(1+|x|)$. One $K$ must do for all $x$, $y$ and all $t \\le T$. They are sufficient, not necessary." },
    { id: "8.1/tanaka", front: "Name an equation with a weak solution and no strong one.", back: "$dX = \\operatorname{sgn}(X)\\,dB$, $X_0 = 0$. Every solution is a Brownian motion. The noise fixes the distance from 0, not the side." },
    { id: "8.1/explosion", front: "Name an equation whose solution reaches infinity in finite time.", back: "$dX = X^3dt + X^2dB$ from $x_0 > 0$. Its solution $1/(1/x_0 - B_t)$ ends when $B$ reaches $1/x_0$. The coefficients grow faster than a line." },
    { id: "8.1/not-unique", front: "Name an equation with more than one solution for the same noise.", back: "$dX = 3X^{1/3}dt + 3X^{2/3}dB$, $X_0 = 0$. Both $B_t^3$ and 0 solve it. The coefficients are too steep at 0 for the Lipschitz condition." },
    { id: "8.1/which", front: "When is a weak solution enough, and when do you need a strong one?", back: "For averages such as prices, the probabilities are enough. To say what one noise does to one path, as in a comparison of step sizes, you need a strong one." },
  ],
  model: {
    title: "A herd with a push and luck",
    decision: "How many deer to plan for, and how likely a dangerously small herd is.",
    equation: "dX = rX\\Bigl(1 - \\frac{X}{K}\\Bigr)dt + \\sigma X\\,dB, \\qquad X_0 = 400",
    assumptions: "Luck is a share of the herd (reasonable while the herd is large). Good and bad years come without memory (doubtful). The size changes without jumps (false after a hard winter).",
    check: "On the same noise, the error against the exact solution falls by about half each time the steps are cut into four.",
    matters: "What the island can feed for the average. The luck for the chance of a small herd.",
    trust: "That there is exactly one path for each noise, and that luck lowers the average.",
    doubt: "The growth rate. Forty years of counts leave it uncertain by more than half of its size.",
  },
};
