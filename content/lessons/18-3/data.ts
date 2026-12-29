import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "Two funds have the same volatility. In a market where the CAPM holds, must they have the same average return?",
      options: [
        { text: "Yes, the same risk earns the same return", why: "The same volatility is not the same risk. Part of it can be mixed away, and that part earns nothing." },
        { text: "No, their betas can differ", correct: true, why: "In the example metals and shares swing by 15% and 16%. Their betas are 0.28 and 1.60, and so are their returns above cash far apart." },
        { text: "Yes, if both are traded by everybody", why: "That everybody trades them is one of the assumptions. It leads to the line in beta, not to a line in volatility." },
      ],
    },
    {
      question: "Everybody becomes twice as careful overnight. Nothing else changes. What happens in the CAPM?",
      options: [
        { text: "People hold half as many risky assets", why: "They would like to. But all assets need an owner, and their number has not changed." },
        { text: "The line gets flatter", why: "The other way round. People who mind risk more must be paid more to hold it." },
        { text: "Prices move until people hold the same assets again", correct: true, why: "Assets with a positive beta get cheaper, so they offer more on average. The premium for risk about doubles, and all assets are held as before." },
      ],
    },
    {
      question: "A fund has a measured alpha of 2% a year after nine years. Its own risk is 12% a year. What do you conclude?",
      options: [
        { text: "It beats the market by 2% a year", why: "That is the measurement. Its standard error is twice as large as the alpha itself." },
        { text: "The data cannot tell it from zero", correct: true, why: "The standard error is about $12/\\sqrt9 = 4$ points. The alpha is half a standard error." },
        { text: "The true alpha is zero", why: "Not being able to see something does not make it zero. The true alpha could also be 6%." },
      ],
    },
    {
      question: "An index is a mix of the funds you look at, and it earned more than cash. All funds lie exactly on the line through cash and the index. What have you shown?",
      options: [
        { text: "That this index had the best ratio of all mixes of these funds", correct: true, why: "The line holds for a portfolio that beats cash exactly if it is a best mix. That is all the line can say, and here it says it about one sample." },
        { text: "That the CAPM is true", why: "The CAPM speaks about the portfolio of everything that people own. The index is only a part of it." },
        { text: "That investors have no skill", why: "Skill does not enter. Even with a perfect line the index could be a best mix by luck of the period." },
      ],
    },
    {
      question: "Arbitrage pricing with residuals: no portfolio has a ratio above 1, and every asset has 20% own risk. How many of 5,000 assets can have an alpha of 5% or more?",
      options: [
        { text: "At most 16", correct: true, why: "Each contributes at least $(5/20)^2 = 1/16$ to a sum that is at most 1." },
        { text: "None, that would be an arbitrage", why: "With residuals a single alpha is no arbitrage. The own risk is still there." },
        { text: "About 5%, so 250", why: "That is the share of false alarms in a test. The bound here is on true alphas, and it does not grow with the number of assets." },
      ],
    },
    {
      question: "An asset has an average return below cash, and people still buy it. What does the CAPM say?",
      options: [
        { text: "Its volatility must be very low", why: "An asset with no risk would earn the rate of cash, not less." },
        { text: "Its price is wrong", why: "Not necessarily. The line goes below cash for negative betas." },
        { text: "It has a negative beta", correct: true, why: "It pays when the market does badly. People accept a lower average for that, as with the nursery in the wine valley." },
      ],
    },
  ],
  cards: [
    { id: "18.3/capm", front: "What does the CAPM say about the average return of an asset?", back: "$\\mu_i - r = \\beta_i(\\mu_M - r)$: beta times the premium of the market. Own risk earns nothing." },
    { id: "18.3/idea", front: "What is the main step from the best mix of 18.2 to the CAPM?", back: "Everybody wants the same risky mix, and all assets need an owner. So this mix must be the market portfolio." },
    { id: "18.3/share", front: "What is $w_i\\beta_i$?", back: "The share of the market's variance that asset $i$ brings in. All shares add up to 1." },
    { id: "18.3/alpha", front: "How large is the standard error of an alpha?", back: "About the own risk a year divided by $\\sqrt{\\text{years}}$. With 15% and ten years it is close to 5 points." },
    { id: "18.3/roll", front: "Why is the CAPM so hard to test?", back: "The line holds for a portfolio that beats cash exactly if it is a best mix. The theory speaks about the whole market, and nobody knows all of it (Roll 1977)." },
    { id: "18.3/apt", front: "Arbitrage pricing without residuals: what follows from $R = \\mu + Bf$ and no arbitrage?", back: "$\\mu - r\\mathbf 1 = B\\lambda$. Average returns are exposures times factor premiums." },
    { id: "18.3/bound", front: "Arbitrage pricing with uncorrelated residuals: what is left of the statement?", back: "$\\sum_i \\alpha_i^2/\\sigma_i^2 \\le S^2$ if no portfolio has a ratio above $S$. Among many assets most alphas are small, and a single one may be large." },
  ],
  model: {
    title: "The return that risk explains",
    decision: "Whether a fund earned more than its risk explains, and so whether to pay for it.",
    equation: "\\mu_i - r = \\beta_i\\,(\\mu_M - r)",
    assumptions: "Everybody has the same beliefs and holds the best mix (doubtful). The whole market is visible (false). Betas stay constant (doubtful). What all investors hold together is what there is (reasonable).",
    check: "Five investors who choose alone want together exactly what there is, and simulated regressions give the same betas.",
    matters: "What is used as the market. A wrong one creates alphas of up to 1.7% in the example, without any noise.",
    trust: "The idea that a price depends on what an asset does to the whole portfolio.",
    doubt: "Any alpha without a standard error, and the premium of the market, which 50 years pin down to about 2.3 points.",
  },
};
