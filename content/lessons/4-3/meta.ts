import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "flock-settles", title: "The flock settles", line: "Five hundred sheep wander between three places. The counts come to rest, the sheep never do." },
    { slug: "four-chains", title: "Four chains, one theorem", line: "Break one condition at a time, and watch what happens to the promise." },
    { slug: "calm-and-storm", title: "Calm days and stormy days", line: "Storms are rare, but they last. In the long run one day in six is stormy, and it takes years to see it." },
  ],
  terms: [
    { id: "markov-chain", term: "Markov chain", meaning: "A walk between states in which the chances for the next step depend only on where you are now." },
    { id: "state", term: "State", meaning: "The list of facts you must know today so that the past tells you nothing more about the future. In a chain it is the place where the walker is." },
    { id: "transition-matrix", term: "Transition matrix", meaning: "The table of a Markov chain: row i holds the chances to go from state i to each state. Every row adds up to 1." },
    { id: "stationary-distribution", term: "Stationary distribution", meaning: "Shares of the states that one step does not change: as much flows into every state as flows out." },
    { id: "irreducible", term: "Irreducible", meaning: "Said of a chain in which every state can be reached from every other one, in some number of steps." },
    { id: "aperiodic", term: "Aperiodic", meaning: "Said of a chain without a forced rhythm: the possible numbers of steps for a return have no common divisor above 1." },
    { id: "positive-recurrent", term: "Positive recurrent", meaning: "Said of a state to which the chain returns for certain, after a finite number of steps on average." },
    { id: "null-recurrent", term: "Null recurrent", meaning: "Said of a state to which the chain returns for certain, but with an infinite average waiting time." },
    { id: "absorbing-state", term: "Absorbing state", meaning: "A state that is never left again, such as a default." },
    { id: "coupling", term: "Coupling", meaning: "Letting two random walks run side by side with linked draws, to compare them." },
    { id: "detailed-balance", term: "Detailed balance", meaning: "Between every two states, as much flows one way as the other. It is enough for a stationary distribution, and it is not needed." },
  ],
  formulas: [
    { name: "One step, and n steps", tex: "\\mu_{n+1} = \\mu_n P, \\qquad \\mu_n = \\mu_0 P^n", says: "μ is a row with the chances of the states, P the transition matrix." },
    { name: "Stationary distribution", tex: "\\pi P = \\pi, \\qquad \\sum_i \\pi_i = 1, \\quad \\pi_i \\ge 0", says: "One step changes nothing." },
    { name: "Share of time and time of return", tex: "\\pi_i = \\frac{1}{m_i}", says: "mᵢ is the average number of steps until a return to i. For an irreducible chain that is positive recurrent, so for every irreducible chain with finitely many states." },
    { name: "Two states", tex: "\\pi_{\\text{storm}} = \\frac{a}{a+b}, \\qquad \\lambda = 1 - a - b", says: "a is the chance that a storm begins, b that it ends. The distance from π shrinks by λ in every step." },
    { name: "Error of a measured share", tex: "\\operatorname{Var} \\approx \\frac{\\pi(1-\\pi)}{n}\\cdot\\frac{1+\\lambda}{1-\\lambda}", says: "For two states and a long record of n steps. The second factor is the price of the link between days." },
    { name: "Detailed balance", tex: "\\pi_i\\,p_{ij} = \\pi_j\\,p_{ji}", says: "If it holds for all pairs and π adds up to 1, then π is stationary." },
  ],
};
