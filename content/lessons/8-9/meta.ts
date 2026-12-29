import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "aim-beside-the-mark", title: "Aim beside the mark", line: "Thirty drones come down in gusty wind. The best rule for steering them does not even try to hit the mark." },
    { slug: "level-that-fits", title: "The level that fits", line: "Slide the price at which you act. At the best one the value touches the payoff without a corner." },
    { slug: "more-years-to-wait", title: "More years to wait", line: "The value of a put grows with the years, and the price at which one should act falls. Both come to rest." },
  ],
  terms: [
    { id: "value-function", term: "Value function", meaning: "The best result that is still possible, for every state and every time left." },
    { id: "dynamic-programming", term: "Dynamic programming", meaning: "Solving a problem of many decisions from the end: the best action now is the best for this step plus the value of what follows." },
    { id: "hjb-equation", term: "Hamilton-Jacobi-Bellman equation (HJB)", meaning: "The equation of the value function when one can steer all the time: the backward equation with the best action inserted at each point." },
    { id: "free-boundary", term: "Free boundary", meaning: "The line between acting and waiting. It is part of the solution and not given in advance." },
    { id: "smooth-fit", term: "Smooth fit", meaning: "At the best level the value meets the payoff with the same slope, without a corner." },
    { id: "feedback-rule", term: "Feedback rule", meaning: "An action that depends on the present state and the time left, and not on a plan made at the start." },
    { id: "verification", term: "Verification", meaning: "Proof that a solution of the equation is the true value: no rule does better, and one rule reaches it." },
    { id: "perpetual-option", term: "Perpetual option", meaning: "An option without a last day." },
  ],
  formulas: [
    { name: "HJB equation (smallest cost)", tex: "\\begin{aligned} &v_t + \\min_u\\bigl\\{u\\,v_x + f(x,u)\\bigr\\} + \\tfrac12\\sigma^2v_{xx} = 0, \\\\ &v(T,x) = g(x) \\end{aligned}", says: "For dX = u dt + σ dB with cost f per unit of time and g at the end. The best action is the u that gives the minimum." },
    { name: "Best steering, square costs", tex: "u^* = -\\frac{x}{k + (T-t)}, \\qquad v = \\frac{x^2}{1+\\frac{T-t}{k}} + \\sigma^2k\\ln\\Bigl(1+\\frac{T-t}{k}\\Bigr)", says: "Pushing costs k u² per unit of time, a miss at the end costs x². The size σ of the luck is not in the rule." },
    { name: "Stop or wait", tex: "\\max\\bigl\\{\\,g - V,\\ \\ rSV' + \\tfrac12\\sigma^2S^2V'' - rV\\,\\bigr\\} = 0", says: "For a payoff g without a last day, under Q. Where the first part is 0 you act, and where the second is 0 you wait." },
    { name: "Perpetual put", tex: "V(S) = (K-L)\\Bigl(\\frac SL\\Bigr)^{-\\gamma}, \\quad \\gamma = \\frac{2r}{\\sigma^2}, \\quad L = \\frac{\\gamma K}{1+\\gamma}", says: "For S ≥ L, with r > 0, no dividends and constant volatility. Act as soon as the price is at L or below." },
  ],
};
