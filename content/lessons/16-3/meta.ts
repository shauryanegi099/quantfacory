import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "payments-on-a-plank", title: "Payments on a plank", line: "Drop the payments of a bond onto a time line and move the support until the plank is level. That place is the duration." },
    { slug: "roads-cross-at-duration", title: "A fund for a new mirror", line: "The rate jumps the day after a bond is bought. Seven futures drift apart, meet again, and drift apart once more." },
    { slug: "barbell-against-bullet", title: "The same duration, twice", line: "Two portfolios with one duration. Lift the curve, twist it, let a year pass, and watch who gains." },
  ],
  terms: [
    { id: "macaulay-duration", term: "Macaulay duration", meaning: "The average time until the payments of a bond arrive, weighted by what each payment is worth today. Measured in years." },
    { id: "modified-duration", term: "Modified duration", meaning: "The share of its value that a bond loses per unit of its yield, to first order. For a continuous yield it equals the Macaulay duration. For a yield with m payments a year, divide by 1 plus the yield over m." },
    { id: "dv01", term: "DV01", meaning: "The money that a position loses when all rates rise by one basis point. In this course it is positive for the owner of a bond. Its unit is money per basis point." },
    { id: "parallel-shift", term: "Parallel shift", meaning: "A move of the curve in which the zero rates for all dates change by the same amount." },
    { id: "barbell", term: "Barbell and bullet", meaning: "A barbell holds short and long bonds, and a bullet holds one date in the middle. They can have the same duration, and then the barbell has more convexity." },
    { id: "immunisation", term: "Immunisation", meaning: "Choosing bonds whose duration equals the time until the money is needed, so that a single parallel shift does no harm." },
    { id: "key-rate-dv01", term: "DV01 by date", meaning: "The DV01 split up over the dates of the curve: the money lost when only the rate for one date rises by one basis point. Also called key-rate DV01." },
  ],
  formulas: [
    { name: "Duration and convexity", tex: "D = \\sum_k t_k\\,w_k, \\quad C = \\sum_k t_k^2\\,w_k, \\quad w_k = \\frac{A_k e^{-z_k t_k}}{V}", says: "Averages of the payment times and of their squares, weighted by value. For a parallel shift of continuous zero rates." },
    { name: "Change of value under a parallel shift h", tex: "\\frac{\\Delta V}{V} \\approx -D\\,h + \\tfrac12\\,C\\,h^2", says: "The first term is the duration, the second one the convexity." },
    { name: "DV01", tex: "\\text{DV01} = V \\times D \\times 0.0001", says: "Money lost when all rates rise by one basis point. It adds up over positions." },
    { name: "Modified and Macaulay duration", tex: "D_{\\text{mod}} = \\frac{D_{\\text{Mac}}}{1 + y_m/m}", says: "For a yield y_m with m payments a year. With continuous interest the two are equal." },
    { name: "Convexity is duration squared plus a spread", tex: "C = D^2 + \\sum_k w_k\\,(t_k - D)^2", says: "For the same duration, payments that are further apart give more convexity." },
  ],
};
