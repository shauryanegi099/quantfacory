import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The share pays no dividend and the firm cannot call the bond. The share has doubled. Should the holder exchange now?",
      options: [
        { text: "Yes, before the share falls again", why: "If it falls, the bond protects the holder. Whoever exchanges gives this protection away." },
        { text: "Only if the volatility is high", why: "High volatility is one more reason to wait, not a reason to exchange." },
        { text: "No, waiting is worth at least as much", correct: true, why: "At the end the holder has the larger of the share and 100. That is never worse than having the share now." },
      ],
    },
    {
      question: "A firm borrows 100 at 0% with a convertible. An ordinary bond would cost it 5.8% a year. What has it saved?",
      options: [
        { text: "5.8% a year", why: "It has sold an option on its shares. The interest it does not pay is the price of that option." },
        { text: "Nothing on average, if all is priced fairly", correct: true, why: "The bond alone is worth 75.5. The buyers paid the other 25 for the right to exchange." },
        { text: "It depends on the interest rate", why: "The rate changes both parts. The point is that something of value was given away." },
      ],
    },
    {
      question: "You hold the convertible, priced with 30% volatility, and hedge with shares daily. Which year is good for you?",
      options: [
        { text: "The share falls slowly and quietly to 60", why: "Direction is hedged. A quiet share loses you money." },
        { text: "The share ends where it began, after wild moves", correct: true, why: "You own the bend of the curve. It earns on each large move, up or down." },
        { text: "The share rises steadily to 100", why: "You gain on the bond and lose the same on the sold shares. Without movement, time costs you money." },
      ],
    },
    {
      question: "Why is the bond floor a weak protection when the share falls?",
      options: [
        { text: "Because the same news makes the firm more likely to fail", correct: true, why: "Share and bond belong to one firm. The floor is a promise of that firm." },
        { text: "Because interest rates rise when shares fall", why: "Sometimes they do, and sometimes they fall. This is not the main reason." },
        { text: "Because the firm may call the bond", why: "Firms call when the share is high. Then the floor does not matter." },
      ],
    },
    {
      question: "Why does the share drift with r + h, and not with r, in the pricing model?",
      options: [
        { text: "Shares of risky firms earn more on average", why: "That may be, but pricing does not use what shares earn on average." },
        { text: "It makes up for the chance of falling to zero", correct: true, why: "Rate h loses everything. Before the failure the share must therefore grow faster, so that the average growth is r." },
        { text: "Because h is a part of the interest rate", why: "h is a rate of failures. It appears beside r, but it means something else." },
      ],
    },
  ],
  cards: [
    { id: "22.5/parts", front: "Of which two parts does a convertible without a call consist?", back: "The bond alone and a call on the shares with the face value as strike: $\\max(F, S_T) = F + (S_T - F)^+$." },
    { id: "22.5/wait", front: "When does the holder of a convertible exchange early?", back: "Without dividends and without a call: never. The bond holds everything the share does, and a protection." },
    { id: "22.5/pde", front: "How does a default rate $h$ enter the pricing equation?", back: "The share drifts with $r + h$, the value is discounted with $r + h$, and $h$ times the payment at default is added." },
    { id: "22.5/hedged", front: "What does a holder earn who hedges with shares?", back: "$\\tfrac12\\Gamma S^2(\\text{realised}^2 - \\sigma^2)$ per year, plus $h$ times what is lost at a default, as long as no default comes." },
    { id: "22.5/floor", front: "Why does the bond floor give way?", back: "A falling share and a rising default rate are two views of the same firm. So the floor falls when you need it." },
    { id: "22.5/call", front: "What happens when the firm calls a convertible whose share is high?", back: "The holder takes the shares, since they are worth more than the call price. The call ends the right to wait." },
  ],
  model: {
    title: "Convertible bond on a grid",
    decision: "What a convertible is worth, and how many shares to sell against it.",
    equation: "V_t + \\tfrac12\\sigma^2S^2V_{SS} + (r+h)SV_S - (r+h)V + hRF = 0",
    assumptions: "The share moves with constant volatility until the firm fails, and then falls to zero (doubtful). The default rate depends on the share price only (doubtful). Holder and firm both act at the best moment (doubtful for the firm).",
    check: "Without defaults it equals a safe bond plus an option, and without the exchange it equals the bond formula with a constant default rate.",
    matters: "Volatility first: five points are worth about three. Then the link between share and credit, when the share is low.",
    trust: "The value and the hedge when the share is near or above the exchange price.",
    doubt: "Everything at low share prices, where the bond is a bet on whether the firm survives.",
  },
};
