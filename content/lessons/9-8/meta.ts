import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "loan-with-a-swap", title: "A loan that moves, and a swap that steadies it", line: "The interest on the loan changes every year. With the swap beside it, the yearly bill does not." },
    { slug: "level-that-balances", title: "The level that balances", line: "Slide a fixed rate through the stairs of the forward rates until the two shaded areas are equal." },
    { slug: "zero-on-day-one", title: "Zero on the first day only", line: "Every forward rate comes true, and still the swap is worth money after the first payment." },
  ],
  terms: [
    { id: "interest-rate-swap", term: "Interest rate swap", meaning: "A contract to exchange interest payments on the same amount: one side pays a fixed rate, the other pays whatever a floating rate turns out to be." },
    { id: "notional", term: "Notional", meaning: "The amount on which the payments of a swap are calculated. In an ordinary interest rate swap it is never handed over." },
    { id: "floating-rate", term: "Floating rate", meaning: "An interest rate that is not fixed in the contract but follows the market from period to period." },
    { id: "overnight-rate", term: "Overnight rate", meaning: "The interest rate for lending money from one working day to the next." },
    { id: "in-arrears", term: "Compounded in arrears", meaning: "The interest of a period is built up from the overnight rates of its days, so it is known only when the period is over." },
    { id: "forward-rate", term: "Forward rate", meaning: "The rate for a future period that can be locked in today at no cost. It follows from two discount factors and is not a forecast." },
    { id: "swap-rate", term: "Swap rate", meaning: "The fixed rate at which a new swap is worth zero. It is an average of the forward rates, weighted with discount factors." },
    { id: "annuity", term: "Annuity", meaning: "What it is worth today to receive 1 for every year of a contract, paid on its payment dates." },
    { id: "variation-margin", term: "Variation margin", meaning: "Cash that moves between two sides of a contract, usually every day, to match the change in its value." },
  ],
  formulas: [
    { name: "Floating rate of a period, compounded in arrears", tex: "1 + \\tau_i R_i = \\prod_{d}\\,(1 + \\delta_d\\, r_d)", says: "Multiply the growth of all working days. Here r is the overnight rate of day d, and δ is the time until the next working day, in years." },
    { name: "Forward rate from discount factors", tex: "1 + \\tau_i F_i = \\frac{D_{i-1}}{D_i}", says: "The rate for period i that can be locked in today." },
    { name: "Swap rate", tex: "S = \\frac{1 - D_n}{\\sum_i \\tau_i D_i} = \\frac{\\sum_i \\tau_i D_i\\, F_i}{\\sum_i \\tau_i D_i}", says: "The fixed rate that makes a new swap worth zero, with one curve for everything." },
    { name: "Value for the side that pays fixed", tex: "V = N\\bigl(1 - D_n - K A\\bigr) = N\\,(S - K)\\,A, \\qquad A = \\sum_i \\tau_i D_i", says: "Right after a payment, with one curve, and with D, A and S taken from the curve of that day and the dates that are left." },
  ],
};
