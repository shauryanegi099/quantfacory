import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "build-the-copy", title: "Two outcomes, one line", line: "Tilt a line until its slope is right, slide it until its height is right, and you have built an option." },
    { slug: "sold-and-covered", title: "One hundred calls, sold with and without the copy", line: "One seller is made and ruined by the share. The other earns the same in every year." },
    { slug: "third-outcome", title: "A third outcome", line: "A line cannot pass through three points that are not in line, and one price becomes a range." },
  ],
  terms: [
    { id: "replication", term: "Replication", meaning: "Building the payoff of a claim out of things that already have a price. The claim must cost what the copy costs." },
    { id: "replicating-portfolio", term: "Replicating portfolio", meaning: "The shares and the money in the bank that end exactly like a claim, in every outcome of the model." },
    { id: "one-period-model", term: "One-period model", meaning: "A model with two dates, today and later, and nothing in between." },
    { id: "state-price", term: "State price", meaning: "The price today of 1 that is paid only if one particular outcome happens." },
  ],
  formulas: [
    { name: "Shares in the copy", tex: "\\Delta = \\frac{V_u - V_d}{S_u - S_d}", says: "One period, two outcomes. How much the claim moves for each unit the share moves." },
    { name: "Money in the copy", tex: "B = e^{-rT}\\,(V_u - \\Delta S_u)", says: "Negative means a loan." },
    { name: "Price by replication", tex: "V_0 = \\Delta S_0 + B", says: "Holds if there is no arbitrage. The real chances of the outcomes do not appear." },
    { name: "No arbitrage in one period", tex: "S_d < S_0\\,e^{rT} < S_u", says: "The bank must lie strictly between the two outcomes. Otherwise one of share and bank is never worse than the other, and sometimes better." },
  ],
};
