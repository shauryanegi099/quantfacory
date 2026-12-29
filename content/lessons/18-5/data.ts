import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Each measured average is right on average. Why does the best mix still promise too much?",
      options: [
        { text: "Because returns are not normal", why: "The effect is there for normal returns too. It has nothing to do with the shape." },
        { text: "Because the covariance matrix is wrong", why: "In the theorem the matrix is known exactly, and the promise is still too high by $n/T$." },
        { text: "Because the optimiser puts more weight on averages that came out too high", correct: true, why: "Choosing turns harmless errors into a bias. The squared ratio is too high by the number of assets divided by the years." },
      ],
    },
    {
      question: "Ten assets, twenty years of data, and a best possible ratio of 0.6. Is the plug-in portfolio better than cash on average?",
      options: [
        { text: "No", correct: true, why: "$S^2 = 0.36$ and $n/T = 0.5$. The errors cost more than the best mix can earn." },
        { text: "Yes, twenty years are a lot", why: "Not for ten averages. The noise term is 0.5, and the squared ratio is only 0.36." },
        { text: "That depends on the risk aversion", why: "Risk aversion changes the size of the gain or loss, not its sign." },
      ],
    },
    {
      question: "Black-Litterman with a single opinion about property. What happens to the average return and the weight of shares, which are correlated with property?",
      options: [
        { text: "Neither changes", why: "The average changes. If the market was wrong about property, it was probably wrong about shares too." },
        { text: "The average changes and the weight does not", correct: true, why: "The new average is just what makes the old weight right beside the larger holding of property." },
        { text: "Both change", why: "The portfolio moves only along the portfolios of the opinions. Shares are not part of this one." },
      ],
    },
    {
      question: "Two analysts use the same opinion with \"as uncertain as the market\". One takes $\\tau = 0.02$, the other $\\tau = 0.5$. How do their new averages differ?",
      options: [
        { text: "The one with the larger $\\tau$ moves further", why: "That would be so if the uncertainty of the opinion were fixed in points. Here it grows with $\\tau$." },
        { text: "The one with the smaller $\\tau$ moves further", why: "A smaller $\\tau$ means a firmer market, but here the opinion gets firmer in the same proportion." },
        { text: "They do not differ", correct: true, why: "If $\\Omega$ is proportional to $\\tau$, it cancels in the formula." },
      ],
    },
    {
      question: "You redraw your ten years 500 times, compute the unrestricted best mix each time with the same covariance matrix, and take the average. What have you gained?",
      options: [
        { text: "Nothing but a little random noise", correct: true, why: "The weights are linear in the averages. The average mix is the mix of the average, and that is the one you had." },
        { text: "A mix with less estimation error", why: "The redraws come from the same ten years. They hold no new information about the true averages." },
        { text: "A mix without short positions", why: "Averaging does not remove them. Only a rule about weights does, and then redrawing changes the result." },
      ],
    },
  ],
  cards: [
    { id: "18.5/promise", front: "Plug-in portfolio, $n$ assets, $T$ years, known $\\Sigma$: what does it promise and what is it worth on average?", back: "Promise $\\frac1{2\\gamma}(S^2 + \\frac nT)$, truth $\\frac1{2\\gamma}(S^2 - \\frac nT)$." },
    { id: "18.5/scale", front: "Which part of the plug-in portfolio is best on average?", back: "$c^* = S^2/(S^2 + n/T)$. With $S = 0.4$, four funds and ten years that is 29%." },
    { id: "18.5/worst", front: "What is the worst average return of $w$ if $e$ lies in an ellipsoid of size $\\kappa$ around $\\hat e$?", back: "$w^\\top\\hat e - \\kappa\\sqrt{w^\\top\\Omega_e w}$. Each position pays for its uncertainty." },
    { id: "18.5/noshort", front: "Why can a ban on short positions help even if it is wrong?", back: "The safest mix under the ban is the plain safest mix of another matrix, in which the covariances of the funds left out are pulled down. It works like shrinkage." },
    { id: "18.5/reverse", front: "What is reverse optimisation?", back: "$\\Pi = \\gamma\\Sigma w_M$: the averages above cash that would make the given portfolio the best one." },
    { id: "18.5/views", front: "How does Black-Litterman change the portfolio?", back: "It adds a multiple of each opinion's portfolio to the market weights. Assets without an opinion keep their weight." },
    { id: "18.5/tau", front: "What does $\\tau$ do in Black-Litterman?", back: "It scales the uncertainty of the market's averages. Only its size relative to $\\Omega$ matters. If $\\Omega$ is proportional to $\\tau$, it cancels." },
  ],
  model: {
    title: "The market plus opinions",
    decision: "How far to move away from the market portfolio because of an opinion or of data.",
    equation: "\\bar e = \\Pi + \\tau\\Sigma P^\\top\\bigl(P\\tau\\Sigma P^\\top + \\Omega\\bigr)^{-1}(q - P\\Pi)",
    assumptions: "The market is a sensible start (doubtful). The covariance matrix is known well enough (reasonable). Errors of opinions are independent of the market's (doubtful). We can state how uncertain an opinion is (false).",
    check: "Two million drawn worlds, kept only where the opinion fits, have the same averages as the formula.",
    matters: "The uncertainty of the opinion relative to that of the market.",
    trust: "The direction: hold less than the formula says, and move only along your opinions.",
    doubt: "The size of a tilt, because it rests on a judgement about uncertainty, and the choice of the market.",
  },
};
