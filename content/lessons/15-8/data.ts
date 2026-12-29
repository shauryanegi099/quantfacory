import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You raise the number of waves from 64 to 1,000 and the price does not change any more. What do you know?",
      options: [
        { text: "The price is right to all digits shown", why: "It is right for the density between the walls. What lies outside is missing, and no number of waves shows it." },
        { text: "The waves are enough for this range. The range itself is not tested yet", correct: true, why: "Widen the range, and give it more waves in proportion. If the price still does not move, you can trust it." },
        { text: "The range is wide enough", why: "A range that is too small gives a stable price too, and a wrong one." },
      ],
    },
    {
      question: "Why does a call price need damping before the Fourier transform over log strikes, and not after?",
      options: [
        { text: "Because for low strikes the call tends to the forward price, and the area under the curve is infinite", correct: true, why: "The factor $e^{\\alpha k}$ makes the left side die out. At the end it is taken out again." },
        { text: "Because the characteristic function is complex", why: "It is, but that is no obstacle. The price comes from the real part." },
        { text: "Because high strikes are too expensive", why: "They are nearly worthless. The damping even lifts them, and that is why it must not be too strong." },
      ],
    },
    {
      question: "In some model the average of $S_T^p$ is finite only for $p < 3$. Which damping is allowed?",
      options: [
        { text: "$\\alpha = 1.5$", correct: true, why: "It needs a finite average for the power 2.5." },
        { text: "$\\alpha = 2.5$", why: "That needs the power 3.5, which is infinite. The formula may still return a number." },
        { text: "Every $\\alpha > 0$", why: "The right side needs a condition. The factor lifts high strikes, and the tail of the price must fall faster." },
      ],
    },
    {
      question: "An option pays if the average price over the year is above 100. You know the characteristic function of the log price at expiry. Which method do you take?",
      options: [
        { text: "Waves, because they are the fastest", why: "They price what depends on the price at expiry. The average over the year is a different random number." },
        { text: "The damped integral", why: "It has the same limit. It knows the law of one number, the log price at expiry." },
        { text: "Simulation", correct: true, why: "It has the whole path. Speed is worth nothing if the method answers another question." },
      ],
    },
    {
      question: "A share moves only by jumps, and expiry is one week away. Twelve typical moves to each side gave an error of 6%. Why is that range too small here, when it was enough for the other share?",
      options: [
        { text: "Because the week needs more waves", why: "With 1,024 waves the error is the same. More waves do not bring back what is outside." },
        { text: "Because its tails are heavy: far moves are rare, but far less rare than a typical move suggests", correct: true, why: "The range must follow the tails and not the standard deviation alone. The fourth moment helps to see this." },
        { text: "Because the forward price is not inside the range", why: "It is in the middle of it. The missing part lies far to the left." },
      ],
    },
  ],
  cards: [
    { id: "15.8/idea", front: "What does a Fourier method need from a model, and what does it not need?", back: "It needs the characteristic function of the log price at expiry. It does not need the density." },
    { id: "15.8/condition", front: "What is the condition on the damping $\\alpha$ in the Carr-Madan method?", back: "$\\alpha > 0$ and $\\mathbb E^{\\mathbb Q}[S_T^{1+\\alpha}] < \\infty$. A formula for $\\varphi$ may return a number even where this fails." },
    { id: "15.8/transform", front: "What is the transform of the damped call price?", back: "$\\psi(u) = \\dfrac{\\varphi(u - i(\\alpha+1))}{(\\alpha+iu)(\\alpha+1+iu)}$, for the undiscounted price divided by the forward price." },
    { id: "15.8/heights", front: "Where do the heights of the waves in the COS method come from?", back: "$A_j \\approx \\frac{2}{b-a}\\operatorname{Re}[\\varphi(u_j)e^{-iu_ja}]$ with $u_j = j\\pi/(b-a)$. The price is the sum of height times payoff of each wave." },
    { id: "15.8/range", front: "How do the range and the number of waves belong together?", back: "Twice the range needs twice the waves for the same detail. A range that is too small leaves an error that no wave repairs." },
    { id: "15.8/speed", front: "How fast do simulation and waves win digits?", back: "Simulation: 100 times the effort for one digit. Waves on a smooth density: several digits for twice the effort. If $\\varphi$ dies out slowly, the waves are slow too." },
  ],
  model: {
    title: "Prices from a characteristic function",
    decision: "How to price many plain options often enough to fit a model to them.",
    equation: "V \\approx D\\sum_{j=0}^{N-1}{}^{\\prime}\\,\\tfrac{2}{b-a}\\operatorname{Re}\\bigl[\\varphi(u_j)\\,e^{-iu_ja}\\bigr]\\,V_j",
    assumptions: "The payoff depends only on the price at expiry, and the characteristic function is known. The density outside [a, b] hardly counts.",
    check: "The average price over the forward price is φ(−i) = 1. Two methods agree, a wider range changes nothing, prices fall and bend upwards over the strikes.",
    matters: "The range first, then the number of waves. For Carr-Madan the damping and its condition.",
    trust: "Many digits, for a density that is smooth and a range that has been tested.",
    doubt: "Models that move only by jumps with days to run, and far options whose price is smaller than the error.",
  },
};
