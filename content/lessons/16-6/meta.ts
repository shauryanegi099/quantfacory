import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "kiln-behind-its-plan", title: "A kiln that lags behind its plan", line: "A potter sets the kiln to the temperature that the plan asks for. The kiln never gets there in time." },
    { slug: "through-every-dot", title: "One curve misses, one curve fits", line: "Six quoted dates. The best model with a constant level misses all of them, the other one hits them whatever its luck is." },
    { slug: "kink-becomes-spike", title: "A small kink, a wrong price", line: "Today's curve has a few corners. Follow them into the level of the rate, and into the price of a ten-year bond." },
  ],
  terms: [
    { id: "hull-white-model", term: "Hull-White model", meaning: "The Vasicek model with a level that changes with time, chosen so that the model gives back every discount factor of today." },
    { id: "exact-curve-fit", term: "Exact fit to today's curve", meaning: "A model property: its price for every zero-coupon bond today is the market's discount factor. It says nothing about later prices." },
    { id: "deterministic-shift", term: "Deterministic shift", meaning: "The known part of a random rate, a function of time only. The rate is this shift plus a random part that starts at zero." },
  ],
  formulas: [
    { name: "Hull-White model", tex: "dr = \\kappa\\,(\\theta(t) - r)\\,dt + \\sigma\\,dB", says: "Vasicek with a level that depends on time. You will also meet θ(t) for the product κθ(t)." },
    { name: "Level that fits today's curve", tex: "\\begin{aligned} \\theta(t) &= f(t) + \\frac{f'(t)}{\\kappa} \\\\ &\\quad + \\frac{\\sigma^2}{2\\kappa^2}\\bigl(1 - e^{-2\\kappa t}\\bigr) \\end{aligned}", says: "f is today's forward curve. It must have a slope at t. At a jump of f the level has an infinite spike." },
    { name: "The same model without a slope", tex: "\\begin{aligned} r_t &= \\varphi(t) + x_t, \\quad dx = -\\kappa x\\,dt + \\sigma\\,dB, \\\\ \\varphi(t) &= f(t) + \\tfrac12\\sigma^2 B(t)^2, \\quad x_0 = 0 \\end{aligned}", says: "B(t) = (1 − e^(−κt))/κ. No derivative of the curve is needed." },
    { name: "Bond price at a later date", tex: "\\begin{aligned} P(t,T) &= \\frac{D(T)}{D(t)}\\,e^{B\\,(f(t) - r_t) - C}, \\\\ C &= \\frac{\\sigma^2}{4\\kappa}\\bigl(1 - e^{-2\\kappa t}\\bigr)B^2, \\quad B = B(T - t) \\end{aligned}", says: "Today's forward price, moved by the gap between the short rate and today's forward rate." },
  ],
};
