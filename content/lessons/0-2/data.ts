import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "An option costs 10.45 and its slope with respect to the stock is 0.64. The stock rises by 2. What is the option worth now, roughly?",
      options: [
        { text: "12.45", why: "This moves the option one for one with the stock, which is a slope of 1. This option takes over only 0.64 of each unit." },
        { text: "11.73", correct: true, why: "Old value plus slope times move: $10.45 + 0.64\\times 2 = 11.73$." },
        { text: "11.09", why: "That is the answer for a rise of 1. The move is 2, so the slope counts twice." },
      ],
    },
    {
      question: "A bond makes one payment in 10 years and costs 67 today. Its yield rises by 0.10 percentage points. How much does it lose?",
      options: [
        { text: "About 0.67", correct: true, why: "The slope is $-T\\,P = -670$ per 1.00 of yield, and the move is 0.0010. So $670\\times0.0010 = 0.67$." },
        { text: "About 6.7", why: "This uses a move of 0.01, a full percentage point. A tenth of a point is 0.0010." },
        { text: "About 0.10", why: "This assumes the price moves as much as the yield. The payment is ten years away, so the change of rate bites ten times." },
      ],
    },
    {
      question: "An option moves 0.6 for each unit of a stock. The stock moves 1.5 for each point of an index. How much does the option move per index point?",
      options: [
        { text: "2.1", why: "Sensitivities in a chain do not add. One index point moves the stock by 1.5, and each of those units moves the option by 0.6." },
        { text: "0.4", why: "This divides one by the other. The second link acts on the result of the first, so they multiply." },
        { text: "0.9", correct: true, why: "This is the chain rule: $0.6 \\times 1.5 = 0.9$." },
      ],
    },
    {
      question: "On its last day, a call with strike 100 pays $\\max(S-100, 0)$. What is the slope at $S = 100$?",
      options: [
        { text: "0.5, halfway between 0 and 1", why: "Averaging the two sides gives a number, but no straight line fits the curve there. Zooming in does not help: the corner stays." },
        { text: "It has none", correct: true, why: "The slope is 0 just below 100 and 1 just above. A derivative needs both sides to agree." },
        { text: "1, because the option is about to pay", why: "That is the slope above 100 only. A small fall changes nothing, so below 100 the slope is 0." },
      ],
    },
    {
      question: "A café makes the most profit when a coffee costs 4.00. It raises the price to 4.05. What happens to the profit?",
      options: [
        { text: "Almost nothing", correct: true, why: "At a smooth maximum the slope is zero, so a small step changes almost nothing. A large step does." },
        { text: "It falls by about 1.25%, like the price rise", why: "The size of the step does not decide the size of the effect. The slope does, and at the top it is zero." },
        { text: "It rises a little, because each coffee brings in more", why: "Each coffee does bring in more, and fewer are sold. At the best price those two effects cancel exactly." },
      ],
    },
    {
      question: "You sold 1,000 calls with a slope of 0.64 and bought 640 shares. The stock jumps from 100 to 120. What happens?",
      options: [
        { text: "Nothing, the position is hedged", why: "It is hedged against small moves. On the way to 120 the slope grew towards 1, and 640 shares were no longer enough." },
        { text: "You gain, because you own shares", why: "The shares gain 12,800, but the calls you sold gain more than that, and that is your loss." },
        { text: "You lose about 2,900", correct: true, why: "The calls rise by 15.72 each and the shares cover only 12.80 of it. The slope at 100 says nothing certain about 120." },
      ],
    },
  ],
  cards: [
    { id: "0.2/definition", front: "What is the derivative $f'(x)$, in a formula and in words?", back: "$f'(x) = \\lim_{h\\to0}\\frac{f(x+h)-f(x)}{h}$. How much the output changes per unit of input, right at $x$." },
    { id: "0.2/small-move", front: "How do you use a derivative to predict the effect of a small move $h$?", back: "$f(x+h) \\approx f(x) + f'(x)\\,h$. Old value plus slope times move." },
    { id: "0.2/chain", front: "What does the chain rule say about $f(g(x))$?", back: "Sensitivities multiply: $f'(g(x))\\,g'(x)$." },
    { id: "0.2/exp-log", front: "What are the derivatives of $e^x$ and of $\\log x$?", back: "$e^x$ and $1/x$. The second needs $x > 0$." },
    { id: "0.2/bond", front: "How much does a zero-coupon bond with price $P$ and maturity $T$ lose per basis point of yield?", back: "About $T \\times P \\times 0.0001$, because $dP/dy = -T\\,P$." },
    { id: "0.2/delta", front: "What is the delta of an option, and what does a trader do with it?", back: "The slope of its price with respect to the stock. Someone who sold one option holds **delta shares** to cancel small moves." },
    { id: "0.2/corner", front: "Where does a function have no derivative? Give two examples.", back: "Where the two sides disagree, such as the **corner** of an option payoff at the strike, or everywhere on a path that is **rough at every scale**." },
  ],
  model: {
    title: "How a bond price reacts to its yield",
    decision: "How many short bonds to sell so that a rise in rates does not hurt a long one.",
    equation: "P(y) = \\sum_{t=1}^{T} c\\,e^{-yt} + 100\\,e^{-yT}, \\qquad \\Delta P \\approx P'(y)\\,\\Delta y",
    assumptions: "One yield discounts every payment (doubtful). The yields of both bonds move by the same amount (doubtful). Moves are small (reasonable for a day). The issuer always pays (doubtful).",
    check: "For a bond with one payment the slope is exactly −T times the price, and the code is within 0.001 of it.",
    matters: "The maturity, by far. Coupon and yield change the slope much less.",
    trust: "The slope for a normal day's move of a few basis points.",
    doubt: "The slope after a move of a whole percentage point, or when short and long yields move apart.",
  },
};
