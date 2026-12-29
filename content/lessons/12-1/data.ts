import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A put with strike 100 and three months left has a delta of −0.43. What is the delta of the call with the same strike and expiry, if the share pays no dividend?",
      options: [
        { text: "0.43", why: "The two slopes do not mirror each other. They differ by 1, because the call minus the put moves like the share." },
        { text: "0.57", correct: true, why: "$\\Delta_{\\text{call}} = \\Delta_{\\text{put}} + 1$, from put-call parity." },
        { text: "It depends on the volatility", why: "Each delta does. Their difference is 1 for every volatility." },
      ],
    },
    {
      question: "You sold calls and are delta-neutral. The share rises. What must you do to be delta-neutral again?",
      options: [
        { text: "Buy more shares", correct: true, why: "The delta of the calls has risen, since their gamma is positive. The seller buys after a rise and sells after a fall." },
        { text: "Sell some shares", why: "That is what the owner of the calls does. The seller owes more shares after a rise." },
        { text: "Nothing, because the position is neutral", why: "It was neutral at the old price. The gamma says how far that has changed." },
      ],
    },
    {
      question: "The share is far above the strike, and a call expires tomorrow. What are its delta and its gamma, about?",
      options: [
        { text: "Delta 0.5 and a very large gamma", why: "This is the picture at the strike. Far away from it nothing is open any more." },
        { text: "Delta 1 and a very large gamma", why: "The delta is right. But it stays at 1 when the price moves a little, so the gamma is nearly 0." },
        { text: "Delta 1 and gamma 0", correct: true, why: "The call will nearly surely be used. It already moves like the share, and it will go on doing so." },
      ],
    },
    {
      question: "A desk wants to reduce its gamma. Which trade can do that?",
      options: [
        { text: "Selling shares", why: "A share has the gamma 0. This changes the delta only." },
        { text: "Selling a forward on the share", why: "The value of a forward is a straight line in the share price. It has no bend." },
        { text: "Selling an option", correct: true, why: "Options have a gamma, calls and puts alike. Sold ones count as negative." },
      ],
    },
    {
      question: "The time left of an option at the strike falls from four weeks to one week. What happens to its gamma?",
      options: [
        { text: "It roughly doubles", correct: true, why: "At the strike it grows like one over the root of the time left, and $\\sqrt 4 = 2$." },
        { text: "It becomes about four times as large", why: "The width of the hill shrinks with the root of the time, not with the time itself." },
        { text: "It falls, since less can happen", why: "Less can happen, and so each unit of the share price decides more. The gamma rises at the strike." },
      ],
    },
    {
      question: "A book has a delta of 0 and a gamma of 0 at today's price. What do you know?",
      options: [
        { text: "Its value cannot change", why: "It can still change with time, with volatility and with a larger move of the share." },
        { text: "Its value hardly changes for small moves of the share", correct: true, why: "Slope and bend are gone at this price. At another price both can come back." },
        { text: "It holds no options", why: "Bought and sold options can cancel at one price. A book without options would have a gamma of 0 at every price." },
      ],
    },
  ],
  cards: [
    { id: "12.1/delta", front: "What is delta, in one sentence and as a formula for call and put without dividends?", back: "The slope of the value in the share price, and the number of shares in the copy: $N(d_1)$ for a call, $N(d_1) - 1$ for a put." },
    { id: "12.1/gamma", front: "Give the gamma of a European option in the Black-Scholes model, without dividends.", back: "$\\Gamma = \\dfrac{\\varphi(d_1)}{S\\sigma\\sqrt\\tau}$, the same for call and put. It says by how many shares the copy changes when the price moves by 1." },
    { id: "12.1/expiry", front: "What happens to gamma as expiry comes closer?", back: "At the strike it grows like $0.4/(S\\sigma\\sqrt\\tau)$, without limit. Everywhere else it goes to 0." },
    { id: "12.1/area", front: "Why must the gamma curve get higher when it gets narrower?", back: "Without dividends the delta of a call climbs from 0 to 1, so $\\int_0^\\infty\\Gamma\\,dS = 1$ at every time before expiry." },
    { id: "12.1/book", front: "How do you get the delta and the gamma of a whole book?", back: "Number of contracts times Greek, added up, sold ones negative. A share has delta 1 and gamma 0." },
    { id: "12.1/seller", front: "Which way does a delta-neutral seller of options have to trade?", back: "After a rise they buy, after a fall they sell. The owner does the opposite. This holds for calls and for puts." },
    { id: "12.1/zero", front: "A book has gamma 0 today. What should you still ask?", back: "The gamma at other share prices and at later dates. It cancels at one price and on one day." },
  ],
  model: {
    title: "Delta and gamma of an option book",
    decision: "How many shares to hold against the options, and how soon to look at that number again.",
    equation: "\\Delta = \\sum_i n_i\\,\\frac{\\partial V_i}{\\partial S}, \\qquad \\Gamma = \\sum_i n_i\\,\\frac{\\partial^2 V_i}{\\partial S^2}",
    assumptions: "The value is a smooth curve before expiry (reasonable). The volatility is known (doubtful). No dividends (doubtful). Volatility does not move with the share (false).",
    check: "The average of the slopes gives 0.6368 and 0.0188, and so do differences of averaged prices. The area under the gamma is 1 at each expiry.",
    matters: "The time left and the distance to the strike, together. A week before expiry, 1,000 calls need 144 more shares per unit at the strike and none ten units away.",
    trust: "Both numbers for moves that are small beside a typical move until expiry.",
    doubt: "Them in the last days near a strike, after a jump, and when the volatility moves with the share.",
  },
};
