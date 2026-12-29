import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "pond-and-stakes", title: "The pond and the stakes", line: "Good and bad weeks in equal number. Duckweed grows on average, and stakes of the same size do not." },
    { slug: "smooth-noise", title: "Noise that is smooth but very fast", line: "Two ways to follow the same noise, both finer and finer. They settle on two different answers." },
    { slug: "better-scheme", title: "The better scheme is further off", line: "A scheme that is excellent for smooth equations adds eight per cent a year to an average price. More steps do not help." },
  ],
  terms: [
    { id: "midpoint-reading", term: "Midpoint reading", meaning: "Multiply each small move by the average of the position before and after it. On rough paths the limit is the Stratonovich integral." },
    { id: "euler-scheme", term: "Euler scheme", meaning: "Simulate an equation in small steps, with drift and noise size read at the start of each step. It follows the Itô reading." },
    { id: "heun-scheme", term: "Heun scheme", meaning: "Simulate in small steps, with the average of the values at the start and at a trial end of each step. With noise it follows the Stratonovich reading." },
    { id: "smooth-fast-noise", term: "Smooth, fast noise", meaning: "Noise that has a speed at every moment, but changes direction very quickly. As it gets faster, equations with it approach the Stratonovich reading." },
  ],
  formulas: [
    { name: "From Stratonovich to Itô", tex: "\\int_0^T H\\circ dB = \\int_0^T H\\,dB + \\tfrac12\\int_0^T \\beta_t\\,dt", says: "For a position with dH = α dt + β dB. The extra term is half the covariation of position and noise." },
    { name: "The same for an equation", tex: "dX = a\\,dt + b(X)\\circ dB \\iff dX = \\bigl(a + \\tfrac12 b\\,b'\\bigr)dt + b\\,dB", says: "One process, written in two ways. The drift changes by half the noise size times its slope. If the noise size is constant, nothing changes." },
    { name: "The ordinary chain rule", tex: "df(X) = f'(X)\\circ dX", says: "With the midpoint reading, the rule from school holds on rough paths. The price is that the average gain is no longer 0." },
  ],
};
