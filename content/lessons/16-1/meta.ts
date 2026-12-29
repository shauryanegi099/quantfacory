import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "three-calendars", title: "Three ways to count a year", line: "The same 5% on the same loan, and three calendars that do not agree on what a day is worth." },
    { slug: "three-curves-from-one", title: "Three curves from one", line: "Zero, forward and par rates are drawn from a single curve of discount factors." },
    { slug: "yield-is-a-mixture", title: "One yield, ten rates", line: "Raise the coupon of a fairly priced bond, and its yield moves although no rate has changed." },
  ],
  terms: [
    { id: "discount-curve", term: "Discount curve", meaning: "The price today of 1 paid for certain at each future date. Zero, forward and par rates are all read from it." },
    { id: "simple-rate", term: "Simple rate", meaning: "A rate without interest on interest: the interest is the rate times the length of the period. Usual for loans of less than a year." },
    { id: "day-count", term: "Day count", meaning: "The rule in a contract that turns two dates into a fraction of a year. Two rules can give different interest for the same dates." },
    { id: "zero-rate", term: "Zero rate", meaning: "The yearly rate for money that is lent today and paid back with all interest in one payment at a later date." },
    { id: "par-rate", term: "Par rate", meaning: "The coupon rate at which a new bond costs exactly its face value." },
    { id: "instantaneous-forward", term: "Instantaneous forward rate", meaning: "The forward rate for a very short loan that begins at a given future date." },
  ],
  formulas: [
    { name: "The same growth, quoted in three ways", tex: "1 + R = \\Bigl(1 + \\frac{R_m}{m}\\Bigr)^{m} = e^{r}", says: "R is paid once a year, R_m in m payments a year, r at every instant." },
    { name: "Simple rate with a day count", tex: "\\frac1D = 1 + L\\,\\frac{\\text{days}}{\\text{basis}}, \\qquad L_{365} = L_{360}\\times\\frac{365}{360}", says: "Actual days over a basis of 360 or 365. The second formula gives the same money for the same days." },
    { name: "Zero rate", tex: "z(T) = -\\frac{\\ln D(T)}{T}", says: "Continuously compounded, from the discount factor." },
    { name: "Forward rate between two dates", tex: "f(T_1, T_2) = \\frac{z_2 T_2 - z_1 T_1}{T_2 - T_1}", says: "The rate for the time in between that makes the short and the long loan agree." },
    { name: "Instantaneous forward rate", tex: "f(T) = z(T) + T\\,z'(T), \\qquad z(T) = \\frac1T\\int_0^T f(s)\\,ds", says: "The zero rate is the average of the forward rates up to T." },
    { name: "Par rate, yearly payments", tex: "c_n = \\frac{1 - D_n}{D_1 + D_2 + \\cdots + D_n}", says: "The coupon with which a bond costs its face value." },
  ],
};
