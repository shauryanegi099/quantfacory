import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A firm owes 70, due in a year. On that day it turns out to be worth 55. What do shareholders and lenders get?",
      options: [
        { text: "Shareholders lose 15, lenders get 70", why: "Shareholders do not have to pay in. They can lose their shares and no more." },
        { text: "Shareholders get 0, lenders get 55", correct: true, why: "The lenders take the firm. It is worth less than the debt, so they lose 15." },
        { text: "Both share the loss, half and half", why: "Lenders come first. Shareholders get only what is left after the debt, and here nothing is left." },
      ],
    },
    {
      question: "The value of the firm becomes more uncertain, while its value today stays the same. What happens in this model?",
      options: [
        { text: "Shares and debt both lose value", why: "They add up to the value of the firm, and that has not changed. One can only gain what the other loses." },
        { text: "The shares gain and the debt loses", correct: true, why: "The shares are a call, and a call gains when its underlying becomes more uncertain. The debt has the opposite position." },
        { text: "The shares lose and the debt gains", why: "It is the other way round. Shareholders keep the good outcomes, and lenders carry the bad ones." },
      ],
    },
    {
      question: "Two firms do the same business, with the same volatility of 25%. One has no debt, the other a lot. Whose shares are more volatile?",
      options: [
        { text: "Those of the firm with debt", correct: true, why: "$\\sigma_E = \\frac VE\\,\\frac{\\partial E}{\\partial V}\\,\\sigma_V$. The shares are a small part of the firm and take most of each move." },
        { text: "Both the same, since the business is the same", why: "That is true for the firms, not for the shares. The debt puts almost all of the risk on a smaller part of the firm." },
        { text: "Those of the firm without debt", why: "Without debt the shares are the firm, and their volatility is 25%. With debt it is higher." },
      ],
    },
    {
      question: "In Merton's model of the firm, what happens to the credit spread of a sound firm as the debt becomes due in ever fewer days?",
      options: [
        { text: "It goes to a constant above zero", why: "That happens when defaults can come suddenly, as with a hazard rate. Here the firm's value moves continuously." },
        { text: "It grows without limit", why: "That happens for a firm that is worth less than its debt already. A sound firm cannot fall below its debt within no time." },
        { text: "It goes to zero, very fast", correct: true, why: "A continuous path needs time to fall. The chance falls like $e^{-c/T}$, much faster than $T$ itself." },
      ],
    },
    {
      question: "Now the firm defaults as soon as its value touches the debt, on any day. What does this change?",
      options: [
        { text: "More defaults, but short spreads still go to zero", correct: true, why: "Touching is about twice as likely as ending below. But for a very short time both chances vanish, since the path is still continuous." },
        { text: "Short spreads stay well above zero", why: "For that the default has to come as a surprise. A continuous path that everybody sees gives a warning." },
        { text: "Fewer defaults, because the firm can recover later", why: "It is the other way round. A firm that touches the line and would have recovered now counts as a default." },
      ],
    },
  ],
  cards: [
    { id: "17.3/call", front: "Why are shares a call option?", back: "At the due date $T$ the shareholders get $\\max(V_T - F, 0)$: what the firm is worth above its debt $F$, and never less than zero. The strike is the debt." },
    { id: "17.3/debt", front: "Which option have lenders sold?", back: "They get $\\min(V_T, F) = F - \\max(F - V_T, 0)$. That is safe debt **minus a put** on the firm. The credit spread pays for the put." },
    { id: "17.3/vol", front: "How does the volatility of the shares depend on that of the firm?", back: "$\\sigma_E = \\frac VE\\,\\frac{\\partial E}{\\partial V}\\,\\sigma_V \\ge \\sigma_V$. In the example a firm at 25% with a debt of 70 on a value of 100 has shares at 50%." },
    { id: "17.3/dd", front: "What is the distance to default?", back: "The number of standard deviations between the average of $\\log V_T$ and $\\log F$. With the real growth rate it gives a real chance of default, with the interest rate one in prices." },
    { id: "17.3/short", front: "Why do short credit spreads vanish in this model?", back: "The firm is worth more than its debt, its value is known, and it moves continuously. To fall by a fixed amount in a short time $T$ has a chance of about $e^{-c/T}$. Divided by $T$ this still goes to zero." },
    { id: "17.3/repair", front: "What does default at first passage repair, and what not?", back: "It lets the firm fail before the due date, and raises the chance to fail. It does **not** give positive spreads for very short debt. For that you need sudden falls, or a value that lenders do not see exactly." },
  ],
  model: {
    title: "Merton's model of the firm",
    decision: "What spread to ask from a firm with a given debt, and how to hedge its debt with its shares.",
    equation: "E_T = \\max(V_T - F, 0), \\quad D_T = \\min(V_T, F), \\quad dV = rV\\,dt + \\sigma_V V\\,dW^{\\mathbb Q}",
    assumptions: "The value of the firm can be seen and traded (false). It moves continuously, with a constant volatility (false). All debt is due on one day (false). A default costs nothing (false).",
    check: "Equity and debt add up to the firm, 200,000 simulated futures give the same debt value, and the volatility of the shares agrees with the rule.",
    matters: "The debt compared with the value of the firm, and the volatility of the firm.",
    trust: "Its directions: who gains from risk, and why shares become more restless when the firm loses value.",
    doubt: "Its spreads for loans of less than about a year, which are far too low.",
  },
};
