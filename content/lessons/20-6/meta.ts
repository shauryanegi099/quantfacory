import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "groups-in-one-hill", title: "Two groups in one hill", line: "k-means looks for groups and always finds them, also in numbers that have none." },
    { slug: "belief-and-hindsight", title: "Belief and hindsight", line: "A storm begins. The belief of the day needs time to see it. The later one knew it all along." },
    { slug: "moods-in-noise", title: "Moods in pure noise", line: "Returns without any pattern, cut into good and bad spells with hindsight. The backtest looks wonderful." },
  ],
  terms: [
    { id: "k-means", term: "k-means", meaning: "A way to cut data into k groups: give each point to its nearest centre, move each centre to the average of its points, repeat." },
    { id: "hidden-markov-model", term: "Hidden Markov model", meaning: "A Markov chain that nobody sees, and a reading on each day whose chances depend on the state of that day." },
    { id: "filtered-probability", term: "Filtered probability", meaning: "The chance of a hidden state on day t, given the readings up to day t. It can be known on day t." },
    { id: "smoothed-probability", term: "Smoothed probability", meaning: "The chance of a hidden state on day t, given all readings, also the later ones. It cannot be known on day t." },
    { id: "forward-backward", term: "Forward and backward pass", meaning: "Two walks through the data. The first collects what the past says about each day, the second what the future says." },
    { id: "baum-welch", term: "Baum-Welch", meaning: "Fits a hidden Markov model: compute the smoothed probabilities, use them as weights to estimate all numbers again, repeat. The likelihood never falls." },
    { id: "regime", term: "Regime", meaning: "A spell of time in which a market follows the same rules, such as a calm or a stormy one. It is usually not visible, only guessed." },
  ],
  formulas: [
    { name: "k-means", tex: "\\min_{c_1,\\dots,c_k}\\ \\sum_i \\min_j\\, (x_i - c_j)^2", says: "Give each point to its nearest centre, then move each centre to the average of its points. Neither step raises the sum." },
    { name: "Forward pass", tex: "\\alpha_t(j) = \\frac{f_j(y_t)\\sum_i \\alpha_{t-1}(i)\\,p_{ij}}{L_t}", says: "Filtered probability of state j. Lₜ is the sum of the top over j. The sum of log Lₜ over all days is the log-likelihood." },
    { name: "Backward pass", tex: "\\beta_t(i) = \\frac{1}{L_{t+1}}\\sum_j p_{ij}\\,f_j(y_{t+1})\\,\\beta_{t+1}(j), \\qquad \\beta_T = 1", says: "How much better the future readings fit if day t was in state i." },
    { name: "Smoothed probability", tex: "\\gamma_t(i) = \\alpha_t(i)\\,\\beta_t(i)", says: "Uses all readings, also those after day t." },
    { name: "One step of Baum-Welch", tex: "p_{ij}^{\\text{new}} = \\frac{\\sum_t \\xi_t(i,j)}{\\sum_{t<T}\\gamma_t(i)}, \\qquad \\mu_j^{\\text{new}} = \\frac{\\sum_t \\gamma_t(j)\\,y_t}{\\sum_t\\gamma_t(j)}", says: "ξₜ(i, j) is the smoothed chance of i on day t and j on day t+1. The new variance of state j is the weighted average of the squared distances from its new mean." },
  ],
};
