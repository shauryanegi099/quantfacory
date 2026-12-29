import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "harvest-day", title: "The price drops, the owner does not", line: "Once a year the price of a share jumps down, and its owner loses nothing. The number of shares climbs like a staircase." },
    { slug: "index-weights", title: "Adding up an index", line: "Five of six companies rise and the index falls. Width times height shows why." },
    { slug: "two-currencies", title: "Two prices at once", line: "A foreign share is a rectangle: its price abroad times the exchange rate. Both sides wander." },
  ],
  terms: [
    { id: "share", term: "Share", meaning: "One equal part of a company. Its owner has a claim on whatever the company pays out. Also called a stock." },
    { id: "dividend", term: "Dividend", meaning: "Money that a company pays to its owners, the same amount for every share." },
    { id: "ex-dividend", term: "Ex-dividend", meaning: "From the ex-dividend day on, a buyer of the share no longer receives the coming dividend. The price drops by about that amount." },
    { id: "dividend-yield", term: "Dividend yield", meaning: "The dividends of a year as a part of the price. As a continuous rate it is written q." },
    { id: "short-selling", term: "Short selling", meaning: "Borrowing a share and selling it, to buy it back later and return it. Whoever does this must also pay the lender any dividend in between." },
    { id: "total-return", term: "Total return", meaning: "The gain in price and the payments together, usually with the payments reinvested." },
    { id: "stock-index", term: "Stock index", meaning: "A number that follows the total value of a fixed list of shares, by a published rule." },
    { id: "market-capitalisation", term: "Market capitalisation", meaning: "The number of shares of a company times the price of one: what the whole company costs." },
    { id: "divisor", term: "Divisor", meaning: "The number by which an index divides the value of its companies. It is changed when the list changes, so that the level does not jump." },
    { id: "exchange-rate", term: "Exchange rate", meaning: "The price of one unit of a foreign currency in your own." },
    { id: "cash-settlement", term: "Cash settlement", meaning: "Ending a contract by paying the difference in money, instead of handing over the thing itself." },
  ],
  formulas: [
    { name: "The drop on the ex-dividend day", tex: "S_{\\text{after}} = S_{\\text{before}} - D", says: "Without other news and without taxes, the price falls by the dividend D." },
    { name: "Shares after reinvesting", tex: "\\frac{1}{(1-\\delta)^n} = e^{qT}, \\quad q = -\\frac{n}{T}\\log(1-\\delta)", says: "One share grows into this many after n dividends, each a part δ of the price. The path of the price does not matter." },
    { name: "Index level", tex: "I = \\frac{1}{d}\\sum_i N_i S_i", says: "N shares of each company at price S, divided by the divisor d." },
    { name: "Index return", tex: "R_I = \\sum_i w_i R_i, \\quad w_i = \\frac{N_i S_i}{\\sum_j N_j S_j}", says: "The average of the companies' returns, weighted with their values at the start of the period." },
    { name: "Return in your own currency", tex: "1 + R_{\\text{home}} = (1 + R_{\\text{abroad}})(1 + R_{\\text{currency}})", says: "The growth factors of the share and of the currency are multiplied." },
  ],
};
