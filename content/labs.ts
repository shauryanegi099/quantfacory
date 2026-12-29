/** The free-standing tools. The three research labs live with the research guide. */
export const TOOLS = [
  {
    slug: "option-pricer",
    title: "Option pricer",
    line: "Price a call or a put and see every Greek move as you slide.",
    about: "An option's price depends on six numbers. Move one at a time and watch what the price does, and how fast. That speed is what a Greek measures.",
    lessons: ["11.5", "12.1", "12.2", "12.3"],
  },
  {
    slug: "paths",
    title: "Path simulator",
    line: "Two thousand futures of one share, under four different models.",
    about: "One path of a share price tells you almost nothing about its model. Two thousand paths tell you a lot. Choose a model, then look at where its paths end.",
    lessons: ["8.2", "8.3", "8.8", "14.7"],
  },
  {
    slug: "volatility-surface",
    title: "Volatility surface",
    line: "Bend and turn a whole surface of implied volatility.",
    about: "Every strike and every expiry has its own implied volatility. Together they make a surface. Black-Scholes says that it is a level plane. Two ways to bend it are jumps and random volatility.",
    lessons: ["14.3", "14.4", "14.7", "14.9"],
  },
  {
    slug: "hedging-game",
    title: "Delta-hedging game",
    line: "You sold a call. Survive twenty days.",
    about: "Decide each day how many shares to hold against the option you sold. At the end you learn how wild the share really was, and what the model would have done in your place.",
    lessons: ["12.1", "12.2", "12.5", "12.6"],
  },
  {
    slug: "portfolio",
    title: "Portfolio optimiser",
    line: "Three assets, one budget, and the mixes that nobody can beat.",
    about: "Mixing assets can take away risk without taking away return. Find a good mix by hand first. Then see how far it was from the best one, and how fragile the best one is.",
    lessons: ["18.2", "18.5", "18.6"],
  },
  {
    slug: "notebook",
    title: "Python notebook",
    line: "An empty page with NumPy, pandas, SciPy and Matplotlib.",
    about: "Nothing here is graded or checked. The cells share their variables from top to bottom, and your code is kept in this browser.",
    lessons: ["1.1", "1.2", "1.4", "1.5"],
  },
] as const;

export type ToolSlug = (typeof TOOLS)[number]["slug"];
