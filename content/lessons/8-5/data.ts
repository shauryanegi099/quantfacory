import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "For $dX = 3\\,dt + 2\\,dB$ and $f(x) = x^2$, what is $Lf(x)$?",
      options: [
        { text: "$6x$", why: "This is the push alone, $a f'$. The luck adds $\\tfrac12 b^2 f''$." },
        { text: "$6x + 4$", correct: true, why: "$a f' = 3 \\times 2x$ and $\\tfrac12 b^2 f'' = \\tfrac12 \\times 4 \\times 2 = 4$." },
        { text: "$6x + 8$", why: "The factor one half in front of $b^2 f''$ is missing." },
      ],
    },
    {
      question: "In the backward equation $u_t = a\\,u_x + \\tfrac12 b^2 u_{xx}$, what is $x$?",
      options: [
        { text: "The place where the path starts", correct: true, why: "$u(t,x)$ is the expected value of $g(X_t)$ from the start $x$. The question $g$ is fixed." },
        { text: "The place where the path is after the time $t$", why: "That is the variable of the forward equation, whose solution is a density." },
        { text: "The average place of the path", why: "An average would be one number. Here $u$ is a function of every possible start." },
      ],
    },
    {
      question: "You need the chance to end above 50 different levels, from one start. What do you solve?",
      options: [
        { text: "The backward equation, 50 times", why: "That works, and it is 50 times the work. Each backward run answers one question for every start." },
        { text: "The backward equation, once", why: "One backward run belongs to one level. The others would still be missing." },
        { text: "The forward equation, once", correct: true, why: "One forward run gives the whole density for one start. The 50 chances are areas under it." },
      ],
    },
    {
      question: "Why does the push have a minus sign in the forward equation $p_t = -(ap)_y + \\tfrac12(b^2p)_{yy}$?",
      options: [
        { text: "Because time runs backward in it", why: "In the forward equation time runs ahead. The sign has another reason." },
        { text: "Because one integration by parts changes the sign once", correct: true, why: "Moving one derivative from $f$ to $p$ gives a minus. Moving two gives two of them, so the luck keeps its plus." },
        { text: "Because the push is always downward", why: "The sign of $a$ is free. A positive push still has the minus in front of the derivative." },
      ],
    },
    {
      question: "A process has no push, reflecting walls at 0 and 10, and luck $b = 1$ below 5 and $b = 3$ above 5. How is the chance divided in the long run?",
      options: [
        { text: "Half and half, since no step is pushed", why: "Fair steps do not make an even crowd. Where steps are long, the place is left sooner." },
        { text: "Three quarters below 5", why: "The density goes with $1/b^2$ and not with $1/b$." },
        { text: "Nine tenths below 5", correct: true, why: "$p = C/b^2$ gives a density nine times as high in the lower half: 90% against 10%." },
      ],
    },
    {
      question: "Two processes have the same stationary density. What do you know about them?",
      options: [
        { text: "They have the same push and the same luck", why: "Double both $a$ and $b^2$: the ratio $2a/b^2$ stays, and the density too. Only the clock runs faster." },
        { text: "Push and luck fit together by one equation, but one process may run much faster", correct: true, why: "Without flow at the ends the shape gives $(b^2p)' = 2ap$, one equation for two functions. It does not show the speed. For that one has to look at how the path moves in time." },
        { text: "They return to their mean equally fast", why: "The two gaps of lesson 8.3 had the same long-run width and very different half-lives." },
      ],
    },
  ],
  cards: [
    { id: "8.5/generator", front: "What is the generator of $dX = a(X)\\,dt + b(X)\\,dB$?", back: "$Lf = a f' + \\tfrac12 b^2 f''$, the expected rate of change of $f(X)$ at the place $x$, for $f$ with two continuous derivatives (and an integral against $dB$ with mean zero)." },
    { id: "8.5/backward", front: "Write the backward equation and say what the variable is.", back: "$u_t = a\\,u_x + \\tfrac12 b^2 u_{xx}$ with $u(0,x) = g(x)$. The variable $x$ is the start, and $u(t,x) = \\mathbb E[g(X_t) \\mid X_0 = x]$." },
    { id: "8.5/forward", front: "Write the forward equation and say what the variable is.", back: "$p_t = -(a\\,p)_y + \\tfrac12 (b^2 p)_{yy}$. The variable $y$ is the end point, and $p(t,y)$ is the density of $X_t$ for one start, if there is a smooth one." },
    { id: "8.5/adjoint", front: "How are the two equations related?", back: "$\\int (Lf)\\,p\\,dy = \\int f\\,(L^*p)\\,dy$, by integration by parts. On a grid, $L^*$ is the transposed matrix. One integration by parts gives the minus of the push, two give the plus of the luck." },
    { id: "8.5/stationary", front: "How do you find a stationary density in one dimension?", back: "Set the flow to zero: $(b^2p)' = 2ap$, so $p = \\frac{C}{b^2}\\exp\\int\\frac{2a}{b^2}$. It needs a finite total and ends where nothing is lost." },
    { id: "8.5/choice", front: "Many strikes and one stock price today: forward or backward?", back: "Forward, one run gives the density of the end. Backward gives one payoff for every start." },
    { id: "8.5/calm", front: "Without any push, where do paths gather, if walls keep them in?", back: "Where the luck is small: $p = C/b^2$. Steps twice as long make a place four times as empty." },
  ],
  model: {
    title: "A density on a grid",
    decision: "Whether a limit on the variance is likely to be broken, and whether to run the forward or the backward equation.",
    equation: "p_t = -(a\\,p)_v + \\tfrac12\\,(b^2p)_{vv}, \\qquad a = \\kappa(\\theta - v),\\ \\ b = \\xi\\sqrt v",
    assumptions: "The next move depends only on the present variance (reasonable). The luck grows like the square root of the variance (doubtful). No jumps (false).",
    check: "Chances above five levels within three standard errors of 200,000 exact draws, and the long run against the exponential density.",
    matters: "The start, for the next quarter. After two years the speed of return and the size of the luck.",
    trust: "The two equations, once push and luck are given.",
    doubt: "The far end of a long-run law that was fitted with a mean and a standard deviation only.",
  },
};
