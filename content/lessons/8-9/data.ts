import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A drone is steered by the best rule, with square costs for battery and miss. Suddenly the gusts are twice as strong. What changes?",
      options: [
        { text: "The push at each place and the average bill", why: "The size of the luck multiplies only $\\frac12v_{xx}$, which does not contain the push." },
        { text: "Only the average bill", correct: true, why: "$\\sigma$ stands in $q(t)$ and not in $u^* = -x/(k+s)$. This needs square costs. With other costs the rule can change." },
        { text: "Only the push", why: "Stronger gusts make larger misses, so the bill must grow." },
      ],
    },
    {
      question: "You simulate a rule and add, at each moment, the bill so far and the value function at the present place. The average of this sum rises between hour 2 and hour 3, and is level otherwise. What do you learn?",
      options: [
        { text: "The rule makes its mistakes between hour 2 and hour 3", correct: true, why: "For the best rule the sum is level on average. Each climb is the average cost of not acting in the best way." },
        { text: "The luck was bad between hour 2 and hour 3", why: "In an average over many paths luck cancels." },
        { text: "The value function must be wrong", why: "Possible, but if it solves the equation, a climb is what a rule that is not the best one produces." },
      ],
    },
    {
      question: "At a level $L$ the value curve of a perpetual put leaves the payoff line in a corner, and from there it runs above the line. What should you do?",
      options: [
        { text: "Act at a higher price", why: "At higher levels the corner becomes sharper, and the value is lower." },
        { text: "Keep $L$: the value is above the payoff everywhere", why: "Being above the payoff is necessary and not enough. A better level lifts the whole curve." },
        { text: "Act at a lower price", correct: true, why: "The corner says that waiting a little longer is worth more. At the best level it is gone." },
      ],
    },
    {
      question: "What does the verification theorem prove, starting from a smooth solution of the HJB equation with the right growth?",
      options: [
        { text: "That this solution is the smallest average bill, and that the rule found from it reaches it", correct: true, why: "The first part holds for every allowed rule, and the second needs that the path under $u^*$ exists and that the rule is allowed." },
        { text: "That the value function is always smooth", why: "It is not always. Smoothness is a condition of the theorem and not a result." },
        { text: "That a grid finds the best rule", why: "The theorem says nothing about numerical methods." },
      ],
    },
    {
      question: "Interest rises from 5% to 10%, the volatility stays at 20%. Where should the owner of a perpetual put with strike 100 act now?",
      options: [
        { text: "Lower than before, near 56", why: "With interest at 10%, $\\gamma$ doubles. A larger $\\gamma$ brings the level closer to the strike." },
        { text: "Higher than before, near 83", correct: true, why: "$\\gamma = 0.2/0.04 = 5$ and $L = 500/6 = 83.3$. Waiting for the 100 has become more expensive." },
        { text: "At 71.4, as before", why: "$L = \\gamma K/(1+\\gamma)$ depends on the interest rate through $\\gamma = 2r/\\sigma^2$." },
      ],
    },
    {
      question: "The desk made a plan in the morning that is the best of all fixed plans. Why does the feedback rule still cost less?",
      options: [
        { text: "It trades more slowly", why: "On average both sell at the same speed and end at the same place." },
        { text: "It knows where the position will go", why: "It uses only the present position. Knowing the future is not allowed." },
        { text: "It reacts to what the clients have done so far", correct: true, why: "The plan leaves all the clients' luck in the final position. The rule takes a part of it out in each hour." },
      ],
    },
  ],
  cards: [
    { id: "8.9/hjb", front: "Write the HJB equation for $dX = u\\,dt+\\sigma\\,dB$, cost $f(x,u)$ per unit of time and $g$ at the end (smallest average cost).", back: "$v_t+\\min_u\\{u\\,v_x+f(x,u)\\}+\\frac12\\sigma^2v_{xx} = 0$, $v(T,x) = g(x)$." },
    { id: "8.9/verify", front: "What is the idea of verification?", back: "$M$ = paid so far + $v$(now). By Itô and the equation its drift is $\\ge 0$ for every allowed rule and $0$ for $u^*$. So $\\mathbb E[M_T] \\ge v$, with equality for $u^*$. Needs smooth $v$, growth conditions, and a path under $u^*$." },
    { id: "8.9/steer", front: "Best steering with cost $k u^2$ per unit of time and $x^2$ at the end?", back: "$u^* = -x/(k+s)$ with $s$ the time left. The size of the luck is not in it. It only adds $\\sigma^2k\\ln(1+s/k)$ to the bill." },
    { id: "8.9/stop", front: "Which equation does the value of an optimal stopping problem without a last day satisfy (payoff $g$, share under Q)?", back: "$\\max\\{g-V,\\ rSV'+\\frac12\\sigma^2S^2V''-rV\\} = 0$: at each price either act, $V = g$, or wait, and then the pricing equation holds." },
    { id: "8.9/smooth", front: "What is smooth fit?", back: "At the best level the value touches the payoff without a corner: $V'(L) = g'(L)$. It takes the place of the missing condition for the unknown border." },
    { id: "8.9/perpetual", front: "Perpetual put, no dividends, $r>0$, constant $\\sigma$: when to act, and what is it worth?", back: "$\\gamma = 2r/\\sigma^2$, $L = \\gamma K/(1+\\gamma)$, $V(S) = (K-L)(S/L)^{-\\gamma}$ for $S \\ge L$. With 5% and 20%: act at 71.4, value 12.32 at the strike 100." },
    { id: "8.9/flat", front: "How much does a slightly wrong rule cost?", back: "Little. The bill is flat around its smallest value, so a small error in the rule costs only something of the order of its square." },
  ],
  model: {
    title: "Steering a position to the close",
    decision: "How fast to trade now, given the position and the hours left.",
    equation: "v_t+\\min_u\\{u\\,v_x+k\\,u^2\\}+\\tfrac12\\sigma^2v_{xx} = 0, \\qquad v(T,x) = x^2",
    assumptions: "Clients buy and sell with equal chance and do not react (reasonable). The cost grows with the square of the speed (doubtful). The luck is the same in each hour (false).",
    check: "The grid approaches the formula with order one, and on 40,000 simulated days the rule costs what was promised and less than four other rules.",
    matters: "The price of trading and the hours left. The size of the luck changes the bill and not the rule.",
    trust: "The form of the rule: present position and time left, not a schedule.",
    doubt: "The promised bill, if the law of costs is a guess.",
  },
};
