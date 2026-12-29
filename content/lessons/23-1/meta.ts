import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "a-walker-who-compares", title: "A walker who compares", line: "It sees only two heights at a time, and still it spends the right share of its life at every place." },
    { slug: "three-sizes-of-step", title: "How long should a step be?", line: "Tiny steps are nearly all accepted and lead nowhere. Huge steps are nearly all refused. The best walk is refused more than half of the time." },
    { slug: "a-cloud-and-not-a-point", title: "A cloud and not a point", line: "The walk ends in a cloud of parameters that all fit the data. Each of them has its own worst day." },
  ],
  terms: [
    { id: "mcmc", term: "Markov chain Monte Carlo", meaning: "Drawing from a distribution by a random walk that has this distribution as its stationary one." },
    { id: "metropolis-rule", term: "Metropolis rule", meaning: "Propose a move at random. Accept it with a chance equal to the ratio of the new height to the old one, and always if the new place is higher." },
    { id: "acceptance-rate", term: "Acceptance rate", meaning: "The share of proposed moves that the walk takes." },
    { id: "warm-up", term: "Warm-up", meaning: "The first part of a random walk, which still remembers where it started. It is thrown away." },
    { id: "effective-sample-size", term: "Effective sample size", meaning: "How many independent draws would give the same error as the walk." },
    { id: "gibbs-sampling", term: "Gibbs sampling", meaning: "A walk that draws one parameter at a time from its distribution given all the others. No move is refused." },
  ],
  formulas: [
    { name: "Metropolis rule", tex: "\\alpha = \\min\\!\\left(1, \\frac{\\pi(y)}{\\pi(x)}\\right)", says: "The chance to accept a move from x to y, if moves there and back are proposed equally often. Constants cancel." },
    { name: "Effective sample size", tex: "n_{\\text{eff}} = \\frac{n}{1 + 2\\sum_{k\\ge1}\\rho_k}", says: "ρ_k is the correlation between places that are k steps apart." },
    { name: "Error of an average", tex: "\\text{error} = \\frac{s}{\\sqrt{n_{\\text{eff}}}}", says: "s is the standard deviation of the draws. Use the effective number, not the number of steps." },
  ],
};
