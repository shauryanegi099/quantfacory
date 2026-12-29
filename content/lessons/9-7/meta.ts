import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "two-baskets", title: "Two baskets, one content", line: "A coin you may return, and money that may buy a coin. Their parts change every week, their totals never differ." },
    { slug: "same-profit", title: "The same profit in every future", line: "Seventy futures of a share, and one trade that ends at the same height in all of them." },
    { slug: "gaps-tell", title: "The gaps tell you what is wrong", line: "An old price, a wrong rate, a forgotten dividend and a spread each leave their own pattern." },
  ],
  terms: [
    { id: "no-arbitrage-bound", term: "No-arbitrage bound", meaning: "A lowest or highest price for an option that follows without any model. Beyond it there is free money, or the quote is wrong." },
    { id: "box-spread", term: "Box spread", meaning: "Call minus put at one strike, against call minus put at a higher one. It pays the difference of the strikes for certain, so it is a loan made of options." },
  ],
  formulas: [
    { name: "Put-call parity", tex: "C - P = S_0 - K e^{-rT}", says: "European options with the same strike and expiry on a share without dividends. No model of the share is needed." },
    { name: "Parity with the forward", tex: "C - P = D\\,(F - K), \\qquad D = e^{-rT}", says: "The same link when dividends are paid. European options with the same strike and expiry. F is the forward price for that day." },
    { name: "Bounds for a call", tex: "\\max(S_0 - K e^{-rT},\\,0) \\le C \\le S_0", says: "European call, no dividends." },
    { name: "Bounds for a put", tex: "\\max(K e^{-rT} - S_0,\\,0) \\le P \\le K e^{-rT}", says: "European put, no dividends." },
    { name: "Shape in the strike", tex: "-D \\le \\frac{C(K_2)-C(K_1)}{K_2-K_1} \\le 0, \\qquad C(K-h) - 2\\,C(K) + C(K+h) \\ge 0", says: "European calls with the same expiry. Their prices never rise with the strike, fall by at most D per point, and bend upwards." },
  ],
};
