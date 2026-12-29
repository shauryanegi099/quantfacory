import { NEW_FORMULAS } from "./generated/lists";

export interface Formula {
  name: string;
  tex: string;
  says: string;
  lesson: string;
}

const FIRST: Formula[] = [
  { name: "Law of large numbers", tex: "\\bar X_n = \\frac1n\\sum_{i=1}^n X_i \\;\\longrightarrow\\; \\mathbb E[X]", says: "The average of many independent draws settles on the mean. Needs a finite mean.", lesson: "2.13" },
  { name: "Standard error of an average", tex: "\\operatorname{SE}(\\bar X_n) = \\frac{\\sigma}{\\sqrt n}", says: "Typical error of an average of n independent draws. Needs a finite variance.", lesson: "2.13" },
  { name: "Chebyshev's inequality", tex: "\\mathbb P(|X-\\mu|\\ge\\varepsilon) \\le \\frac{\\sigma^2}{\\varepsilon^2}", says: "A cap on how often anything lands far from its mean, whatever its shape.", lesson: "2.12" },
  { name: "95% range for an average", tex: "\\bar X_n \\pm 1.96\\,\\frac{\\hat\\sigma}{\\sqrt n}", says: "Quote this with every simulated price. Relies on the central limit theorem.", lesson: "2.14" },
  { name: "Paths needed for a given error", tex: "n = \\left(\\frac{1.96\\,\\sigma}{\\text{error}}\\right)^2", says: "Half the error costs four times the paths.", lesson: "2.13" },
  { name: "Stock price at expiry under Q", tex: "S_T = S_0\\, e^{(r-\\sigma^2/2)T + \\sigma\\sqrt T\\,Z}", says: "Geometric Brownian motion in one step. Z is a standard normal draw.", lesson: "8.2" },
  { name: "Rescaled coin flips", tex: "W_n(t) = \\frac{S_{\\lfloor nt\\rfloor}}{\\sqrt n} \\;\\Rightarrow\\; B(t)", says: "Shrink the steps of a fair walk by √n and it turns into Brownian motion.", lesson: "6.1" },
  { name: "Quadratic variation", tex: "\\sum_i \\bigl(B_{t_{i+1}}-B_{t_i}\\bigr)^2 \\;\\longrightarrow\\; t", says: "Squared moves of a Brownian path add up to the time elapsed.", lesson: "6.4" },
  { name: "Itô's lemma", tex: "df(B_t) = f'(B_t)\\,dB_t + \\tfrac12 f''(B_t)\\,dt", says: "The chain rule with the extra term that squared moves leave behind.", lesson: "7.4" },
  { name: "Put-call parity on a forward", tex: "C - P = D\\,(F-K)", says: "Links a call and a put at the same strike. D is the discount factor.", lesson: "9.7" },
];

const known = new Set(FIRST.map((f) => f.name));
/** The first formulas, and those the lessons add in their meta.ts. */
export const FORMULAS: Formula[] = [...FIRST, ...NEW_FORMULAS.filter((f) => !known.has(f.name) && known.add(f.name))];
