import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "back-to-today", title: "Bring the money back to today", line: "Payments slide back along a time line and shrink on the way. What arrives is the price." },
    { slug: "bond-seesaw", title: "Rates up, prices down", line: "Three bonds, one interest rate. The longer the bond, the harder it falls." },
    { slug: "pull-to-par", title: "Certain at the end, uncertain on the way", line: "Sixty futures of the interest rate spread the price of a safe bond apart, and the last payment brings them together." },
  ],
  terms: [
    { id: "present-value", term: "Present value", meaning: "What a later payment is worth today: the amount you would have to put into savings now to have that payment then." },
    { id: "bond", term: "Bond", meaning: "A loan that can be traded. The holder receives fixed payments on fixed dates." },
    { id: "coupon", term: "Coupon", meaning: "The regular payment of a bond, fixed when the bond is issued." },
    { id: "face-value", term: "Face value", meaning: "The amount a bond pays back at the end, on top of the last coupon. Prices are usually quoted for a face value of 100." },
    { id: "zero-coupon-bond", term: "Zero-coupon bond", meaning: "A bond with a single payment at the end. Its price for a payment of 1 is the discount factor." },
    { id: "yield", term: "Yield", meaning: "The one interest rate at which the payments of a bond are worth exactly its price." },
    { id: "par", term: "At par", meaning: "A bond is at par when it costs its face value. That happens when its coupon matches the current interest rate." },
    { id: "duration", term: "Duration", meaning: "The average time to a bond's payments, weighted with what each is worth today. It is also the percentage the price loses when the rate rises by one percentage point, for a small move." },
  ],
  formulas: [
    { name: "Discount factor", tex: "D(T) = e^{-rT}", says: "What 1 paid for certain at time T is worth today. r is the continuously compounded rate per year." },
    { name: "Price of a bond", tex: "P = \\sum_{k=1}^{n} c\\,e^{-yk} + N e^{-yn} = c\\,\\frac{1-e^{-yn}}{e^{y}-1} + N e^{-yn}", says: "One coupon c a year for n years, and the face value N at the end. y is the yield." },
    { name: "Coupon of a bond at par", tex: "c = N\\,(e^{y}-1) \\iff P = N", says: "A bond whose coupon matches the rate costs its face value, whatever its life." },
    { name: "Duration", tex: "-\\frac{1}{P}\\frac{dP}{dy} = \\frac{\\sum_k t_k A_k e^{-y t_k}}{P}", says: "The payments are A, at times t. The average waiting time is also the sensitivity of the price to the rate." },
  ],
};
