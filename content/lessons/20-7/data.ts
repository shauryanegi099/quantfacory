import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A network with 10 hinges follows a smooth curve with a largest gap of 1 cent. About how large is the best possible gap with 30 hinges?",
      options: [
        { text: "A third of a cent", why: "This would be the speed next to a corner. On a smooth curve short panels are almost straight, which helps twice." },
        { text: "A ninth of a cent", correct: true, why: "The bound falls with the square of the number of panels: $3^2 = 9$." },
        { text: "Still about a cent, because the examples limit it", why: "The theorem is about what a network can represent. Whether training finds it is another question." },
      ],
    },
    {
      question: "A pricing network has a typical miss of 0.03 on 20,000 new options, drawn from the same box as the examples. What do you know about an option with twice the largest volatility of the box?",
      options: [
        { text: "The miss will be about twice as large", why: "No rule connects the inside with the outside. In the animation the miss jumps from less than a cent to 25." },
        { text: "Nothing", correct: true, why: "The test covers only the box. Outside, the network continues its curves in some way, and nobody has checked it." },
        { text: "The miss will be about 0.03, because the test used new options", why: "New, but from the same range. This is not a test of the outside." },
      ],
    },
    {
      question: "Why must the policy know how many shares it holds now?",
      options: [
        { text: "Because the delta depends on it", why: "The delta depends on the price and the time left, and not on what you hold." },
        { text: "Because the network needs three inputs", why: "A network works with any number of inputs. The reason lies in the costs." },
        { text: "Because the fee depends on the change, so the best next holding does too", correct: true, why: "Without fees the old holding would not matter, and every day the same target would be best." },
      ],
    },
    {
      question: "The fee is a fixed part of the traded amount. What shape does a good hedging rule have?",
      options: [
        { text: "It trades half of the gap to the delta each day", why: "This shape belongs to costs that grow with the square of the trade, as in lesson 19.10. There the first small step is almost free." },
        { text: "It does nothing near the delta, and otherwise goes to the edge of a zone", correct: true, why: "The first small step costs its full fee, and it hardly lowers the risk when the gap is small." },
        { text: "It trades to the delta, but only every few days", why: "A clock trades also when nothing has happened, and waits also when a lot has. A zone reacts to the gap itself." },
      ],
    },
    {
      question: "A hedge is trained on 50 simulated months. Its bill on these months is 3.49, better than any rule you know. What do you do?",
      options: [
        { text: "Test it on new months before you believe it", correct: true, why: "In the lesson the bill on new months was 4.76, worse than the daily delta hedge. The network had learned the 50 months." },
        { text: "Use it, because the bill is the lowest", why: "61 numbers can follow the luck of 50 months. The low bill is the price of that luck." },
        { text: "Train longer to make it even better", why: "Longer training lowers the bill on the same 50 months. It would follow their luck even more closely." },
      ],
    },
    {
      question: "A hedge learned from history does better than the band on the same history. What is the first suspicion?",
      options: [
        { text: "The band was too narrow", why: "Possible, but its one number was chosen on the same data. There is a stronger candidate." },
        { text: "The fees were too low", why: "Both rules pay the same fees. This does not explain a difference." },
        { text: "It holds extra shares because the share happened to rise", correct: true, why: "A drift in the training data is a gain that the policy can use. On other days this is a bet, not a hedge." },
      ],
    },
  ],
  cards: [
    { id: "20.7/panels", front: "How fast does the error of a hinge network fall for a smooth function of one input?", back: "With $n$ hinges at best like $1/n^2$: at most $\\frac18\\ell^2\\max|f''|$ for panels of length $\\ell$. Next to a corner only like $1/n$, unless a post stands on it." },
    { id: "20.7/backprop", front: "Backpropagation for $y = \\tanh(XW + b)v + c$: how do you get the slopes in $W$?", back: "$\\bar Z = (\\bar y\\,v^\\top)\\circ(1 - A^2)$, then $\\bar W = X^\\top\\bar Z$. It is the walk back of reverse mode." },
    { id: "20.7/box", front: "What does a good test inside the training range say about inputs outside of it?", back: "Nothing. Networks from different starts agree inside and disagree outside, and none of them warns you." },
    { id: "20.7/deep-hedging", front: "What is deep hedging?", back: "A network gets the price, the time left and the shares held, and says how many to hold next. It is trained on simulated markets with costs, so that a measure of the final loss is small." },
    { id: "20.7/zone", front: "Fee in proportion to the trade, or cost with its square: which rule belongs to which?", back: "Proportional fee: a zone without trades, otherwise go to its edge. Square: trade a part of the gap every day (lesson 19.10)." },
    { id: "20.7/drift", front: "Why can a hedge that learned from real days be dangerous?", back: "The days have an average gain by luck. The policy uses it and becomes partly a bet. Take the average out before training." },
  ],
  model: {
    title: "A small network as pricer and as hedge",
    decision: "Which prices may come from a fast copy, and how many shares to hold tonight when trading costs money.",
    equation: "y = \\tanh(XW + b)\\,v + c, \\qquad \\bar W = X^\\top\\bigl[(\\bar y\\,v^\\top)\\circ(1 - A^2)\\bigr]",
    assumptions: "The price is smooth away from expiry at the strike (reasonable). Tomorrow's inputs lie in the range of the examples (doubtful). Simulated months are like real ones (false). Average plus one standard deviation is the right measure (doubtful).",
    check: "All slopes agree with small bumps. Prices are compared with the slow method on new options, hedges with no hedge, the daily delta and a band on new months.",
    matters: "The range of the examples, the number of months, and a drift in the training data.",
    trust: "Prices inside the box, after the largest miss has been measured.",
    doubt: "Everything outside the box, slopes that were never checked, and a learned hedge that beats the band by a lot.",
  },
};
