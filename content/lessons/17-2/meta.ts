import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "fee-until-theft", title: "A fee until the bike is gone", line: "Fees and claims shrink together, because both come from the bikes that are left. So the fair fee is hazard rate times loss." },
    { slug: "two-legs", title: "Two legs of a default swap", line: "Many small payments one way, one large payment the other way. On average over all futures they must balance." },
    { slug: "quotes-to-hazard", title: "From four quotes to a hazard curve", line: "Each quote fixes one more step of the hazard rate. The steps rise faster than the quotes, and a bad quote makes one of them negative." },
  ],
  terms: [
    { id: "credit-default-swap", term: "Credit default swap", meaning: "Insurance against the default of a borrower. The buyer pays a yearly premium until the end or until the default. The seller then pays the part that was lost." },
    { id: "premium-leg", term: "Premium leg", meaning: "The value today of all premiums that the buyer of protection will pay, on average over all futures." },
    { id: "protection-leg", term: "Protection leg", meaning: "The value today of the payment that the seller of protection makes if the borrower defaults, on average over all futures." },
    { id: "accrued-premium", term: "Accrued premium", meaning: "The premium for the time between the last payment date and the default. The buyer owes it when the default happens." },
    { id: "par-spread", term: "Par spread", meaning: "The yearly premium at which a new credit default swap is worth nothing to both sides." },
    { id: "risky-annuity", term: "Risky annuity", meaning: "The value today of receiving 1 a year until the end of the contract or until the default, whichever comes first." },
    { id: "upfront-payment", term: "Upfront payment", meaning: "The payment on the first day that makes up for a premium that is not the fair one." },
  ],
  formulas: [
    { name: "Premium leg", tex: "A = \\sum_i \\Delta\\,D(t_i)\\,G(t_i) + \\int_0^T (u - u^-)\\,D(u)\\,\\lambda(u)\\,G(u)\\,du", says: "For a premium of 1 a year. The second part is the premium owed at a default, where u⁻ is the last payment date before u." },
    { name: "Protection leg", tex: "P = (1-R)\\int_0^T D(u)\\,\\lambda(u)\\,G(u)\\,du", says: "The loss, paid at the default. The probabilities are those in prices." },
    { name: "Par spread", tex: "s = \\frac{P}{A}", says: "The premium that makes both legs equal." },
    { name: "Spread and hazard rate", tex: "s = (1-R)\\,\\lambda", says: "Exact for a constant hazard rate and a premium that is paid all the time. Very close for quarterly premiums with the accrued part." },
    { name: "Value of an old contract", tex: "V = (s_{\\text{now}} - s_{\\text{old}})\\,A_{\\text{now}}", says: "For the buyer of protection, per 1 of notional." },
  ],
};
