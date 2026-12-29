import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What does the martingale representation theorem need?",
      options: [
        { text: "That the payoff is a smooth function of the last value", why: "The payoff may depend on the whole path and may have jumps in its formula, such as 1 or 0." },
        { text: "That everything known at time $t$ comes from the path of the Brownian motion up to $t$", correct: true, why: "This is the condition on the filtration. With other information in play, there can be payoffs that no integral against $B$ reaches." },
        { text: "That the payoff has a normal distribution", why: "The square, the highest point and the two-valued payoff are far from normal, and the theorem covers them." },
      ],
    },
    {
      question: "A colleague says: \"The theorem gives us the hedge for this contract.\" What is right about that?",
      options: [
        { text: "Everything: the proof builds the holding step by step", why: "The proof takes a limit of sums that nobody writes down. It does not give a usable formula." },
        { text: "Nothing: the theorem is about martingales and not about hedges", why: "In a market with one share and one noise it does give a hedge, since the share can play the part of the Brownian motion." },
        { text: "It says that a hedge exists. How much to hold must come from somewhere else", correct: true, why: "From Itô's lemma if you know the value as a function, from a tree, or from a simulation." },
      ],
    },
    {
      question: "You copy the highest point of a path. Late in the year the path is far below its highest point so far. How much do you hold?",
      options: [
        { text: "Almost nothing", correct: true, why: "The holding is the chance that a new highest point still comes. That chance is small now, so the payoff hardly reacts to the next move." },
        { text: "A lot, since the payoff is large", why: "The size of the payoff is already in the purse. The holding is about how the payoff reacts to the *next* move." },
        { text: "One unit, as at the start", why: "One unit is right only while the path stands at its highest point." },
      ],
    },
    {
      question: "The traded asset has a correlation of 0.95 with the one that a contract depends on. The correlation is constant, and there are no jumps. About how much of the spread is left after the best trading?",
      options: [
        { text: "5%", why: "That is $1 - \\rho$. The spread left is $\\sqrt{1 - \\rho^2}$." },
        { text: "10%", why: "That is close to $1 - \\rho^2$, the share of the *variance*. Take the root for the spread." },
        { text: "31%", correct: true, why: "$\\sqrt{1 - 0.95^2} = 0.31$. High correlations leave more than most people expect." },
      ],
    },
    {
      question: "$N_t$ counts jumps that come at the constant rate $\\lambda$. Then $N_t - \\lambda t$ is a martingale. Is it an Itô integral against some Brownian motion?",
      options: [
        { text: "No, because it jumps and an Itô integral against a Brownian motion does not", correct: true, why: "Its information does not come from a Brownian path, so the theorem does not apply to it." },
        { text: "Yes, because every martingale with a finite variance is one", why: "That holds only for martingales of the information of a Brownian motion." },
        { text: "Yes, but the holding is infinite at the jumps", why: "No holding helps. The integral moves without jumps, however large the holding is." },
      ],
    },
    {
      question: "In a market with one share, one Brownian motion and a constant volatility above zero, how many sets of pricing probabilities Q are there?",
      options: [
        { text: "Many, one for each attitude towards risk", why: "That happens with a second noise that nobody can trade. Here the share fixes $\\theta$." },
        { text: "Exactly one", correct: true, why: "Every change of probabilities is given by some $\\theta$, and the discounted share is fair only for $\\theta = (\\mu - r)/\\sigma$." },
        { text: "None, since the real growth is unknown", why: "The real growth decides how P looks. Q exists all the same, and you do not need $\\mu$ to use it." },
      ],
    },
  ],
  cards: [
    { id: "7.9/theorem", front: "State the martingale representation theorem with its conditions.", back: "If $\\mathcal F_t$ comes from the path of a Brownian motion $B$ alone and $X$ is known at $T$ with $\\mathbb E[X^2] < \\infty$, then $X = \\mathbb E[X] + \\int_0^T H_t\\,dB_t$. There is exactly one such $H$ with $\\mathbb E\\int_0^T H_t^2\\,dt < \\infty$." },
    { id: "7.9/not", front: "What does the representation theorem leave open?", back: "Which $H$. It says that a hedge exists. The amount comes from Itô's lemma, a tree, or a simulation." },
    { id: "7.9/ito", front: "If $\\mathbb E[X \\mid \\mathcal F_t] = V(B_t, t)$ with a smooth $V$, what is $H_t$?", back: "$H_t = V_x(B_t, t)$, the slope of $V$ in its first argument. The $dt$ terms of Itô's lemma must cancel, because $V(B_t,t)$ is a martingale." },
    { id: "7.9/shares", front: "How many shares copy a claim, if $dM_t = H_t\\,dB^{\\mathbb Q}_t$ is its discounted value?", back: "$\\varphi_t = H_t/(\\sigma\\tilde S_t)$, because $d\\tilde S_t = \\sigma\\tilde S_t\\,dB^{\\mathbb Q}_t$. This needs $\\sigma > 0$." },
    { id: "7.9/continuous", front: "Can a martingale jump if all information comes from a Brownian motion?", back: "No. Each has a version $M_0 + \\int H\\,dB$, and that is continuous. A shock needs news that the path of $B$ did not announce." },
    { id: "7.9/second", front: "A payoff depends on $W$, you trade only $B$, and the correlation is a constant $\\rho$. What is left?", back: "The share $\\sqrt{1-\\rho^2}$ of the spread, whatever the payoff is. For $\\rho = 0.9$ that is 44%. Trading more often does not help." },
    { id: "7.9/max", front: "How much do you hold to copy the highest point of a Brownian path?", back: "The chance that a new highest point still comes: $2\\,\\Phi\\bigl(-(B^*_t - B_t)/\\sqrt{T-t}\\bigr)$, where $B^*_t$ is the highest point so far." },
  ],
  model: {
    title: "A copy of any payoff, from one source of chance",
    decision: "Whether a contract can be hedged with one asset, and how much money to keep for what is left.",
    equation: "X = \\mathbb E[X] + \\int_0^T H_t\\,dB_t",
    assumptions: "All chance comes from one Brownian motion (doubtful for real prices). It can be traded without pause and without cost (false). The payoff has a finite variance.",
    check: "The error for the squared end is 2/n in the mean square, as computed. The holding found from simulated payoffs alone agrees with the formula.",
    matters: "How many sources of chance there are. After that, how often you trade, and how abruptly the payoff changes.",
    trust: "The statement that a copy exists in a model with one noise, also for payoffs that depend on the whole path.",
    doubt: "Every use of it when the volatility has a life of its own or prices jump.",
  },
};
