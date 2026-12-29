import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Nine payoffs have the average 20. The tenth is 50. What is the new average?",
      options: [
        { text: "35, the middle between 20 and 50", why: "That would give the newest payoff as much weight as the nine others together." },
        { text: "23", correct: true, why: "The new payoff lies 30 above the old average and is one of ten, so the average moves by $30/10 = 3$." },
        { text: "It cannot be found without the nine payoffs", why: "The count and the old average are enough. That is the point of a running mean." },
      ],
    },
    {
      question: "A program uses 9 threads, and all of them start from the same seed. It prints a price with ± 0.02. What is the honest range?",
      options: [
        { text: "± 0.02, because 9 threads did the work", why: "The work was done nine times, but it was the same work. Repeated paths bring no new information." },
        { text: "± 0.18", why: "The error grows with the square root of the number of repeats, and not with the number itself." },
        { text: "± 0.06", correct: true, why: "Each path was counted nine times, so the printed error is too small by $\\sqrt{9} = 3$." },
      ],
    },
    {
      question: "Two threads draw from one shared generator without a guard. The program prints a price that looks right. What do you do?",
      options: [
        { text: "Give each thread its own generator, although the price looks right", correct: true, why: "It is a data race and therefore undefined behaviour. The result changes from run to run, and nothing in the output warns you." },
        { text: "Nothing, because random numbers are random anyway", why: "The numbers must be independent and repeatable. Here some are handed out twice, and which ones depends on the moment." },
        { text: "Use more paths, until the difference disappears", why: "More paths make the range narrower. They do not remove the race." },
      ],
    },
    {
      question: "Two threads have the same number of paths, but different means. You add their two sums of squares to get the one of all paths. What is wrong?",
      options: [
        { text: "Nothing, sums of squares can be added", why: "Each thread measured the distances from its own mean. The gap between the two means is missing." },
        { text: "The result is too small", correct: true, why: "The sum of squares of all paths also has the piece $\\delta^2 n_a n_b/n$. It is larger than zero as soon as the means differ." },
        { text: "The result is too large", why: "The missing piece is a square, so the true sum can only be larger than what you have." },
      ],
    },
    {
      question: "A pricer is tested with a call at strike 0. The known answer is the price of the share. Which mistake can this test not find?",
      options: [
        { text: "A missing discount factor", why: "The future price would not be discounted, and the result would be about 105. The test finds this at once." },
        { text: "A missing $-\\tfrac12\\sigma^2$ in the drift", why: "The average future price would be too high. With 20% volatility the result is about 102." },
        { text: "A volatility of 30% in the place of 20%, used everywhere in the program", correct: true, why: "The value of the share today does not depend on the volatility. That is why the call at strike 100 is tested too." },
      ],
    },
    {
      question: "What do four threads with their own seeds do for a price with a fixed total number of paths?",
      options: [
        { text: "They halve the error", why: "The error depends on the total number of independent paths, and that has not changed." },
        { text: "They give the same error in less time", correct: true, why: "The paths are shared between the cores. The time goes down, by less than a factor of four." },
        { text: "They remove the chance from the result", why: "The price is still an average of random payoffs. It is another draw of the same quality." },
      ],
    },
  ],
  cards: [
    { id: "21.2/welford", front: "How do you update a mean and a sum of squares with one more number $x$?", back: "$b = x - m$. Then $m$ grows by $b/n$, and $S$ grows by $b\\,(x - m)$ with the **new** $m$. The variance is $S/(n-1)$." },
    { id: "21.2/why-welford", front: "Why not keep the sum and the sum of squares, and subtract at the end?", back: "For numbers far from zero, this subtracts two huge, nearly equal amounts. The digits are lost, and the variance can even come out negative." },
    { id: "21.2/merge", front: "Two threads have $(n_a, m_a, S_a)$ and $(n_b, m_b, S_b)$. What is the joined sum of squares?", back: "$S_a + S_b + \\delta^2 \\frac{n_a n_b}{n_a + n_b}$ with $\\delta = m_b - m_a$. The last piece is the gap between the means." },
    { id: "21.2/same-seed", front: "Four threads start from the same seed. What happens to the printed 95% range?", back: "It is half as wide as it should be, because each path is counted four times. It holds the true price in about 67% of the runs." },
    { id: "21.2/race", front: "What is a data race, and how do you find one?", back: "Two threads use the same memory without a guard, and one of them writes. Build with `-fsanitize=thread` and run the program." },
    { id: "21.2/tests", front: "Name three known answers for a pricer of a call and of a call on an average.", back: "The share itself is worth its price today. The call has a value from a fine grid. With one date only, the call on the average is the call." },
    { id: "21.2/normal", front: "Why can `std::normal_distribution` give other numbers on another system, although the seed is the same?", back: "The C++ standard fixes the numbers of the generator, but it leaves the algorithm of the distribution to the library." },
  ],
  model: {
    title: "A Monte Carlo price with its own error bar",
    decision: "Whether a difference to another price is worth a trade or a search for a bug.",
    equation: "m_n = m_{n-1} + \\frac{x_n - m_{n-1}}{n}, \\qquad S_n = S_{n-1} + (x_n - m_{n-1})(x_n - m_n), \\qquad \\text{error} = \\sqrt{\\frac{S_n}{(n-1)\\,n}}",
    assumptions: "The payoffs have a finite spread (reasonable). The paths are independent, also between threads (doubtful). Twice as many threads need half the time (false).",
    check: "The share comes back at 100, the call at 10.4506 and the call on the average at 6.1561, each within 3 errors.",
    matters: "The number of different paths. The program prints the number of all paths, which is not the same if a seed was used twice.",
    trust: "The price within its range, if each thread has its own stream and the known values come out right.",
    doubt: "The range of a parallel run whose threads print the same price. And the range never covers a wrong model.",
  },
};
