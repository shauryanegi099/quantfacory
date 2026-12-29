import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "killed-on-the-way", title: "Killed on the way", line: "More than half of all paths kill the call. Most of them would have paid nothing anyway." },
    { slug: "twin-behind-the-barrier", title: "The twin behind the barrier", line: "Each path that touches the level has a twin from the other side. Take the twins away, and the survivors are left." },
    { slug: "two-legs-meet", title: "Two legs that meet at the barrier", line: "A call and some puts are worth the same at the moment of the touch, so the hedge can be closed for nothing." },
  ],
  terms: [
    { id: "knock-in", term: "Knock-in option", meaning: "An option that begins to live only if the price touches a set level before expiry. Without a touch it pays nothing." },
    { id: "in-out-parity", term: "In-out parity", meaning: "A knock-out and a knock-in with the same terms together pay what the ordinary option pays, because each path is in exactly one of the two groups." },
    { id: "static-hedge", term: "Static hedge", meaning: "A position that is bought once and then left alone until a named event, such as expiry or the touch of a level." },
    { id: "reverse-barrier", term: "Reverse barrier", meaning: "A barrier on the side where the option is in the money. The touch destroys value, so the price has a cliff there." },
  ],
  formulas: [
    { name: "In-out parity", tex: "V_{\\text{out}} + V_{\\text{in}} = V_{\\text{ordinary}}", says: "Same payoff, same barrier, same way of looking, exercise only at expiry, and no payment at the touch. No model is needed." },
    { name: "Price behind a barrier", tex: "V_{\\text{out}}(S) = V(S) - \\Bigl(\\frac SH\\Bigr)^{\\alpha}\\,V\\Bigl(\\frac{H^2}{S}\\Bigr), \\qquad \\alpha = 1 - \\frac{2(r-q)}{\\sigma^2}", says: "V is the price without a barrier of a payoff that is zero beyond H. Constant r, q and σ, no jumps, and somebody watches all the time." },
    { name: "Chance of a touch with a trend", tex: "\\mathbb Q(\\text{touch } H) = N\\Bigl(\\frac{m-\\nu T}{\\sigma\\sqrt T}\\Bigr) + e^{2\\nu m/\\sigma^2}\\,N\\Bigl(\\frac{m+\\nu T}{\\sigma\\sqrt T}\\Bigr)", says: "For H below S, with m = log(H/S) and ν = r − q − σ²/2. Below at the end, plus touched and back." },
    { name: "Two legs for a knock-out on a futures price", tex: "C(K) - \\frac KH\\,P\\Bigl(\\frac{H^2}{K}\\Bigr)", says: "Worth zero whenever the futures price is at H. For H ≤ K, a price without a trend under Q, one volatility and no jumps." },
  ],
};
