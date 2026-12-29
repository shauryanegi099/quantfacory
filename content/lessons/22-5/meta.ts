import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "bond-below-share-above", title: "Bond below, share above", line: "On the left the convertible is a bond, on the right it is a share. In between it is worth more than both." },
    { slug: "a-hedged-holder", title: "A hedged holder", line: "Hold the bond, sell some shares, and the direction stops mattering. What is left is how much the share moves, and whether the firm survives." },
    { slug: "the-floor-gives-way", title: "The floor gives way", line: "The bond was supposed to hold you when the share falls. But a falling share is bad news for the bond as well." },
  ],
  terms: [
    { id: "convertible-bond", term: "Convertible bond", meaning: "A bond that the holder may exchange for a fixed number of the firm's shares." },
    { id: "conversion-ratio", term: "Conversion ratio", meaning: "How many shares the holder gets for one bond." },
    { id: "conversion-value", term: "Conversion value", meaning: "What the bond would bring if it were exchanged for shares now." },
    { id: "bond-floor", term: "Bond floor", meaning: "The value of a convertible without the right to exchange. It moves with interest rates and with the health of the firm." },
    { id: "issuer-call", term: "Issuer's call", meaning: "The right of the firm to pay a bond back early at a fixed price." },
    { id: "convertible-arbitrage", term: "Convertible arbitrage", meaning: "To hold a convertible and sell shares against it, so that the direction of the share does not matter. In spite of its name it has risks." },
  ],
  formulas: [
    { name: "Convertible without default", tex: "V = F\\,e^{-rT} + \\text{call on the shares, strike } F", says: "European exchange, no dividends. The strike is the bond that is given up." },
    { name: "Convertible with default", tex: "V_t + \\tfrac12\\sigma^2S^2V_{SS} + (r+h)\\,S\\,V_S - (r+h)\\,V + h\\,R\\,F = 0", says: "h is the default rate, R the share of the face value F that is paid. At default the share falls to 0." },
    { name: "Limits", tex: "S \\le V \\le \\max(C, S)", says: "One share for one bond. The upper limit holds when the firm may call at the price C." },
  ],
};
