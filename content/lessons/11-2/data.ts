import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A trader holds 0.64 shares and a loan. The share rises and they buy 0.08 more shares at 105. The strategy is self-financing. What happens to its value at the moment of the purchase?",
      options: [
        { text: "It rises by 8.40, the worth of the new shares", why: "The shares are worth 8.40 more, but they were paid for. The loan has grown by the same 8.40." },
        { text: "It falls by 8.40, the price paid", why: "The money left the bank account, and shares worth just as much came in." },
        { text: "It does not change", correct: true, why: "One thing was swapped for another at its market price. The value moves only when prices move." },
      ],
    },
    {
      question: "Itô's lemma puts the term $\\mu S\\,V_S\\,dt$ into the change of the option. Why is there no $\\mu$ in the final equation?",
      options: [
        { text: "The shares held against the option carry the same term, and it cancels", correct: true, why: "The hedge of $V_S$ shares removes $V_S\\,dS$ as a whole, the random part and the growth part together." },
        { text: "Over a short time $dt$, the growth is too small to matter", why: "The clock term and the bend term are of the same size $dt$, and they stay. The growth term is not smaller, it is hedged away." },
        { text: "The model assumes that shares grow at the rate $r$", why: "The model lets $\\mu$ be any constant. That it does not matter is a result of the hedge and not an assumption." },
      ],
    },
    {
      question: "A call was priced with a volatility of 20%, so a typical day is 1.26%. You are the hedged buyer. Today the share fell by 0.5%. What is your result for the day?",
      options: [
        { text: "A gain, because every move earns on the bend", why: "The bend earns something, but less than the clock takes. The break-even move is 1.26%." },
        { text: "A small loss", correct: true, why: "The move was smaller than a typical day. The bend earned about a sixth of what the clock took." },
        { text: "A loss, because a call loses when the share falls", why: "That part is hedged away: the shares sold short gained what the call lost through its slope." },
      ],
    },
    {
      question: "What is different when you price a put with the Black-Scholes equation and not a call?",
      options: [
        { text: "The sign of the bend term", why: "The equation is the same for every claim on the share. A put bends upwards too, just like a call." },
        { text: "The interest rate has to be left out", why: "The interest term belongs to the hedge, and a put needs a hedge as well: shares sold short and money in the bank." },
        { text: "Only the values at expiry", correct: true, why: "The equation says how values change on the way back. The payoff says where they start." },
      ],
    },
    {
      question: "Which event destroys the step \"the random parts cancel\"?",
      options: [
        { text: "The share grows much faster than expected", why: "Growth is in the option and in the shares alike, so the hedge removes it." },
        { text: "The share price jumps by 10% between two trades", correct: true, why: "The slope is right only for small moves. After a jump the curve has bent away from its tangent, and Itô's lemma in this form does not hold." },
        { text: "The interest rate is higher than the growth of the share", why: "Both are constants of the model and may have any size. Nothing in the cancelling depends on them." },
      ],
    },
    {
      question: "For 1,000 calls at 100, theta says that time takes 25.5 a day. The hedged buyer loses only 14.9 on a day without a move. Where does the difference come from?",
      options: [
        { text: "The buyer earns interest on the shares sold short", correct: true, why: "The short sale brings in 63.7 per call and the call costs 10.45. The other 53.2 is in the bank and earns 10.6 a day for 1,000 calls." },
        { text: "Theta is a yearly number and was converted wrongly", why: "$6.414 \\times 1{,}000/252$ is 25.5, so the conversion is right. Theta counts the option alone, without the hedge." },
        { text: "The bend earns the difference", why: "Without a move the bend earns nothing. The bend is what the buyer waits for." },
      ],
    },
  ],
  cards: [
    { id: "11.2/self-financing", front: "What does self-financing mean, in words and as a formula?", back: "After the start, no money comes in or goes out. The value changes only through prices: $d\\Pi = \\varphi\\,dS + \\psi\\,dM$." },
    { id: "11.2/riskless", front: "What exactly does \"riskless\" mean in the hedging argument, and what follows?", back: "Over the next moment the value has no $dB$ term. If the position is also self-financing and there is no arbitrage, it must earn the bank rate $r$." },
    { id: "11.2/equation", front: "Write down the Black-Scholes equation and say each term in words.", back: "$V_t + \\frac12\\sigma^2S^2V_{SS} = r(V - SV_S)$. What the clock takes, plus what the bend earns, is the interest on the money tied up." },
    { id: "11.2/mu", front: "Why does the growth rate $\\mu$ drop out?", back: "The hedge holds $V_S$ shares, which removes $V_S\\,dS$ as a whole. The growth is inside $dS$ and goes with it." },
    { id: "11.2/break-even", front: "By how much must the share move in a day for a hedged buyer to break even?", back: "By one daily standard deviation, $S\\sigma\\sqrt{1/252}$. At 100 and 20% that is 1.26. (To second order, and with the volatility that is in the price.)" },
    { id: "11.2/payoff", front: "The equation is the same for a call and a put. What makes the prices different?", back: "The values at expiry. The payoff is the starting line, and the equation carries it back to today." },
    { id: "11.2/copy", front: "How do you turn a solution of the equation into a trading plan?", back: "Start with $V(S_0,0)$ and hold $V_S(S_t,t)$ shares at every moment, the rest in the bank. In the model the account is worth $V(S_t,t)$ all the way to the payoff." },
  ],
  model: {
    title: "The Black-Scholes equation",
    decision: "What to charge for a claim on a share, and how many shares to hold against it at each moment.",
    equation: "V_t + \\tfrac12\\sigma^2S^2V_{SS} + rSV_S - rV = 0, \\qquad V(S,T) = \\text{payoff}(S)",
    assumptions: "No arbitrage (reasonable). One rate for lending and borrowing (doubtful). Trading at every moment and without fees (doubtful). Known constant volatility and no jumps (false).",
    check: "Solved on a grid, the call is 0.002 from 10.4506 and the put 0.002 from 5.5735. The share and a certain payment come out exactly. Hedged sellers end at 0.00 on average, with a spread of 0.41.",
    matters: "The volatility. With 25% instead of 20%, a hedged seller loses 1.89 on average. A growth of 25% changes nothing, and fewer swaps change only the spread.",
    trust: "It for payoffs that depend on one share price at one date, when the hedge can be adjusted daily and the volatility is known well.",
    doubt: "It when prices jump, when the volatility itself is random, and near expiry close to the strike, where the right number of shares changes very fast.",
  },
};
