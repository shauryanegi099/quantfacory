import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The rate is 5%. What is 1,000 paid for certain in two years worth today?",
      options: [
        { text: "$1{,}000\\,e^{0.10} \\approx 1{,}105$", why: "That is what 1,000 today grows to in two years. Bringing money back to today goes the other way and makes it smaller." },
        { text: "$1{,}000\\,e^{-0.10} \\approx 905$", correct: true, why: "905 in savings grows to 1,000 in two years at 5%. So that is the price of the promise." },
        { text: "$1{,}000 - 50 \\approx 950$", why: "This takes off one year of interest. The money is two years away." },
      ],
    },
    {
      question: "You hold a government bond that will certainly pay everything. Interest rates rise. What happens?",
      options: [
        { text: "Its price falls today, and its payments stay the same", correct: true, why: "New bonds pay more, so yours is only bought at a lower price. If you hold it to the end you still receive exactly what was promised." },
        { text: "Its price rises, because interest is good for lenders", why: "Higher rates are good for new lenders. Your coupon was fixed at the old rate." },
        { text: "Nothing, because there is no risk of default", why: "Default is one risk. The other is that money becomes more expensive while yours is tied up." },
      ],
    },
    {
      question: "Rates rise by one percentage point. Which bond loses the largest share of its price? All cost 100 now.",
      options: [
        { text: "The 2-year bond, because it pays back soonest", why: "It loses the least. Only two years of payments are discounted more strongly." },
        { text: "All lose 1%", why: "The loss is about the duration times the change in the rate, and durations differ a lot." },
        { text: "The 30-year bond", correct: true, why: "Its payments are furthest away, and a payment in $t$ years loses about $t$ percent of its value for each point." },
      ],
    },
    {
      question: "A bond's yearly coupon is higher than one year of interest on its face value at the current rate. Where does its price stand?",
      options: [
        { text: "Below its face value", why: "That is where bonds with a low coupon stand. Here buyers pay extra for the high coupon." },
        { text: "Above its face value", correct: true, why: "At par the coupon equals $N(e^y-1)$. Every bit more of coupon adds to the price." },
        { text: "At its face value, because that is what it pays back", why: "It pays the face value back only at the end. The price also counts the coupons on the way." },
      ],
    },
    {
      question: "An option expires in 7 days. The rate you use for discounting is half a percentage point too high. How bad is that for its price?",
      options: [
        { text: "The price is about 0.5% too low", why: "Half a point is a rate per year. Seven days are about one fiftieth of a year." },
        { text: "The price is about 0.01% too low", correct: true, why: "The error in $e^{-rT}$ is about $0.005 \\times 7/365 = 0.0001$. For short options the rate hardly matters in the discounting." },
        { text: "It has no effect, because discounting is only for bonds", why: "Every payment in the future is discounted. The effect is tiny here and not zero." },
      ],
    },
  ],
  cards: [
    { id: "9.2/discount", front: "What is the discount factor $D(T)$, and why must it be $e^{-rT}$?", back: "The price today of 1 paid for certain at $T$. That amount in savings grows to exactly 1. Any other price leaves free money." },
    { id: "9.2/bond", front: "How do you price a bond?", back: "Bring every payment back to today with its own discount factor, and add them up: $P = \\sum_k A_k e^{-y t_k}$." },
    { id: "9.2/seesaw", front: "Why does the price of a safe bond fall when rates rise?", back: "Its payments are fixed, and new bonds pay more. The price must fall until the old bond is as good a deal as a new one." },
    { id: "9.2/par", front: "When does a bond cost exactly its face value?", back: "When its coupon is $N(e^y - 1)$, one year of interest on the face value. The life of the bond does not matter." },
    { id: "9.2/duration", front: "What are the two meanings of duration?", back: "The average waiting time for the money, weighted by present value. And, for small moves, the percentage the price loses for each point more on the rate." },
    { id: "9.2/convexity", front: "Rates go up or down by two points. Which move changes the price of a bond more?", back: "The move **down**. The price curve is bent, so the gain is larger than the loss." },
    { id: "9.2/hold", front: "\"I hold it to the end, so I cannot lose.\" What is missing?", back: "It is true only if you never need the money earlier. On the way, the price can be far below what you paid." },
  ],
  model: {
    title: "The price of certain payments",
    decision: "Whether to take money now or later, and what to pay for a bond.",
    equation: "P = \\sum_k A_k\\, e^{-r t_k}",
    assumptions: "The payments are certain (reasonable for some governments in their own currency). You can lend and borrow at the same rate (false for private people). One rate fits all dates (false, and the fit shows it).",
    check: "A savings account that starts with the price and pays every coupon ends at exactly zero. A bond with the matching coupon costs 100 for every life.",
    matters: "The rate, and more so the longer you wait for the money.",
    trust: "It for certain payments, with the rate you can really get for that length of time.",
    doubt: "One rate for all lengths. In the synthetic data that missed prices by almost 3 on 100, with a price error of only 0.15.",
  },
};
