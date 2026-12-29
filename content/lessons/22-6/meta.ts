import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "a-future-without-an-end", title: "A future without an end", line: "Small payments every eight hours tie the contract to the coin. Over a year they add up, and with little money of your own you may not live to see the year." },
    { slug: "a-pool-with-no-dealer", title: "A pool with no dealer", line: "Two heaps and one rule: the product stays the same. Each coin you sell gets a lower price than the one before." },
    { slug: "a-race-for-the-lender", title: "A race for the lender", line: "One loss comes back when the price comes back. The other one never does, and the fees must outrun it." },
  ],
  terms: [
    { id: "perpetual-future", term: "Perpetual future", meaning: "A future without an end date. Regular payments between the two sides keep its price near the price of the asset." },
    { id: "funding-payment", term: "Funding payment", meaning: "What the long side of a perpetual future pays to the short side when the future is dearer than the asset. When it is cheaper, the short side pays." },
    { id: "forced-liquidation", term: "Forced liquidation", meaning: "The exchange closes your position because your losses have nearly used up the money you put in." },
    { id: "automated-market-maker", term: "Automated market maker", meaning: "A program that holds two assets and trades with everybody at prices that follow from a fixed formula." },
    { id: "liquidity-provider", term: "Liquidity provider", meaning: "Somebody who lends both assets to an automated market maker and receives the fees." },
    { id: "impermanent-loss", term: "Impermanent loss", meaning: "How much less a share in a pool is worth than the same coins and money left alone. It is zero when the price is back where it began." },
    { id: "loss-against-rebalancing", term: "Loss against rebalancing", meaning: "How much a pool loses to traders who know the better price. It grows with every move and never comes back." },
    { id: "concentrated-liquidity", term: "Concentrated liquidity", meaning: "Money that a pool uses only while the price is inside a chosen range. It earns more fees per unit, and loses more." },
  ],
  formulas: [
    { name: "Perpetual future", tex: "F = \\frac{\\kappa}{\\kappa - (r - q)}\\,S", says: "The long side pays κ(F − S) per year. r is the interest on money, q the interest on the coin." },
    { name: "Value of a pool", tex: "x\\,y = k,\\quad P = \\frac{y}{x},\\quad V = 2\\sqrt{k\\,P}", says: "x coins and y money. The value grows only with the root of the price." },
    { name: "Loss against rebalancing", tex: "\\text{loss per year} = \\frac{\\sigma^2}{8}\\,V", says: "Before fees. With σ = 80% it is 8% of the pool a year." },
  ],
};
