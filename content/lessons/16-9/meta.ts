import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "coupons-or-a-pass", title: "Five coupons or one pass", line: "Five coupons save 20 on average. One pass for the same five trips saves less than half of that, until the prices move together." },
    { slug: "where-cap-meets-floor", title: "Where the cap meets the floor", line: "Slide the limit until protection for the borrower and protection for the lender cost the same. No volatility is needed to find it." },
    { slug: "rates-near-zero", title: "When the rate comes near zero", line: "A forward rate sinks from 3% to below zero. One model gives a floor away, another prices it, and one falls silent." },
  ],
  terms: [
    { id: "caplet", term: "Caplet and floorlet", meaning: "Options on the interest rate of one period. The caplet pays what the rate exceeds the strike, the floorlet what it falls short of it, both at the end of the period." },
    { id: "interest-rate-cap", term: "Cap and floor on a rate", meaning: "A row of caplets, or of floorlets, with one strike. The cap limits what a borrower pays, the floor secures what a lender gets." },
    { id: "swaption", term: "Swaption", meaning: "The right, without a duty, to enter a swap on a fixed date at a fixed rate. The payer swaption lets you pay that rate, the receiver swaption lets you receive it." },
    { id: "annuity-measure", term: "Annuity measure", meaning: "The weights for futures that belong to the annuity as unit. Under them the swap rate has no drift. Also called the swap measure." },
    { id: "shifted-lognormal", term: "Shifted lognormal model", meaning: "A model in which the rate plus a fixed shift moves in percent. The rate can fall below zero, but not below minus the shift." },
  ],
  formulas: [
    { name: "Caplet", tex: "V = \\tau_i\\,P(0,T_i)\\;\\mathbb E^{T_i}\\bigl[\\max(F_i(T_{i-1})-K,\\,0)\\bigr]", says: "For a loan of 1. The rate is known at the start of the period and paid for at its end." },
    { name: "Cap less floor", tex: "\\text{cap} - \\text{floor} = \\sum_i\\tau_iP(0,T_i)\\,(F_i-K) = A\\,(S-K)", says: "With the same strike and dates. It holds without any model for the rates." },
    { name: "Swap rate and annuity", tex: "S(t) = \\frac{P(t,T_0)-P(t,T_n)}{A(t)}, \\qquad A(t) = \\sum_{i=1}^n\\tau_iP(t,T_i)", says: "One curve. S has no drift if you count in A." },
    { name: "Payer swaption", tex: "V = A(0)\\;\\mathbb E^{A}\\bigl[\\max(S(T_0)-K,\\,0)\\bigr]", says: "For a loan of 1. Payer less receiver is A(0)(S(0) − K)." },
    { name: "At the money, moves in points", tex: "V = \\text{factor}\\times\\sigma_N\\sqrt{\\frac{T}{2\\pi}} \\approx 0.4\\times\\text{factor}\\times\\sigma_N\\sqrt T", says: "The factor is τP(0, T(i)) for a caplet and A(0) for a swaption." },
  ],
};
