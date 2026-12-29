import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "straight-panels", title: "Straight panels, curved path", line: "A fence of straight panels follows a curved path. Ten times the panels leave a hundredth of the gap." },
    { slug: "outside-the-box", title: "Outside the box", line: "Four networks learn the same prices. Where they had examples they agree, and beyond that they invent." },
    { slug: "hedge-learns-to-wait", title: "A hedge learns to wait", line: "A policy that has only seen made-up months and their bills finds out by itself that small trades are not worth their fee." },
  ],
  terms: [
    { id: "neural-network", term: "Neural network", meaning: "A function built from many simple pieces: weighted sums, each bent by a fixed curve, added up again. The weights are found from examples." },
    { id: "hidden-layer", term: "Hidden layer", meaning: "The bent sums between the inputs and the output of a network. Each one is called a unit." },
    { id: "hinge", term: "Hinge", meaning: "The function $\\max(0, x)$: flat, then a straight slope. Networks with hinges are made of straight pieces. Also called ReLU." },
    { id: "backpropagation", term: "Backpropagation", meaning: "Reverse mode for a network: one walk back from the loss gives the slopes in all weights." },
    { id: "deep-hedging", term: "Deep hedging", meaning: "Finding a hedge by training a network on simulated markets with costs, so that a chosen measure of the final loss is small." },
    { id: "policy", term: "Policy", meaning: "A rule that says what to do in each state, such as how many shares to hold, given the price, the time left and the shares held now." },
  ],
  formulas: [
    { name: "Network with one hidden layer", tex: "y = \\sum_{u=1}^m v_u\\,h\\Bigl(\\sum_d x_d W_{du} + b_u\\Bigr) + c", says: "h is a fixed bend such as tanh. With d inputs and m units there are (d + 2)m + 1 numbers." },
    { name: "Error of straight panels", tex: "\\max\\,\\lvert f - g\\rvert \\le \\tfrac18\\,h^2\\max\\,\\lvert f''\\rvert", says: "For a function with a continuous second derivative and panels of length h. A network with one hinge per panel can do this." },
    { name: "Backpropagation", tex: "\\bar Z = (\\bar y\\,v^\\top)\\circ(1 - A^2), \\quad \\bar W = X^\\top\\bar Z", says: "For tanh units. A bar means: slope of the loss in this quantity. The circle multiplies entry by entry." },
    { name: "One trade with a proportional fee", tex: "H = \\min\\bigl(\\max(H_0,\\ D - \\tfrac{cS}{\\kappa}),\\ D + \\tfrac{cS}{\\kappa}\\bigr)", says: "Best holding if a distance from D costs κ/2 times its square and each traded share costs cS. Near D you do nothing." },
  ],
};
