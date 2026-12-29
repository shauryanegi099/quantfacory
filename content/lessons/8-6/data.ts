import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "The equation $v_t + 2v_x + \\tfrac12\\cdot 9\\,v_{xx} - 0.04\\,v = 0$ belongs to which path and which cost?",
      options: [
        { text: "$dX = 2\\,dt + 9\\,dB$, cost 4%", why: "The factor of $v_{xx}$ is $\\tfrac12 b^2$, so 9 is the square of the luck." },
        { text: "$dX = 2\\,dt + 3\\,dB$, cost 4%", correct: true, why: "$a = 2$, $b^2 = 9$, and $c = 0.04$ stands in front of $-v$." },
        { text: "$dX = 0.04\\,dt + 3\\,dB$, cost 2", why: "The push stands in front of $v_x$ and the cost in front of $v$." },
      ],
    },
    {
      question: "What does the growth condition on $v$ do in the proof?",
      options: [
        { text: "It makes Itô's lemma applicable", why: "Itô's lemma needs the derivatives of $v$. It does not ask how fast $v$ grows." },
        { text: "It removes the term with $dt$", why: "That term is removed by the equation itself." },
        { text: "It makes sure that a local martingale keeps its average", correct: true, why: "Without a condition the average may leak, and the solution at the start is not the expected payment." },
      ],
    },
    {
      question: "A thousand contracts are each removed at a rate of 5% a year, without payment. The others pay 1 after ten years. Interest is zero. What is one contract worth on average?",
      options: [
        { text: "$e^{-0.5} = 0.61$", correct: true, why: "A contract survives ten years with chance $e^{-0.05 \\times 10}$. It is the same number as a payment of 1 discounted at 5%." },
        { text: "$0.5$", why: "$10 \\times 5\\%$ would be the share removed if the 5% were always taken from the first thousand. They are taken from those that are left." },
        { text: "$1$, because the interest is zero", why: "Removed contracts pay nothing, and that lowers the average as a discount would." },
      ],
    },
    {
      question: "You want the price of a contract on eight shares, today only. What do you compute?",
      options: [
        { text: "A grid with 50 points for each share", why: "That is $50^8$ points, about 39 million millions." },
        { text: "The average over simulated paths from today's prices", correct: true, why: "The error depends on the number of paths, and not on the number of shares in the formula." },
        { text: "Eight prices with one share each, added up", why: "That is right only if the payment is a sum of eight separate payments." },
      ],
    },
    {
      question: "In a record of thirty years a share grew by 9% a year. Interest is 3%. Which growth do the paths get in an average that is meant to be the Black-Scholes price?",
      options: [
        { text: "9%, as in the record", why: "Those paths belong to another equation. Discounted at 3%, their average is a forecast in today's money and no price." },
        { text: "6%, the difference", why: "The extra growth plays no part at all. The push is read off the equation." },
        { text: "3%", correct: true, why: "The equation has $rS$ in front of $V_S$, so the paths grow at $r$." },
      ],
    },
    {
      question: "The rate wanders with mean 4% over the next ten years. Compare $\\mathbb E[e^{-\\int r\\,ds}]$ with $e^{-0.4}$.",
      options: [
        { text: "It is larger", correct: true, why: "$e^{-A}$ is a convex function of the area $A$, so its average is above the value at the average area (Jensen)." },
        { text: "It is equal", why: "Only if the area is certain. Here it varies from path to path." },
        { text: "It is smaller", why: "Paths with low rates gain more than paths with high rates lose." },
      ],
    },
  ],
  cards: [
    { id: "8.6/formula", front: "State the Feynman-Kac formula.", back: "If $v_t + a v_x + \\tfrac12 b^2 v_{xx} - c v = 0$, $v(T,x) = g(x)$, and the growth conditions hold, then $v(t,x) = \\mathbb E[e^{-\\int_t^T c(X_s)ds} g(X_T) \\mid X_t = x]$ with $dX = a\\,dt + b\\,dB$." },
    { id: "8.6/conditions", front: "Which conditions does the step from the equation to the average need?", back: "$a$, $b$ Lipschitz with linear growth, $c$ bounded below, $v$ with continuous derivatives $v_t, v_x, v_{xx}$ and $|v| \\le A(1+|x|^m)$. Otherwise the local martingale may lose its average." },
    { id: "8.6/proof", front: "What is the idea of the proof?", back: "Itô for $Y = D\\,v(s,X_s)$. The equation removes the $dt$ term, so $Y$ is a local martingale. The growth conditions make it a true one, and $v(t,x) = \\mathbb E[Y_T]$." },
    { id: "8.6/killing", front: "What is killing?", back: "Paths are removed at the rate $c(X) \\ge 0$ and pay nothing. A path with total cost $A$ survives with chance $e^{-A}$, so the average equals the one with discounting." },
    { id: "8.6/push", front: "Which push do paths need when their average is a price?", back: "The one in the pricing equation (measure Q). For a share without dividends in Black-Scholes it is $rS$. The growth seen in a record (P) belongs to another equation." },
    { id: "8.6/route", front: "Grid or paths?", back: "One to three dimensions, many starts, or a right to stop early: grid. Many dimensions, or one point only: paths, with an error of $\\sigma_g/\\sqrt n$." },
    { id: "8.6/two-solutions", front: "Give a case where a solution of the equation is not the average.", back: "$dX = X^2\\,dB$, $g(x) = x$: $v = x$ solves the equation, but $\\mathbb E[X_T] < x$. The luck grows faster than linearly." },
  ],
  model: {
    title: "A bond when the rate wanders",
    decision: "Whether to sell a five-year bond at 0.8341.",
    equation: "P = \\mathbb E^{Q}\\Bigl[e^{-\\int_0^T r_s ds}\\Bigr], \\qquad dr = \\kappa(\\theta - r)\\,dt + \\sigma\\,dB",
    assumptions: "The bond is paid for certain (reasonable). One fixed level, constant speed and luck (doubtful). One rate drives all others (false).",
    check: "A constant cost gives the exact discount factor on both routes, the grid agrees with the formula to 0.0001, and the average agrees within its standard error.",
    matters: "The usual level under Q, then the rate today. The size of the luck changes the price by a few hundredths of a percent to a few tenths.",
    trust: "The agreement of the equation and the average.",
    doubt: "A usual level that was read from the record of past rates.",
  },
};
