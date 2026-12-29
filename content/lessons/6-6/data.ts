import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A Brownian path without a drift starts at 0. With a chance of 5% it stands above some level when the year ends. How likely is it to touch the level at some time in the year?",
      options: [
        { text: "5%", why: "That counts only the paths that are still above at the end. Just as many touched the level and came back." },
        { text: "10%", correct: true, why: "The reflection principle: twice the chance of ending above, whatever the level is." },
        { text: "It depends on the level", why: "The level decides the 5%. The factor 2 is the same for each level above the start." },
      ],
    },
    {
      question: "How long does it take on average until a Brownian path, with variance 1 per day, first leaves the band from −3 to 3?",
      options: [
        { text: "3 days", why: "That would be right for something that moves in one direction by 1 a day." },
        { text: "Infinitely long", why: "That is true if only one side counts. With two sides the average is finite." },
        { text: "9 days", correct: true, why: "$a^2 = 9$. From $\\mathbb E[B_T^2] = \\mathbb E[T]$, and at the end $B_T^2$ is 9 for certain." },
      ],
    },
    {
      question: "Why may we say $\\mathbb E[B_T] = 0$ when $T$ is the first exit from a band?",
      options: [
        { text: "The stopped path stays between fixed limits, and $T$ is certain to come", correct: true, why: "This is condition (b) of lesson 4.7. Both parts are needed, and we proved the second." },
        { text: "A stopped martingale always has the average it started with", why: "At a *fixed* time yes. At a random time not always: the path stopped at 1 has the average 1." },
        { text: "$\\mathbb E[T]$ is finite, and that is enough in general", why: "Doubling stops after two rounds on average, and still its result moves from 0 to 1 (lesson 4.7)." },
      ],
    },
    {
      question: "What does the strong Markov property add to the Markov property?",
      options: [
        { text: "The path may start afresh at a random moment, if you can tell at every moment, without the future, whether it has come", correct: true, why: "The Markov property speaks of a time fixed in advance. The reflection principle needs the first visit to a level, which is random." },
        { text: "The path also forgets its present value", why: "It keeps its present value. What it forgets is how it got there." },
        { text: "The path starts afresh at any random moment", why: "Not at the highest point of the day. Right after that, the path cannot rise above it." },
      ],
    },
    {
      question: "A barrier is watched once a day instead of all the time. Then the chance that somebody sees the price beyond it is …",
      options: [
        { text: "higher, because there are more chances to look", why: "There are fewer. Watching all the time includes every daily look." },
        { text: "the same, because the average path does not change", why: "The path is the same. Visits between two looks go unnoticed." },
        { text: "lower, as if the barrier were a little further away", correct: true, why: "Further by about 0.58 of a typical move between two looks, if there are not too few of them." },
      ],
    },
    {
      question: "You record how long each of 50 paths takes to rise by 1 for the first time, and average the 50 numbers. What do you make of the result?",
      options: [
        { text: "It is a good estimate of the average time", why: "The average time is infinite. Any finite number that you get is far from it." },
        { text: "It says little: the average is infinite, and the largest of the 50 decides the result", correct: true, why: "Use the median, about 2.2 for this distance. It exists and is stable." },
        { text: "It is too large, because of outliers that should be removed", why: "The long waits are part of the law and not mistakes. Without them you answer another question." },
      ],
    },
  ],
  cards: [
    { id: "6.6/reflection", front: "State the reflection principle and its conditions.", back: "For a Brownian motion without a drift that starts at 0, and $a > 0$: $\\mathbb P(\\max_{s \\le t} B_s \\ge a) = 2\\,\\mathbb P(B_t \\ge a)$. It needs symmetric moves after the touch, no jumps, and somebody who watches all the time." },
    { id: "6.6/band", front: "A Brownian path starts at 0 and leaves the band from $-a$ to $b$. Which end comes first, and when?", back: "$b$ comes first with the chance $\\frac{a}{a+b}$. The average time is $ab$, for a variance of 1 per unit of time. For the band $\\pm a$ it is $a^2$." },
    { id: "6.6/why-stop", front: "Why may you stop $B$ at the edge of a band and keep its average?", back: "The stopped path stays between two limits, and the exit is certain: in each unit of time a move larger than the band has the same positive chance." },
    { id: "6.6/strong", front: "What does the strong Markov property say?", back: "After a stopping time $T$ that is certain to come, $B_{T+u} - B_T$ is a new Brownian motion, independent of all that was known at $T$. \"Stopping time\": at every moment you can tell, without the future, whether it has come." },
    { id: "6.6/one-side", front: "How long does it take a Brownian path to rise by $a$ for the first time?", back: "It is certain to happen. The median is about $2.2\\,a^2$, and the average is **infinite**." },
    { id: "6.6/looks", front: "How do you correct a touch probability for $n$ looks in place of watching all the time?", back: "Move the level away by $0.5826$ typical moves between two looks, $0.5826\\,\\sigma\\sqrt{T/n}$. It is an approximation, and a poor one for very few looks." },
    { id: "6.6/both", front: "How likely is it that a path touches $m > 0$ and ends below $x \\le m$?", back: "$\\mathbb P(M_t \\ge m,\\, B_t \\le x) = \\mathbb P(B_t \\ge 2m - x)$. The mirror image of such a path ends above $2m - x$." },
  ],
  model: {
    title: "Touching a level",
    decision: "Where to put a stop, and what a contract that ends at a touch is worth.",
    equation: "\\mathbb P(\\text{touch}) = 2\\,\\Phi\\Bigl(-\\frac{a}{\\sigma\\sqrt T}\\Bigr)",
    assumptions: "No drift (reasonable over short periods). No jumps (doubtful). Constant volatility (doubtful). Somebody watches all the time (often false).",
    check: "The simulation with the bridge formula gives 31.8% against the exact 31.7%. Exit times of a fair walk average a times b, within three standard errors.",
    matters: "The distance in typical moves, and then how often somebody looks. With daily looks one touch in ten goes unseen.",
    trust: "The factor 2 between touching a level and ending beyond it, over short periods and without jumps.",
    doubt: "Average waiting times for a single level. They do not exist, and every sample average of them is an accident.",
  },
};
