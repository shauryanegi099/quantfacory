import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Two SABR fits to the same nine quotes have β = 0 and β = 1. Both miss the quotes by 0.08 points. What have you learned about β?",
      options: [
        { text: "That it is about 0.5, the middle of the two", why: "Any β between 0 and 1 would fit as well. A tie does not point at the middle." },
        { text: "Nothing", correct: true, why: "Near the forward a smile shows level, slope and bend. Here each β has a ρ and a ν that give the same three." },
        { text: "That the quotes are too noisy, because clean quotes would give one β", why: "Even without any noise the level, slope and bend are three numbers for four unknowns." },
      ],
    },
    {
      question: "In SABR the smile has a relative slope of $m = -0.5$ at the forward. The forward falls by 2%. What does the volatility at the forward do on average?",
      options: [
        { text: "It rises by about 2% of itself, for example from 20% to 20.4%", correct: true, why: "Twice the slope: $2 \\times (-0.5) \\times (-2\\%) = +2\\%$, relative to the level. β is not needed." },
        { text: "It rises by about 1% of itself", why: "That is one slope, the answer for an option with a *fixed* strike." },
        { text: "It stays, if β = 1", why: "Only if α stays. With β = 1 the slope comes from ρ, and then α rises on average when the price falls." },
      ],
    },
    {
      question: "The formula gives puts at 0.25%, 0.5% and 0.75% with prices 80,114, 140,907 and 199,395. What is wrong?",
      options: [
        { text: "The prices rise with the strike", why: "They must: a put with a higher strike pays more." },
        { text: "The middle one costs more than the average of its neighbours", correct: true, why: "The average is 139,755. Buy the outer two, sell two of the middle one: you receive 2,305 for a contract that never costs you anything." },
        { text: "Nothing, because all three are positive", why: "Each price alone looks normal. The fault shows only in the three together." },
      ],
    },
    {
      question: "The simulated model gives a positive price for the same butterfly. Why can the formula be negative although it belongs to the same model?",
      options: [
        { text: "It is an expansion for a short time and strikes near the forward, and here neither holds", correct: true, why: "It leaves out terms that are small near the forward. At 0.5% after ten years they are not small, and it knows nothing of the paths that end at zero." },
        { text: "The simulation has too few paths", why: "A butterfly price from paths is an average of payoffs that are never negative. With any number of paths it is at least 0." },
        { text: "SABR allows arbitrage", why: "The model has honest paths and a law for the end. The formula is what fails." },
      ],
    },
    {
      question: "You want more bend in a SABR smile, with the same level and the same slope, and β = 1. What do you change?",
      options: [
        { text: "Raise ν and leave ρ", why: "With β = 1 the slope is $\\rho\\nu/2$ in units of volatility. It would get steeper." },
        { text: "Raise ν and bring ρ closer to 0, so that ρν stays the same", correct: true, why: "The product carries the slope, and ν carries the bend." },
        { text: "Raise α", why: "α moves the level of the smile. The bend in units of volatility would even get smaller." },
      ],
    },
    {
      question: "The hedge of a call at 100 is 0.54 with a volatility that never moves. The smile falls to the right with slope −0.10, and the vega is 39.7. What is the hedge if the volatility moves as it does on average in SABR?",
      options: [
        { text: "0.58", why: "This adds the slope. When the price rises, the volatility at this strike *falls* on average, and the call gains less." },
        { text: "0.54", why: "This would be right if the smile were flat." },
        { text: "0.50", correct: true, why: "At a fixed strike the volatility moves by one slope: $39.7 \\times (-0.10)/100 = -0.04$." },
      ],
    },
  ],
  cards: [
    { id: "14.8/model", front: "Write down the SABR model.", back: "$dF = \\alpha F^\\beta\\,dW$, $d\\alpha = \\nu\\alpha\\,dZ$, $dW\\,dZ = \\rho\\,dt$, with $F$ a fair game in the pricing measure." },
    { id: "14.8/knobs", front: "Which SABR number does what to the smile?", back: "α: height. ν: bend. ρ and β: both tilt. So β cannot be read from one smile." },
    { id: "14.8/distance", front: "What is the volatility at strike $K$ for a very short time, in words?", back: "$\\log(K/F)$ divided by the distance from $F$ to $K$, measured in the model's own typical moves." },
    { id: "14.8/twice", front: "In SABR the forward rises by 1%. How does the volatility at the forward move on average? And at a fixed strike?", back: "By $2m$ percent, twice the relative slope of the smile. At a fixed strike near the forward by $m$ percent. β does not matter." },
    { id: "14.8/formula", front: "When may you use Hagan's formula?", back: "Near the forward and for a short time ($\\nu^2T$ well below 1). At low strikes and long times it gives negative butterflies." },
    { id: "14.8/safe", front: "How do you test a fitted smile without knowing the model?", back: "Turn volatilities into prices on a grid of strikes and look at the butterflies. Report the strike from which on all are 0 or more." },
  ],
  model: {
    title: "SABR",
    decision: "How to hedge an option when the smile moves with the price, and down to which strike a fitted smile may be quoted.",
    equation: "\\begin{aligned}dF_t &= \\alpha_tF_t^\\beta\\,dW_t \\\\ d\\alpha_t &= \\nu\\alpha_t\\,dZ_t, \\quad dW_t\\,dZ_t = \\rho\\,dt\\end{aligned}",
    assumptions: "One forward price that is a fair game, no jumps, a size of the moves that nothing pulls back, four constant numbers for one expiry.",
    check: "Prices from the formula against simulated paths for one year, then the butterflies at low strikes.",
    matters: "For prices near the forward: α. For the hedge: whether α moves along. For low strikes: β and the time.",
    trust: "Near the forward and for a short time, and the rule of one slope at a fixed strike.",
    doubt: "Hagan's formula at low strikes and long times, and any β that was \"fitted\" to one smile.",
  },
};
