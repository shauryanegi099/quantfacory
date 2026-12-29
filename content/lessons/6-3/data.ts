import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The typical move of a price in a day is 1%. What is the typical move in a hundredth of a day?",
      options: [
        { text: "0.01%", why: "That is a hundredth of the move. It would be right for a car at constant speed. Random moves partly cancel, so a day is less than 100 times a hundredth of a day." },
        { text: "0.1%", correct: true, why: "The move shrinks with the square root of the time: $1\\%/\\sqrt{100}$." },
        { text: "1%", why: "Moves do shrink with the time. If they did not, the path would jump." },
      ],
    },
    {
      question: "Why does Brownian motion have no derivative at a given time?",
      options: [
        { text: "Because its paths jump", why: "They do not. The path is continuous. It has no slope for another reason." },
        { text: "Because nobody can measure over an infinitely short time", why: "That is true for a smooth curve as well, and it has a derivative. The question is whether the measured speeds settle." },
        { text: "Because the average speed over a time $h$ has typical size $1/\\sqrt h$ and never settles", correct: true, why: "The move shrinks like $\\sqrt h$ and the time like $h$. Their ratio grows without limit." },
      ],
    },
    {
      question: "You zoom into a path 25 times in time. How much must you stretch the height to get a picture with the same law?",
      options: [
        { text: "5 times", correct: true, why: "By $\\sqrt{25}$. This is self-similarity." },
        { text: "25 times", why: "That is the zoom for a smooth curve. A Brownian path would look 5 times too high." },
        { text: "Not at all", why: "The moves in a shorter time are smaller. Without stretching, the path looks flat." },
      ],
    },
    {
      question: "A price chart has no labels on its axes. The price follows a Brownian motion. Can you tell whether it shows a day or a year?",
      options: [
        { text: "Yes, a year has more ups and downs", why: "Both have ups and downs at every scale. The day has as many, only smaller, and without labels you cannot see how small." },
        { text: "No, both pictures have the same law", correct: true, why: "Stretch the day to the width of the year and its height by the root of that. The two cannot be told apart." },
        { text: "Yes, a day looks smoother", why: "It would for a smooth curve. A Brownian path is as rough in a day as in a year." },
      ],
    },
    {
      question: "How does the chance of a move of more than 5% within a time $h$ behave for a Brownian path as $h$ gets very small?",
      options: [
        { text: "It falls in proportion to $h$", why: "That is what jumps with a steady rate do. For a continuous path it falls much faster." },
        { text: "It falls faster than any multiple of $h$", correct: true, why: "5% becomes more and more standard deviations, and the tail of the normal distribution collapses." },
        { text: "It stays the same, by self-similarity", why: "Self-similarity changes the height as well. A fixed 5% is not the same place in the stretched picture." },
      ],
    },
    {
      question: "The largest one-minute moves of a year are as large as the largest one-hour moves. What does this suggest?",
      options: [
        { text: "Sudden jumps", correct: true, why: "A Brownian path would have much smaller moves in a minute. A jump has the same size in every window that contains it." },
        { text: "A higher volatility than we thought", why: "That would lift all windows by the same factor. It would not make minutes and hours equal." },
        { text: "Nothing, this is self-similarity", why: "Self-similarity says that the moves of an hour are larger, by a factor of about $\\sqrt{60}$, or 7.7." },
      ],
    },
  ],
  cards: [
    { id: "6.3/size", front: "How does the typical size of a Brownian move depend on the time $h$, and what follows for the speed?", back: "Move: $\\sqrt h$. Speed: $\\sqrt h/h = 1/\\sqrt h$, which grows without limit as $h$ shrinks." },
    { id: "6.3/both", front: "How can a path be continuous and still have no slope?", back: "Continuity asks that its moves vanish as the time shrinks, and they do. But they vanish more slowly than the time, so the ratio explodes." },
    { id: "6.3/selfsimilar", front: "State the self-similarity of Brownian motion.", back: "For every $c > 0$, $B_{ct}/\\sqrt c$ is again a Brownian motion. Time by $c$, height by $\\sqrt c$." },
    { id: "6.3/proof", front: "How do you prove self-similarity in two lines?", back: "The new process is continuous, Gaussian, starts at 0, and its covariance is $\\min(cs,ct)/c = \\min(s,t)$. By the theorem of lesson 6.2 it is a Brownian motion." },
    { id: "6.3/nowhere", front: "What is the difference between \"not differentiable at a given time\" and \"nowhere differentiable\"?", back: "The first speaks of one time chosen in advance. The second says that, with probability 1, *no* time at all has a slope, not even one found by looking at the path. Both hold." },
    { id: "6.3/limits", front: "A limit on price moves is right for a day. How do you carry it to an hour of a six-hour day?", back: "Divide by $\\sqrt6$ and not by 6. Limits on moves scale with the root of the time." },
    { id: "6.3/jump", front: "How do you tell a jump from ordinary movement by changing the window?", back: "Ordinary moves shrink like $\\sqrt h$. A jump keeps its size in every window that contains it." },
  ],
  model: {
    title: "An alarm that fits its window",
    decision: "At which size of move a desk should stop and look, for windows from one minute to one day.",
    equation: "\\text{level}(h) = z\\,\\sigma\\sqrt h, \\qquad z = 2.576 \\text{ for one calm window in 100}",
    assumptions: "Continuous movement (doubtful). Constant volatility over the day (false). Normal moves (doubtful). Independent moves down to one minute (doubtful).",
    check: "On 4,000 simulated days, windows of five lengths set off the alarm in 1% of cases, within 1.4 standard errors.",
    matters: "The exponent, when a level is carried from one window to another. The volatility, for all windows alike.",
    trust: "The comparison between windows: the level grows with the root of the time.",
    doubt: "The 1% itself on days when volatility is far from its average, and anything shorter than the time between trades.",
  },
};
