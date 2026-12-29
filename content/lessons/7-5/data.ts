import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "What is $d(t^2B_t)$?",
      options: [
        { text: "$2tB_t\\,dt + t^2\\,dB_t$", correct: true, why: "$t^2$ is smooth, so there is no corner. And $f = t^2x$ is a straight line in $x$, so there is no bend." },
        { text: "$2tB_t\\,dt + t^2\\,dB_t + t^2\\,dt$", why: "The last part would come from a bend in $x$. But $t^2x$ is a straight line in $x$." },
        { text: "$2t\\,dt\\,dB_t$", why: "That multiplies the two changes. The product rule has each factor times the change of the *other*." },
      ],
    },
    {
      question: "$dX = 3\\,dt + 2\\,dB_1$ and $dY = -1\\,dt + 5\\,dB_2$, with correlation $\\rho = 0.4$. What is $dX\\,dY$?",
      options: [
        { text: "$-3\\,dt$", why: "You multiplied the two drifts. That product belongs to $dt\\,dt$, which is 0." },
        { text: "$10\\,dt$", why: "This is the answer for a correlation of 1. The correlation is missing." },
        { text: "$4\\,dt$", correct: true, why: "$0.4 \\times 2 \\times 5 = 4$. Only the two noises count." },
      ],
    },
    {
      question: "You take $f(t,S) = e^{-rt}S$ with $dS = \\mu S\\,dt + \\sigma S\\,dB$. For which $\\mu$ has $f(t,S_t)$ no drift?",
      options: [
        { text: "$\\mu = r$", correct: true, why: "$d(e^{-rt}S) = (\\mu - r)e^{-rt}S\\,dt + \\sigma e^{-rt}S\\,dB$." },
        { text: "$\\mu = r + \\frac12\\sigma^2$", why: "The half squared volatility belongs to the logarithm, which bends. This $f$ is a straight line in $S$." },
        { text: "$\\mu = 0$", why: "Then the discounted price falls at the rate $r$." },
      ],
    },
    {
      question: "A foreign stock has a volatility of 30%, the exchange rate 10%, and their correlation is $+0.5$. Neither has a trend. What is the trend of the stock's value in your own money?",
      options: [
        { text: "0", why: "That holds only without correlation. Here moves in the same direction are more frequent, and their corners count as plus." },
        { text: "+1.5% a year", correct: true, why: "$\\rho\\sigma_S\\sigma_X = 0.5 \\times 0.3 \\times 0.1 = 0.015$." },
        { text: "+0.75% a year", why: "There is no one half here. The mixed term appears twice in Taylor's formula, once for each order, and that removes the half." },
      ],
    },
    {
      question: "A stock swings with 15%. You own a call whose value assumes 20%, without interest. You keep selling exactly enough shares to remove the slope. What happens on average?",
      options: [
        { text: "You gain, because the bend always adds", why: "The bend adds, but time takes. Time takes at the pace of 20%, and the bend gives only at the pace of 15%." },
        { text: "You lose, because time takes more than the bend gives", correct: true, why: "What is left is $\\frac12V_{SS}S^2(0.15^2 - 0.20^2)\\,dt$, and that is negative." },
        { text: "Neither, because the slope is hedged", why: "Hedging the slope removes $V_S\\,dS$. Time and bend are still there." },
      ],
    },
    {
      question: "Why does the mixed term in Itô's formula, $f_{xy}\\,dX\\,dY$, carry no factor one half?",
      options: [
        { text: "Because $X$ and $Y$ may be correlated", why: "The correlation is inside $dX\\,dY$. It has nothing to do with the factor in front." },
        { text: "Because mixed derivatives are twice as large", why: "They are not. For $f = xy$ the mixed derivative is 1." },
        { text: "Because it appears twice in Taylor's formula, as $f_{xy}$ and as $f_{yx}$", correct: true, why: "$\\frac12f_{xy}\\,dX\\,dY + \\frac12f_{yx}\\,dY\\,dX$, and the two are equal." },
      ],
    },
  ],
  cards: [
    { id: "7.5/time", front: "State Itô's lemma for $f(t, X_t)$ with $dX = a\\,dt + b\\,dB$.", back: "$df = f_t\\,dt + f_x\\,dX + \\frac12f_{xx}b^2\\,dt$, for $f$ with one continuous derivative in $t$ and two in $x$." },
    { id: "7.5/table", front: "Which products of $dt$, $dB_1$ and $dB_2$ survive when you add them up?", back: "$dB_1\\,dB_1 = dt$, $dB_2\\,dB_2 = dt$ and $dB_1\\,dB_2 = \\rho\\,dt$. Every product with a $dt$ is 0." },
    { id: "7.5/product", front: "State Itô's product rule. When does it agree with the school rule?", back: "$d(XY) = X\\,dY + Y\\,dX + dX\\,dY$. The last part is $\\rho\\,b_X b_Y\\,dt$. It is 0 if one of the two paths is smooth or if they are uncorrelated." },
    { id: "7.5/exponential", front: "$S_t = S_0e^{(\\mu - \\sigma^2/2)t + \\sigma B_t}$. What is $dS$?", back: "$\\mu S\\,dt + \\sigma S\\,dB$. The bend of the exponential gives back the $\\frac12\\sigma^2$." },
    { id: "7.5/home", front: "Trend and volatility of a foreign stock in your own money?", back: "Trend $\\mu_S + \\mu_X + \\rho\\sigma_S\\sigma_X$. Volatility $\\sqrt{\\sigma_S^2 + \\sigma_X^2 + 2\\rho\\sigma_S\\sigma_X}$." },
    { id: "7.5/option", front: "Split the change of an option value $V(t,S)$ into three pieces.", back: "$V_t\\,dt$ from time, $V_S\\,dS$ from the slope, $\\frac12V_{SS}\\,\\sigma^2S^2\\,dt$ from the bend. Only the second has a random direction." },
    { id: "7.5/quotient", front: "$X$ and $Y$ have no trend, with volatilities $\\sigma_X, \\sigma_Y$ and correlation $\\rho$. What is the trend of $X/Y$?", back: "$\\sigma_Y^2 - \\rho\\,\\sigma_X\\sigma_Y$, as a share of $X/Y$ per year." },
  ],
  model: {
    title: "A foreign stock in your own money",
    decision: "Whether to hedge the exchange rate of a foreign investment, and which growth to expect.",
    equation: "\\frac{d(SX)}{SX} = (\\mu_S + \\mu_X + \\rho\\,\\sigma_S\\sigma_X)\\,dt + \\sigma_S\\,dB_1 + \\sigma_X\\,dB_2",
    assumptions: "Both prices move without jumps (doubtful). Constant volatilities and one constant correlation (doubtful). Both prices are observed at the same moment (false in most data files).",
    check: "In 4,000 simulated years the corner is −1.00% a year on average, and the volatility at home is 17.30%, next to 17.32% from the formula.",
    matters: "For the hedge, the correlation: below −0.25 the open currency lowers the risk. For the size of the risk, the volatility of the stock: from 10% to 40% it takes the volatility at home from 10.0% to 36.1%.",
    trust: "The product rule itself. With the exact corners it holds to the last digit on every path.",
    doubt: "A correlation measured from daily prices that were noted at different hours. In the made-up data it hides half of the corner.",
  },
};
