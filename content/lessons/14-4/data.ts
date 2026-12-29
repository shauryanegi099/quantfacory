import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "At the forward, 10-day options have a volatility of 30%. Which 40-day volatility gives away free money?",
      options: [
        { text: "25%, because it is lower than 30%", why: "Volatility may fall. The total $25^2 \\times 40 = 25{,}000$ is far above $30^2 \\times 10 = 9{,}000$." },
        { text: "14%", correct: true, why: "$14^2 \\times 40 = 7{,}840$ is less than 9,000. The limit is 15%, half of 30%, because the time is four times as long." },
        { text: "16%", why: "$16^2 \\times 40 = 10{,}240$. That is just above 9,000, so at this strike it is allowed." },
      ],
    },
    {
      question: "An SVI fit has $b(1 + \\lvert\\rho\\rvert) = 0.15$. What do you know?",
      options: [
        { text: "It keeps Lee's bound, and there can still be butterfly arbitrage", correct: true, why: "The bound of 2 is necessary and concerns the far arms. The trouble usually sits closer to the forward." },
        { text: "There is no butterfly arbitrage", why: "That would need a sufficient condition. Look at $g$ on a wide grid." },
        { text: "The fit is good", why: "The number says nothing about the misses at the quotes." },
      ],
    },
    {
      question: "What makes $g$ large?",
      options: [
        { text: "A steep slope of $w$", why: "The slope enters with a minus sign and lowers $g$, most of all when $w$ is small." },
        { text: "A strong upward bend of $w$", correct: true, why: "The term is $+w''/2$. In the prices it is probability piled up around that strike." },
        { text: "A high volatility everywhere", why: "On a flat smile $g$ is 1 at every level." },
      ],
    },
    {
      question: "Two curves pass all quotes within the bid-ask spread. The density of one of them is negative beyond the last quote. What follows?",
      options: [
        { text: "Nothing, because nobody trades there", why: "Every price or chance that you compute there will be wrong, and a client may ask for exactly such a strike." },
        { text: "The quotes contain an arbitrage", why: "The other curve passes the same quotes and is harmless. So the quotes are fine, and the curve is not." },
        { text: "That curve is unusable there, although it fits as well as the other", correct: true, why: "The quality of the fit is measured at the quotes. The promise is broken elsewhere." },
      ],
    },
    {
      question: "From one day to the next the fitted $b$ rises from 0.04 to 0.13, and $m$ falls from −0.03 to −0.12. The curve between the quotes looks the same. What is the likely reason?",
      options: [
        { text: "Different numbers can give nearly the same curve, and small errors in the quotes choose between them", correct: true, why: "The five numbers are weakly determined when the quotes cover a short range. Compare volatilities at quoted strikes." },
        { text: "The market expects larger jumps", why: "Then the quotes would have moved. They did not." },
        { text: "The program has an error", why: "Possible, but this happens with a correct program too, as the three mornings show." },
      ],
    },
    {
      question: "The lines of total variance of two expiries touch at one strike and do not cross. Is there calendar arbitrage?",
      options: [
        { text: "Yes, touching is already forbidden", why: "The rule is $\\le$. With equal totals the two unit prices are equal, and the trade brings 0." },
        { text: "No, but between the two dates the market has no variance to offer at that strike", correct: true, why: "The rule holds with equality. It is allowed and strange, and a good reason to look at the quotes again." },
        { text: "Only if the volatilities are different too", why: "They must be different: the same total over a longer time is a lower volatility. That alone is no arbitrage." },
      ],
    },
  ],
  cards: [
    { id: "14.4/units", front: "In which units are the no-arbitrage rules for a volatility surface short?", back: "Log-moneyness $k = \\log(K/F_T)$, each expiry with its own forward, and total implied variance $w = \\sigma^2T$." },
    { id: "14.4/butterfly", front: "When is a smooth slice $w(k) > 0$ free of butterfly arbitrage?", back: "If and only if $g(k) \\ge 0$ for all $k$ and $d_+ \\to -\\infty$ for $k \\to \\infty$, with $g = (1 - \\frac{kw'}{2w})^2 - \\frac{(w')^2}{4}(\\frac1w + \\frac14) + \\frac{w''}{2}$." },
    { id: "14.4/calendar", front: "What is the rule across expiries, and when does it hold?", back: "$w(k, T_1) \\le w(k, T_2)$ for $T_1 < T_2$ at every $k$. For known interest rates and dividends that are a known share of the price." },
    { id: "14.4/svi", front: "Write down SVI and say what each number does.", back: "$w = a + b(\\rho(k-m) + \\sqrt{(k-m)^2 + s^2})$. $a$ height, $b$ opening, $\\rho$ tilt, $m$ place, $s$ roundness. Slopes of the arms: $b(\\rho \\pm 1)$." },
    { id: "14.4/lee", front: "What does Lee's bound say, and what does it not say?", back: "Total variance grows at most like $2\\lvert k\\rvert$ far out, if the mean is finite. For SVI $b(1+\\lvert\\rho\\rvert) \\le 2$. It is necessary. It does not exclude arbitrage." },
    { id: "14.4/account", front: "Read $g(k)$ as an account: what costs and what pays?", back: "The slope of $w$ costs, the more so the smaller $w$ is, so most of all for short expiries. The upward bend pays. Steep and straight is dangerous." },
    { id: "14.4/hides", front: "What can a good SVI fit hide?", back: "Arms that no quote supports, numbers that replace each other from day to day, and a negative density just beyond the last quote." },
  ],
  model: {
    title: "SVI for one expiry, with a test line",
    decision: "Whether a fitted smile may be used, and up to which strike.",
    equation: "w(k) = a + b\\bigl(\\rho(k-m) + \\sqrt{(k-m)^2+s^2}\\bigr), \\qquad g(k) \\ge 0",
    assumptions: "European options and a known forward (reasonable). Quotes of one moment with similar errors (doubtful). One bend and straight arms (doubtful before events). Right between and beyond the quotes (false).",
    check: "The density adds up to 1 with the forward as its mean, for a harmful curve too. Only the sign of g finds the problem.",
    matters: "The opening b against the roundness s, and the expiry: short expiries allow far less slope.",
    trust: "Volatilities read from the curve between quotes, if g is positive on a much wider grid.",
    doubt: "The five numbers one by one, and the arms beyond the last quote.",
  },
};
