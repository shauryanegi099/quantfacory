import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "who-gets-the-boat", title: "Who gets the boat?", line: "The lender gets the smaller of loan and boat. The owner holds a call, and gains when the boat's price becomes more uncertain." },
    { slug: "shares-feel-it-more", title: "The shares feel it more", line: "The firm's volatility is constant. The volatility of its shares is about twice as high, and it climbs when the firm loses value." },
    { slug: "shorter-loans", title: "Shorter and shorter loans", line: "As a loan gets shorter, a sound firm with a continuous value becomes perfectly safe. Only sudden blows keep some danger." },
  ],
  terms: [
    { id: "structural-model", term: "Structural model", meaning: "A model of default that describes what the firm owns and owes. The firm defaults when its value is too small for its debt." },
    { id: "firm-value", term: "Value of the firm", meaning: "What everything the firm owns is worth. It is divided between those who lent it money and its shareholders." },
    { id: "limited-liability", term: "Limited liability", meaning: "Shareholders can lose what they paid for their shares and not more. The debts of the firm are not their debts." },
    { id: "distance-to-default", term: "Distance to default", meaning: "How many standard deviations the value of the firm would have to fall short of its average to end below the debt." },
    { id: "first-passage-default", term: "First-passage model", meaning: "A structural model in which the firm defaults as soon as its value touches a lower limit, and not only on the day the debt is due." },
  ],
  formulas: [
    { name: "Equity is a call on the firm", tex: "E_T = \\max(V_T - F,\\,0), \\qquad D_T = \\min(V_T,\\,F)", says: "V is the value of the firm and F its debt, due in one payment at T." },
    { name: "Price of the equity", tex: "E = V\\,N(d_1) - Fe^{-rT}N(d_2)", says: "The formula of lesson 11.5, with the firm in place of the share and the debt in place of the strike." },
    { name: "Volatility of the shares", tex: "\\sigma_E = \\frac{V}{E}\\,\\frac{\\partial E}{\\partial V}\\,\\sigma_V", says: "Never smaller than the volatility of the firm, and larger the more debt there is." },
    { name: "Distance to default", tex: "\\mathrm{DD} = \\frac{\\log(V/F) + (\\mu - \\frac12\\sigma_V^2)\\,T}{\\sigma_V\\sqrt T}", says: "With the real growth rate μ. In this model the real chance of default is N(−DD)." },
  ],
};
