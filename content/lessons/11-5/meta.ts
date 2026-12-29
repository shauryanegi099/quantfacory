import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "ships-and-cargo", title: "Counting ships, counting cargo", line: "4 of 10 ships are large, and they bring 73% of the cargo. The two numbers in the formula differ for the same reason." },
    { slug: "hundred-futures", title: "One hundred futures of a share", line: "Sort a hundred futures by height and count those above the strike, once by number and once by share price." },
    { slug: "delta-and-chance-part-ways", title: "Delta and chance part ways", line: "For a long expiry and a high volatility, the delta climbs to one while the chance of ending above the strike falls." },
  ],
  terms: [
    { id: "share-measure", term: "Share measure", meaning: "Probabilities in which each future counts by the share price it brings. Under them the share grows at r + σ² on average." },
    { id: "exercise", term: "Exercise", meaning: "To use the right that an option gives: to buy the share for the strike, or to sell it." },
  ],
  formulas: [
    { name: "The second number", tex: "N(d_2) = \\mathbb Q(S_T > K)", says: "The part of the futures under Q in which the call pays. Not the real chance." },
    { name: "The first number", tex: "N(d_1) = \\frac{\\mathbb E^{\\mathbb Q}[S_T\\,\\mathbf 1\\{S_T > K\\}]}{\\mathbb E^{\\mathbb Q}[S_T]} = \\frac{\\partial C}{\\partial S}", says: "The same futures, each counted by its share price. It is the delta, the number of shares in the hedge. No dividends." },
    { name: "Average share price where the call pays", tex: "\\mathbb E^{\\mathbb Q}[S_T \\mid S_T > K] = S\\,e^{rT}\\,\\frac{N(d_1)}{N(d_2)}", says: "119.63 for the call of this module." },
    { name: "Call at the money, by heart", tex: "C \\approx 0.4\\,S\\,\\sigma\\sqrt T", says: "If the strike is the forward price S·exp(rT), and σ√T is small." },
  ],
};
