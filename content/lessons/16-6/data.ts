import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A Hull-White model gives back all discount factors of today. What do you learn about $\\sigma$?",
      options: [
        { text: "It is close to the true value, or the fit would be worse", why: "The level is computed again for every $\\sigma$, and the fit is perfect each time." },
        { text: "It is an upper limit", why: "The curve sets no limit. Even a very large $\\sigma$ can be met with a suitable level." },
        { text: "Nothing", correct: true, why: "Every $\\sigma$ and every $\\kappa$ meet the same curve. The free function $\\theta(t)$ takes up the difference." },
      ],
    },
    {
      question: "Today's forward curve rises by 0.5 points a year, and the pull is 0.1. How far does the level lie above the forward rate, without the convexity term?",
      options: [
        { text: "0.05 points", why: "This multiplies the slope by the pull. A weak pull needs a longer lead and not a shorter one." },
        { text: "5 points", correct: true, why: "$f'/\\kappa = 0.5/0.1 = 5$. The rate climbs by 0.5 a year only if the gap to the level is 5 points." },
        { text: "0.5 points", why: "That would be right for a pull of 1." },
      ],
    },
    {
      question: "The zero curve has a corner at three years. What happens to $\\theta(t)$ there?",
      options: [
        { text: "It has an infinite spike", correct: true, why: "The corner gives a jump in the forward rate. The level contains the slope of the forward rate, and a jump has no finite slope." },
        { text: "It has a corner, too", why: "One derivative turns a corner into a jump, and the level needs two." },
        { text: "It jumps, and stays finite", why: "The forward rate does that. The level contains one more derivative." },
      ],
    },
    {
      question: "How do you simulate the model on a curve with kinks?",
      options: [
        { text: "With very small time steps for $\\theta(t)$", why: "A grid with small steps can still miss a spike that has no width, or it must handle an enormous value." },
        { text: "Simulate $x$ and add the shift $\\varphi(t)$", correct: true, why: "$\\varphi$ needs only the forward rate and not its slope. All bond prices are then right." },
        { text: "It cannot be done, the curve must be smooth", why: "The model exists for such a curve. Only the formula for the level fails at the kinks." },
      ],
    },
    {
      question: "The level $\\theta(2)$ is 11%, and no forward rate is above 4.4%. What does that mean?",
      options: [
        { text: "The market expects 11% in two years", why: "The expected rate under $Q$ is the shift, close to the forward rate." },
        { text: "The curve must be wrong", why: "It can be a normal curve. A slope of 0.8 points a year and a pull of 0.1 give a lead of 8 points." },
        { text: "The rate has to climb quickly, and the pull is weak", correct: true, why: "The level is the dial that makes the rate climb. It says nothing about where the rate will arrive." },
      ],
    },
    {
      question: "Which observation speaks most strongly against a one-factor model?",
      options: [
        { text: "The estimated pull depends on the distance of the forward rate", correct: true, why: "In the model all distances give the same pull. If they do not, more than one shock is at work." },
        { text: "The level changes with $t$", why: "That is what the model is made for." },
        { text: "The model misses no bond price today", why: "This is built in. It speaks neither for nor against the model." },
      ],
    },
  ],
  cards: [
    { id: "16.6/model", front: "Write the Hull-White model.", back: "$dr = \\kappa(\\theta(t) - r)dt + \\sigma\\,dB$: Vasicek with a level that depends on time. You will also meet $\\theta(t)$ for the product $\\kappa\\theta(t)$." },
    { id: "16.6/level", front: "Which level fits today's curve?", back: "$\\theta(t) = f(t) + \\frac{f'(t)}{\\kappa} + \\frac{\\sigma^2}{2\\kappa^2}(1 - e^{-2\\kappa t})$, with today's forward curve $f$." },
    { id: "16.6/shift", front: "How can you write Hull-White without a derivative of the curve?", back: "$r_t = \\varphi(t) + x_t$ with $\\varphi(t) = f(t) + \\frac12\\sigma^2B(t)^2$ and $dx = -\\kappa x\\,dt + \\sigma\\,dB$, $x_0 = 0$." },
    { id: "16.6/kink", front: "What does a corner in the zero curve do to the Hull-White level?", back: "The forward rate jumps by $T_k\\Delta m$, and the level gets a spike without width and with area $\\Delta f/\\kappa$. A grid misses it." },
    { id: "16.6/later", front: "Hull-White bond price at a later date?", back: "$\\frac{D(T)}{D(t)}e^{B(f(t) - r_t) - C}$ with $B = B(T-t)$ and $C = \\frac{\\sigma^2}{4\\kappa}(1 - e^{-2\\kappa t})B^2$." },
    { id: "16.6/evidence", front: "Why is an exact fit to today's curve no evidence for the model?", back: "It has a free number for each date, so it fits any curve, with any $\\kappa$ and $\\sigma$. Test it on option prices or on the next day's curve." },
  ],
  model: {
    title: "Hull-White",
    decision: "What to charge for an option on a bond, starting from today's true bond prices.",
    equation: "r_t = \\varphi(t) + x_t, \\qquad \\varphi(t) = f(t) + \\tfrac12\\sigma^2B(t)^2",
    assumptions: "Today's curve is known at every date (reasonable, after a choice between the quotes). Later rates are normal with constant luck (doubtful). One source of luck, and a level that never has to be changed (false).",
    check: "All discount factors come back, from the level by integration and from the shift by simulation.",
    matters: "The luck and the pull, which today's curve does not show. For a kinked curve, whether the level or the shift is used.",
    trust: "Prices that depend on today's curve only.",
    doubt: "The perfect fit as evidence, and any contract on the difference between two rates.",
  },
};
