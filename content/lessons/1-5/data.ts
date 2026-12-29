import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "200 values, bars of width 0.5. One bar holds 30 values. How high is it, if the histogram has a total area of 1?",
      options: [
        { text: "0.15", why: "This is the **share** of the values, $30/200$. In a histogram with area 1 the share is the area of the bar and not its height." },
        { text: "0.30", correct: true, why: "The share is 0.15, and it is the area. Divide by the width: $0.15/0.5 = 0.30$." },
        { text: "30", why: "This is the count. A chart of counts cannot be compared with a density, because its height changes with the number of values and with the width of the bars." },
      ],
    },
    {
      question: "The points of a normal QQ plot lie on a straight line. It crosses the middle at 5 and has the slope 2. What do you know about the data?",
      options: [
        { text: "It is not normal, because the line should have the slope 1", why: "The slope is 1 only for a model with the right spread. A straight line with any slope has the shape of a bell curve." },
        { text: "It has fat tails, because the slope is larger than 1", why: "Fat tails bend the ends away from the line. A steeper line only means more spread." },
        { text: "It looks normal, with mean 5 and spread 2", correct: true, why: "If $X = 5 + 2Z$, every quantile of $X$ is 5 plus twice the quantile of $Z$. That is this line." },
      ],
    },
    {
      question: "In the QQ plot of a share's returns, the left end lies **below** the line and the right end **above** it. What does this mean for a loss limit of one day in 1,000 that comes from the normal model?",
      options: [
        { text: "It is too low: such losses will be larger", correct: true, why: "On the left the real quantiles are lower than those of the model. The loss that is passed once in 1,000 days is larger than the model says." },
        { text: "It is too high: the model is too careful", why: "Then the left end would lie above the line. The normal model is too careful only nearer to the middle, for example at one day in 20." },
        { text: "Nothing, because the middle of the plot is straight", why: "A limit of one day in 1,000 lives in the tail. The middle says nothing about it." },
      ],
    },
    {
      question: "You have 8 times as many values as before. By how much do you narrow the bars of a histogram?",
      options: [
        { text: "To an eighth", why: "Then each bar would hold as many values as before, and luck would not shrink at all. All of the new data would go into detail." },
        { text: "To about a third", why: "That is $1/\\sqrt 8$, the rule for the error of an average. The best width follows the cube root." },
        { text: "To a half", correct: true, why: "The best width is proportional to $n^{-1/3}$, and $8^{-1/3} = 1/2$. Each bar then holds four times as many values." },
      ],
    },
    {
      question: "A QQ plot has a 95% band for each point, made for 250 values from a bell curve. Two points at the lower end lie a little outside. What do you conclude?",
      options: [
        { text: "The data is not normal, with 95% certainty", why: "The band holds for each point on its own. Of truly normal samples, most have at least one point outside somewhere." },
        { text: "Not much yet. This happens often with normal data too", correct: true, why: "In our check, 86% of the truly bell-shaped samples had some point outside such a band. Look at how far the points are out, and at both ends." },
        { text: "The two points are mistakes and should be removed", why: "An unusual value is not a wrong value. Lesson 1.4 shows how to tell a typing mistake: it comes straight back." },
      ],
    },
    {
      question: "Two years of returns are calm, two are wild, and in each year the returns are normal. What does the QQ plot of all four years show?",
      options: [
        { text: "An S, as for fat tails", correct: true, why: "A mixture of a narrow and a wide bell curve has more values near the middle and more far out than one bell curve with the same spread. A QQ plot does not know the order of the days, so it cannot tell you the reason." },
        { text: "A straight line, because each year is normal", why: "Each year alone gives a line, but with a different slope. Mixed together, they do not give one line." },
        { text: "Two straight lines, one for each kind of year", why: "The values are sorted before they are drawn. The plot no longer knows from which year a value comes." },
      ],
    },
  ],
  cards: [
    { id: "1.5/height", front: "How high is a bar of a histogram with total area 1?", back: "Count divided by $n\\,h$: the share of the values, divided by the width of the bar." },
    { id: "1.5/qq", front: "How do you make a QQ plot?", back: "Sort the data. Give the $i$-th smallest value the place $(i-\\tfrac12)/n$. Draw it against the model's value with the same share below it." },
    { id: "1.5/line", front: "What do the height and the slope of a straight QQ plot tell you?", back: "The height at the middle is the mean, and the slope is the spread. Only a wrong **shape** bends the line." },
    { id: "1.5/s", front: "How do fat tails look in a normal QQ plot?", back: "Like an S: the left end below the line and the right end above it." },
    { id: "1.5/width", front: "Why is there a best width for the bars of a histogram?", back: "Wide bars blur the curve. Narrow bars hold few values, so luck decides their height. The best width shrinks like $n^{-1/3}$." },
    { id: "1.5/limits", front: "Returns have fat tails, and you use a normal model with the right spread. Which loss limits are wrong, and in which direction?", back: "Far out (one day in 1,000) the limit is much too **low**. Near the middle (one day in 20) it is a little too **high**." },
    { id: "1.5/hist", front: "Why does a histogram hide the tail?", back: "Its bars there are about as low as one line of dots on the screen. A QQ plot gives each value one dot, so the ten worst days take as much room as any other ten." },
  ],
  model: {
    title: "Is the shape right? Histogram and QQ plot",
    decision: "Whether a loss limit may be read off a fitted bell curve.",
    equation: "\\Bigl(q(p_i),\\; x_{(i)}\\Bigr), \\qquad p_i = \\frac{i-\\tfrac12}{n}, \\qquad h = 3.49\\,\\sigma\\,n^{-1/3}",
    assumptions: "Days are independent (doubtful: large days come in clusters). All days come from one distribution (false over many years). Mean and spread are estimated from the same data (reasonable with many days).",
    check: "The bars have an area of 1. Bell-shaped data gives a line with the right height and slope. In simulated normal samples, about 5% of the points leave the band.",
    matters: "The number of days. With 60 days even very fat tails are missed half of the time.",
    trust: "The shape in the middle, and a clear S at both ends.",
    doubt: "The last three or four points, and any reason for the shape. The plot has forgotten the order of the days.",
  },
};
