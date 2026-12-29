import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "where-the-payment-goes", title: "Where the payment goes", line: "Equal payments for thirty years. At first they are nearly all interest, and the debt hardly moves." },
    { slug: "the-price-that-stops-rising", title: "The price that stops rising", line: "Rates fall, every bond gets dearer, and the pool of mortgages stays where it is." },
    { slug: "a-pool-that-tires", title: "A pool that tires", line: "The first fall of rates takes the quick borrowers away. The next one meets only the slow ones." },
  ],
  terms: [
    { id: "mortgage", term: "Mortgage", meaning: "A loan for a house, with the house as security. It is usually paid back in equal monthly payments." },
    { id: "prepayment", term: "Prepayment", meaning: "Money that a borrower pays back before it is due, often the whole loan." },
    { id: "mortgage-pool", term: "Mortgage pool", meaning: "Many similar mortgages put together. Investors own shares and receive what the borrowers pay, less a fee." },
    { id: "prepayment-speed", term: "Prepayment speed", meaning: "The share of the borrowers still in the pool that leave early, per month or per year." },
    { id: "negative-convexity", term: "Negative convexity", meaning: "A price that rises less when rates fall than it falls when they rise by the same amount." },
    { id: "burnout", term: "Burnout", meaning: "A pool that has seen low rates before reacts less to them, because the quick borrowers have left." },
    { id: "interest-only-strip", term: "Interest-only strip", meaning: "The right to all interest payments of a pool, without the money that is paid back." },
    { id: "option-adjusted-spread", term: "Option-adjusted spread", meaning: "The extra rate, added to the discount rate in every future, at which the model price meets the market price." },
  ],
  formulas: [
    { name: "Equal monthly payment", tex: "A = \\frac{g\\,B_0}{1 - (1+g)^{-n}}", says: "Loan B₀, rate g per month, n payments." },
    { name: "Balance of a pool", tex: "b_k = B_k\\prod_{j=1}^{k}(1 - s_j)", says: "The planned balance times the share of borrowers that is still there." },
    { name: "Price against par", tex: "P - b_0 = (i - y)\\sum_{k=1}^{n}\\frac{b_{k-1}}{(1+y)^k}", says: "i is the rate that investors receive, y the rate they could earn elsewhere, both per month." },
  ],
};
