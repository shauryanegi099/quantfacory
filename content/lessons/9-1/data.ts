import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The best buyer offers 49.90, the best seller asks 50.10, and the last trade was at 50.10. You sell 10 shares with a market order. What price do you get?",
      options: [
        { text: "50.10, the last price", why: "The last price is history. Whoever bought at 50.10 has their shares and is gone." },
        { text: "50.00, the middle", why: "The middle is a good guess of the value, but nobody is waiting there. You trade with orders that exist." },
        { text: "49.90, the best buyer's price", correct: true, why: "A market order trades at once with the best waiting order on the other side. For a seller that is the highest bid." },
      ],
    },
    {
      question: "What do you give up when you send a limit order instead of a market order?",
      options: [
        { text: "The certainty that you will trade", correct: true, why: "A limit order never gets a worse price than its limit. In return it may wait, and the price may run away without you." },
        { text: "The certainty about the worst price", why: "It is the other way round. The limit is a promise about the price, and a market order has none." },
        { text: "Your place in the queue", why: "Limit orders are what the queue is made of. A market order never waits in it." },
      ],
    },
    {
      question: "The spread is 0.02. You buy 5,000 shares and sell them again at once, before anybody changes a waiting order. What is certain about your loss?",
      options: [
        { text: "It is exactly 100", why: "That holds only if 5,000 shares wait at the best price on both sides. Otherwise the later shares trade at worse prices." },
        { text: "It is at least 100", correct: true, why: "$0.02 \\times 5{,}000 = 100$ is the smallest possible loss. How much more it is depends on the depth of the book." },
        { text: "It is 0 on average, because the price is as likely to rise as to fall", why: "No luck is involved here, as no waiting order changes in between. The loss comes from trading at the ask and then at the bid." },
      ],
    },
    {
      question: "Three firms: A owes B 100, B owes C 100, and C owes A 100. All of it goes through a clearing house. What is paid?",
      options: [
        { text: "300, three payments of 100", why: "That is what happens without netting. The clearing house adds up what each firm owes and is owed first." },
        { text: "100, one payment", why: "Nobody is left with a debt. Each firm owes 100 and is owed 100, so its net is zero." },
        { text: "Nothing", correct: true, why: "Every firm's net is $100 - 100 = 0$. The debts run in a circle, and only somebody in the middle of all trades can see it." },
      ],
    },
    {
      question: "An option last traded at 14 this morning. Now the best buyer offers 9 and the best seller asks 11. What does the market say it is worth?",
      options: [
        { text: "Something between 9 and 11", correct: true, why: "These are orders you can trade with now. The 14 belongs to a moment that has passed, when the world was different." },
        { text: "14", why: "Nobody is willing to pay 14 now. If they were, the best buyer would not stand at 9." },
        { text: "About 11.3, the average of the three prices", why: "Averaging an old number with two current ones gives a number that nobody stands behind." },
      ],
    },
    {
      question: "Why do dealers quote a wider spread when some customers know more than they do?",
      options: [
        { text: "To punish those customers", why: "The dealer does not know who they are. Every customer pays the same spread." },
        { text: "Because informed customers trade more shares", why: "Even if every order has the same size, the dealer loses to those who know where the price is going." },
        { text: "Because what they lose to them has to be earned from everybody else", correct: true, why: "An informed customer buys just before the price rises. The dealer's only income to cover that is the spread paid by the others." },
      ],
    },
  ],
  cards: [
    { id: "9.1/bid-ask", front: "You want to trade at once. At which price do you buy, and at which do you sell?", back: "You buy at the **ask**, the higher one, and sell at the **bid**, the lower one. The difference is the spread." },
    { id: "9.1/orders", front: "Limit order against market order: what does each one promise?", back: "A **limit order** promises the price and not the trade. A **market order** promises the trade and not the price." },
    { id: "9.1/priority", front: "In what order are waiting orders filled, under the most common rule?", back: "**Best price first**, and at the same price **whoever came first**. The trade happens at the waiting order's price." },
    { id: "9.1/walk", front: "Why does a large order pay more per share than a small one?", back: "Only a few shares wait at the best price. The rest come from worse and worse levels, so the **average price rises with the size**." },
    { id: "9.1/last", front: "Why is the last price a poor measure of value?", back: "It is where two orders met at some moment in the past. It jumps between bid and ask, and for something that trades rarely it can be hours old." },
    { id: "9.1/clearing", front: "What does a clearing house do? Name three things.", back: "It becomes the other side of every trade, **nets** all debts into one payment for each member, and holds **margin** in case a member fails." },
    { id: "9.1/bp", front: "What is a basis point, and what is 6.8 of them on 100,000?", back: "0.01%, or 0.0001. So 6.8 basis points of 100,000 are **68**." },
  ],
  model: {
    title: "The cost of an order",
    decision: "Whether an idea still earns money after trading, and how large one order may be.",
    equation: "C(q) - q\\,m = \\sum_k (p_k - m)\\,\\min\\bigl(n_k, \\max(q - D_{k-1}, 0)\\bigr)",
    assumptions: "Orders are filled best price first (reasonable). Nobody adds or withdraws orders in the meantime (reasonable for one second, doubtful for an hour). The visible book is the whole book (false on many markets). Your order has no effect afterwards (false for large orders).",
    check: "Buying the 1,000 shares one at a time gives the same 34.00. An order that fits into the first level pays half the spread on each share.",
    matters: "The size of the order against the shares that are waiting. The spread sets the floor.",
    trust: "The cost of an order that is small against the visible book, sent at once.",
    doubt: "The cost of a large order in a thin hour. In the synthetic data the misses for large orders were more than twice as big.",
  },
};
