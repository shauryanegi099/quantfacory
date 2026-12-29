import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The future for delivery in six months costs much more than the spot price, more than interest and storage explain. The goods can be stored. What follows?",
      options: [
        { text: "Buy the goods, store them, sell the future: a sure gain", correct: true, why: "This is the cash and carry trade of lesson 9.4. It puts a ceiling on the futures price." },
        { text: "Nothing, the market expects a higher price", why: "Expectation does not matter here. The trade earns the difference in every future." },
        { text: "Sell the goods and buy the future", why: "That is the trade for a futures price that is too low, and it needs goods that you already hold." },
      ],
    },
    {
      question: "The future costs far less than the spot price. Why does no arbitrage close this gap?",
      options: [
        { text: "Because futures are not traded enough", why: "The gap also stays in markets with heavy trading." },
        { text: "Because you would need to borrow goods, and those who hold them want to keep them", correct: true, why: "Having the goods now has a value of its own: the convenience yield. Nobody can carry goods back from the future." },
        { text: "Because interest is negative", why: "Interest is far too small to explain it." },
      ],
    },
    {
      question: "The log of a spot price returns to its usual level, and half of a gap is gone after seven months. The spot price falls by 30%. What does the two-year price do?",
      options: [
        { text: "It falls by 30% too", why: "That would be true for a share, where a shock is for ever." },
        { text: "It falls by a few percent", correct: true, why: "After two years about 9% of the shock is left." },
        { text: "It rises, to make up for the fall", why: "The gap closes, but from below. The two-year price still holds what is left of the fall." },
      ],
    },
    {
      question: "You promised to deliver 100,000 units in two years. You buy 100,000 futures for next month as a hedge. What is wrong?",
      options: [
        { text: "Nothing, the amounts match", why: "The amounts match and the moves do not. The near future moves about seven times as much." },
        { text: "The hedge is too large by far", correct: true, why: "In our example 13,100 near futures move like the promise. The rest is a bet on the price of next month." },
        { text: "The hedge is too small, because two years are longer than one month", why: "The longer time makes the promise calmer, not wilder." },
      ],
    },
    {
      question: "Why is a power plant that costs more to run than the average price of power worth something?",
      options: [
        { text: "Because the average price will rise", why: "It may, but the plant has a value without that." },
        { text: "Because it is an option on each hour, and some hours are extremely dear", correct: true, why: "It runs only when that pays. The average of the gains is far from the gain at the average price." },
        { text: "Because it can store power", why: "It cannot. That is why the price of a single hour can jump so far." },
      ],
    },
  ],
  cards: [
    { id: "22.2/ceiling", front: "Which limit does storage put on a futures price, and why only one?", back: "A ceiling: spot plus interest plus storage. You can carry goods into the future, but not back from it." },
    { id: "22.2/convenience", front: "What is a convenience yield?", back: "The yearly value of having the goods at hand. $F = S\\,e^{(r+c-y)T}$. It is large when stores are nearly empty." },
    { id: "22.2/samuelson", front: "What is the Samuelson effect, and what is its formula with a pull $\\kappa$?", back: "A future moves more as delivery comes closer: $\\sigma_F = \\sigma e^{-\\kappa(T-t)}$." },
    { id: "22.2/hedge", front: "How many near futures (delivery $T_1$) move like one unit for delivery $T_2$?", back: "$\\dfrac{F(T_2)}{F(T_1)}\\,e^{-\\kappa(T_2 - T_1)}$ in the model with one source of luck." },
    { id: "22.2/spikes", front: "Why does the price of power have spikes?", back: "Power can hardly be stored, so it must be made in the hour in which it is used. There is no tank to stop a rise." },
    { id: "22.2/store", front: "What kind of option is a gas store?", back: "An option on differences between months: buy where the curve is low, sell where it is high, within limits on speed and size." },
  ],
  model: {
    title: "Futures curve of a price that returns",
    decision: "How many near futures to hold against a promise to deliver in two years.",
    equation: "\\sigma_F(t,T) = \\sigma\\,e^{-\\kappa(T-t)}",
    assumptions: "One source of luck moves the whole curve (doubtful). The usual level stays where it is (doubtful). The pull is the same at high and at low prices (doubtful when the store is empty).",
    check: "The average of 500,000 simulated prices meets the formula. In the model the hedge leaves almost nothing of the weekly risk.",
    matters: "The pull. Between 0.3 and 3 it moves the hedge from 0.7 futures for each unit to almost none.",
    trust: "That a near future moves much more than a far one, and that one for one is far too much.",
    doubt: "The volatility of the far end. A slow second kind of luck decides there, and the model does not have it.",
  },
};
