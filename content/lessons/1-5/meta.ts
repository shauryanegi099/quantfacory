import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "pairs-in-order", title: "Pairs in order", line: "Give every sorted value a partner in the model. If the shape is right, the pairs lie on a straight line." },
    { slug: "how-many-bars", title: "How many bars?", line: "Wide bars blur a histogram and narrow bars fill it with luck. In between lies a best width." },
    { slug: "tail-in-hiding", title: "A tail in hiding", line: "Ten years of returns look like a bell in one chart and walk out of the band in the other." },
  ],
  terms: [
    { id: "histogram", term: "Histogram", meaning: "Bars that show how many values fall into each range. With a total area of 1 it can be compared with a density." },
    { id: "qq-plot", term: "QQ plot", meaning: "A chart of the sorted data against the quantiles where a model expects them. A straight line means that the shape of the model fits." },
    { id: "fat-tails", term: "Fat tails", meaning: "Values far from the middle come much more often than in a bell curve with the same spread." },
    { id: "pointwise-band", term: "95% band (for each point)", meaning: "A range that holds each single point in 95 of 100 samples. All points together lie inside much less often." },
  ],
  formulas: [
    { name: "Height of a histogram bar", tex: "\\text{height} = \\frac{\\text{count}}{n\\,h}", says: "n values, bars of width h. Then the bars have a total area of 1 and can stand under a density." },
    { name: "Bar width for a bell curve (Scott)", tex: "h = 3.49\\,\\sigma\\,n^{-1/3}", says: "The width with the smallest average squared error for n independent values from a normal distribution." },
    { name: "The points of a QQ plot", tex: "\\bigl(q(p_i),\\; x_{(i)}\\bigr), \\qquad p_i = \\frac{i-\\tfrac12}{n}", says: "The i-th smallest value against the value with the same share below it in the model." },
    { name: "Straight line in a QQ plot", tex: "X = a + bZ,\\; b>0 \\;\\Rightarrow\\; q_X(p) = a + b\\,q_Z(p)", says: "The height of the line is the shift a and its slope is the scale b. Apart from luck, only a wrong shape bends it." },
  ],
};
