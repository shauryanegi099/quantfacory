import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "$X$ and $Y$ are independent. You know $\\varphi_X$ and $\\varphi_Y$. How do you get $\\varphi_{X+Y}$?",
      options: [
        { text: "Add them", why: "The random numbers are added, but they sit in an exponent. Adding exponents means multiplying the exponentials, and independence lets the average split." },
        { text: "Multiply them", correct: true, why: "$e^{iu(X+Y)} = e^{iuX}e^{iuY}$, and for independent quantities the average of a product is the product of the averages." },
        { text: "Pair every value of one with every value of the other", why: "That is the direct way, the convolution. It works on the densities. The point of $\\varphi$ is that you no longer have to do it." },
      ],
    },
    {
      question: "A characteristic function comes back to length 1 at $u = \\pi$. What does that say about the random quantity?",
      options: [
        { text: "It has no mean", why: "A missing mean shows up as a corner at $u=0$, not as a return to full length later on." },
        { text: "It is normal", why: "For a normal the arrow shrinks like $e^{-u^2/2}$ and never comes back." },
        { text: "Its values sit on an even grid", correct: true, why: "All arrows point the same way again only if the values differ by whole multiples of $2\\pi/u = 2$. That is the case for a coin with values $+1$ and $-1$." },
      ],
    },
    {
      question: "You simulate $100\\,e^{0.05 + 0.2Z}$ for a stock that should grow to 105.13 on average. What average do you get?",
      options: [
        { text: "107.25", correct: true, why: "$\\mathbb E[e^{0.2Z}] = e^{0.02}$, so the average is $100\\,e^{0.07}$. Taking $0.02$ off the exponent puts it right." },
        { text: "105.13, because Z averages to zero", why: "The exponent averages to 0.05, but the exponential of an average is not the average of the exponential. Good draws gain more than bad draws lose." },
        { text: "103.05, because of volatility drag", why: "The sign is the wrong way round. Without the correction the average is too high. The $-\\sigma^2/2$ is what you add to bring it down." },
      ],
    },
    {
      question: "Why do pricing models with random volatility or jumps use $\\varphi$ and not the MGF or the density?",
      options: [
        { text: "It is easier to simulate", why: "Nothing is simulated here. The point is that a formula exists, and that one integral turns it into a price." },
        { text: "It always exists, and it often has a formula when the density has none", correct: true, why: "Arrows of length 1 always have an average. In the Heston model the function takes a few lines, while the density can only be computed from it." },
        { text: "It contains more information than the density", why: "They contain the same information. Each one fixes the other completely." },
      ],
    },
    {
      question: "You measure $\\varphi$ from 400 observations and find a length of 0.04 at some large $u$. What can you conclude?",
      options: [
        { text: "Nothing. That is the size of the noise", correct: true, why: "An average of 400 arrows that point everywhere still has a length of about $1/\\sqrt{400} = 0.05$." },
        { text: "The distribution is not normal, because a normal would give 0", why: "It would give nearly 0 for the exact function. The measured one still trembles at about $1/\\sqrt n$." },
        { text: "The distribution has fat tails", why: "Fat tails show near $u = 0$, where the curve starts to bend. Far out you mostly see sampling noise." },
      ],
    },
  ],
  cards: [
    { id: "2.11/definitions", front: "Define the MGF and the characteristic function of $X$. Which one always exists, and why?", back: "$M_X(s) = \\mathbb E[e^{sX}]$ and $\\varphi_X(u) = \\mathbb E[e^{iuX}]$. The **characteristic function** always exists, because $e^{iuX}$ always has length 1." },
    { id: "2.11/product", front: "What happens to characteristic functions when you add independent quantities? Where is independence used?", back: "They are **multiplied**. Independence lets the average of the product $e^{iuX}e^{iuY}$ split into a product of averages." },
    { id: "2.11/moments", front: "How do you read $\\mathbb E[X^k]$ from the MGF, and under what condition?", back: "It is the $k$-th derivative at zero, $M_X^{(k)}(0)$. The MGF must be finite in an interval around 0." },
    { id: "2.11/normal", front: "What is $\\mathbb E[e^{\\sigma Z}]$ for a standard normal $Z$, and where does it turn up in a stock model?", back: "$e^{\\sigma^2/2}$. It is why the exponent of a simulated stock needs $-\\sigma^2/2$ to have the right average." },
    { id: "2.11/unique", front: "Why may you conclude that a sum of independent normals is normal from a product of MGFs?", back: "The product has the form of a normal MGF, and by **uniqueness** only one distribution has it." },
    { id: "2.11/corner", front: "The Cauchy distribution has $\\varphi(u)=e^{-|u|}$. What does the corner at 0 mean, and what is the distribution of an average of $n$ draws?", back: "The corner means there is **no mean**. The average has the same function $e^{-|u|}$, so it is distributed like a single draw." },
    { id: "2.11/tail", front: "In words: how does one integral turn $\\varphi$ into $\\mathbb P(X > x)$?", back: "Each wave $\\sin(uy)/u$ is one piece of a switch that is $+\\frac12$ for $y>0$ and $-\\frac12$ for $y<0$. Averaged over $y = X - x$, the waves add up to $\\mathbb P(X>x)-\\frac12$." },
  ],
  model: {
    title: "A ten-day loss from the shape of one day",
    decision: "How much money to hold against a position, so that it runs out in only one ten-day period in 1,000.",
    equation: "\\varphi_n(u) = \\Bigl(1+\\frac{\\nu s^2u^2}{2}\\Bigr)^{-n/\\nu}, \\qquad F(x) = \\frac12-\\frac1\\pi\\int_0^\\infty\\operatorname{Im}\\bigl[e^{-iux}\\varphi_n(u)\\bigr]\\frac{du}{u}",
    assumptions: "The average return is 0 (reasonable over ten days). Rises and falls are alike (doubtful). The days are independent (false).",
    check: "Matches the exact answer for one day and for ten normal days, and agrees with a million simulated periods within their error.",
    matters: "The daily spread. The weight of the daily tails matters much less once ten days are added.",
    trust: "The arithmetic from one day to ten, once the shape of a day and independence are given.",
    doubt: "Independence. When wild days come in clusters, the true ten-day tail is fatter. The model also misses that falls are sharper than rises.",
  },
};
