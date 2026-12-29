import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "turn-the-cloud", title: "Turn the cloud", line: "One number turns a cloud of futures. The option on the average gains, the right to exchange loses." },
    { slug: "leak-at-the-counter", title: "The leak at the exchange counter", line: "Each day a tiny product of two moves. After a year it is one percent, almost for certain." },
    { slug: "count-each-future-at-home", title: "Count each future at home", line: "No dot moves. Only the weights change, and the average share price goes from 103 to 104." },
  ],
  terms: [
    { id: "basket-option", term: "Basket option", meaning: "An option on a fixed mix of several prices, such as their average." },
    { id: "spread-option", term: "Spread option", meaning: "An option on the difference of two prices, less a fixed amount." },
    { id: "quanto", term: "Quanto", meaning: "A contract on a price in foreign money that is paid at home at an exchange rate fixed in advance." },
    { id: "correlation-risk", term: "Correlation risk", meaning: "The change in the value of a position when the correlation between its assets turns out different from the one in the price." },
  ],
  formulas: [
    { name: "Option on a mix", tex: "V_{\\text{basket}} \\;\\le\\; w_1C_1 + w_2C_2", says: "One call on the mix w₁S₁ + w₂S₂ with strike w₁K₁ + w₂K₂ costs at most the calls on the parts. Weights above zero, every model." },
    { name: "Which way correlation counts", tex: "\\operatorname{sign}\\frac{\\partial V}{\\partial\\rho} = \\operatorname{sign}(ab)", says: "For the payoff max(aS₁ + bS₂ − K, 0) on two shares with constant volatilities. Sums gain from correlation, differences lose. If the sign of aS₁ + bS₂ − K is certain, there is no effect." },
    { name: "Growth of a foreign share at a fixed rate", tex: "r_f - \\rho\\,\\sigma_S\\sigma_X", says: "Under the pricing measure at home. X is the home price of foreign money, ρ the correlation of S and X. Constant volatilities, no dividends." },
    { name: "Quanto forward", tex: "F_{\\text{quanto}} = S\\,e^{(r_f - \\rho\\sigma_S\\sigma_X)T}", says: "The fair fixed price at home, in home money, for one foreign share price paid out at the rate 1." },
  ],
};
