import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "known-at-six", title: "What the kiosk knows at six", line: "The best column of the file is filled in after the order has gone out. The second best is a signal." },
    { slug: "same-bet-every-day", title: "The same bet every day", line: "Three versions of one rule. In the first, one day in ten carries nearly all of the risk." },
    { slug: "a-cloud-with-money", title: "A cloud with money in it", line: "A correlation of 0.03 cannot be seen in any picture of the data. Added up over years, it can be." },
  ],
  terms: [
    { id: "signal", term: "Signal", meaning: "A number that is known when the order goes out and that is meant to say something about a later return." },
    { id: "z-score", term: "Z-score", meaning: "How unusual a value is: its distance from the usual level, counted in usual moves. For a signal, both must come from the past only." },
    { id: "holding-delay", term: "Delay", meaning: "The number of rows between the data a rule uses and the return it earns. In daily data it is at least one." },
    { id: "test-plan", term: "Test plan", meaning: "A dated note, written before the result is seen, that fixes the formula, the direction, the data, the one test that counts and its limit." },
  ],
  formulas: [
    { name: "Standardised signal", tex: "z_t = \\frac{x_t - m_t}{d_t}, \\qquad m_t, d_t \\text{ from } x_{t-w}, \\dots, x_{t-1}", says: "How unusual today is, measured with the days before today only." },
    { name: "Gain of a rule", tex: "g_{t+1} = h_t\\, r_{t+1}", says: "What is held through day t + 1 was decided with the data of day t." },
    { name: "What a signal is worth", tex: "\\mathbb E[s_t\\, r_{t+1}] = \\rho\\,\\sigma, \\qquad S \\approx \\rho\\sqrt{252}", says: "For a signal with mean 0 and spread 1 that has the correlation ρ with the next return. The second part needs small ρ, signal and return close to jointly normal, and gains that are uncorrelated from day to day." },
    { name: "Today inside its own yardstick", tex: "|z| \\le \\frac{n-1}{\\sqrt n}", says: "The largest possible z-score of a value that is one of the n values it is measured with." },
  ],
};
