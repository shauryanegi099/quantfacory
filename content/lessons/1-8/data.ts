import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You know that a root lies between 0 and 1. About how many halvings give you six decimals?",
      options: [
        { text: "6", why: "One halving gives less than one third of a decimal digit. You need about 3.3 of them for each digit." },
        { text: "20", correct: true, why: "$2^{20}$ is about a million, so the range is then narrower than $0.000001$." },
        { text: "1,000,000", why: "That would be a search through every possible value. Halving throws away half of what is left each time." },
      ],
    },
    {
      question: "Newton's method has an error of 0.001 near a root with a normal slope. About how large is the error after the next step?",
      options: [
        { text: "0.0005", why: "That is halving. Newton uses the slope, and near the root it gains far more." },
        { text: "Zero", why: "It would be zero for a straight line. A curve bends away from its tangent, and that small gap is what remains." },
        { text: "About a millionth, times a constant", correct: true, why: "The new error is the old one *squared*, times $f''/(2f')$. That is why the number of correct digits roughly doubles." },
      ],
    },
    {
      question: "A search reports a yield of exactly 0.00%, and 0% was the lower end of the range. What is the first thing you check?",
      options: [
        { text: "Whether the function has different signs at both ends of the range", correct: true, why: "If it does not, halving slides to one end and stops there. It never notices that the answer lies outside." },
        { text: "Whether the search made enough tries", why: "It made enough. The range is very narrow, and it is in the wrong place." },
        { text: "Whether the stopping rule is strict enough", why: "A stricter rule would only bring you closer to 0%." },
      ],
    },
    {
      question: "Why can one wrong start send Newton's method far away on a bond?",
      options: [
        { text: "Because the price jumps there", why: "The price curve is smooth everywhere. A jump is not needed." },
        { text: "Because a bond can have several yields", why: "With only positive payments there is exactly one. The trouble comes from the way to it." },
        { text: "Because the curve is flat at high yields, and the step is the miss divided by the slope", correct: true, why: "A large miss divided by a slope near zero is a huge step. From 30% it goes to −62%." },
      ],
    },
    {
      question: "A search stops when the price is right to 0.01. For a bill that pays 100 in three months, how wrong can the yield be?",
      options: [
        { text: "By about 0.01 basis points", why: "That mixes up price and yield. You have to divide by the slope of the price." },
        { text: "By about 4 basis points", correct: true, why: "The slope is about $-0.25 \\times 100 = -25$. So $0.01/25 = 0.0004$. For a ten-year bond the same rule would be right to 0.1 basis points." },
        { text: "By 1 percentage point", why: "This would need a price error of 0.25. But for a bill of a few days even 0.01 is a large error." },
      ],
    },
    {
      question: "You find the *lowest point* of a smooth function with a computer that has 16 digits. How many digits of its place can you hope for?",
      options: [
        { text: "All 16", why: "At a lowest point the slope is zero. Moving by $10^{-10}$ changes the value by about $10^{-20}$, and no computer number shows that." },
        { text: "About 8", correct: true, why: "Near the lowest point the function grows with the *square* of the distance. A distance of $10^{-8}$ changes it in the 16th digit, and anything closer is invisible." },
        { text: "Only one or two", why: "Eight is the usual limit for a well-behaved function. That is plenty for most uses, but it is not sixteen." },
      ],
    },
  ],
  cards: [
    { id: "1.8/yield", front: "What is the yield of a bond?", back: "The one yearly rate at which all its payments are together worth its price today. There is no general formula for it, so it is found by a search." },
    { id: "1.8/halving", front: "What does halving need, and what does it promise?", back: "A continuous function with different signs at both ends of the range. Then $n$ rounds shrink the range by $2^n$, about 3.3 rounds for each digit." },
    { id: "1.8/newton", front: "Write down one step of Newton's method and say it in words.", back: "$y - f(y)/f'(y)$. Follow the tangent to where it reaches zero. Near the root the number of correct digits roughly doubles." },
    { id: "1.8/fail", front: "Name three ways in which a root search goes wrong.", back: "A **flat slope** makes a wild step. A **range without a change of sign** leads to its edge. A **stopping rule** on the price can end too early where the curve is flat." },
    { id: "1.8/miss", front: "The price is right to within $e$. How wrong can the yield be?", back: "About $e$ divided by the size of the slope. A flat curve makes a small miss in price a large error in the yield." },
    { id: "1.8/both", front: "How do good programs join halving and Newton?", back: "They keep a range that surely holds the answer. They take Newton's step if it lands inside, and halve if it does not." },
    { id: "1.8/minimum", front: "Why is the place of a lowest point known to only about 8 digits?", back: "The function is flat there. A distance $d$ changes it by about $d^2$, and the computer cannot see changes below $10^{-16}$." },
  ],
  model: {
    title: "The yield of a bond",
    decision: "Which of two bonds pays more for the same money and time.",
    equation: "\\sum_{t=1}^{T} C e^{-yt} + 100\\,e^{-yT} = \\text{price}",
    assumptions: "All payments come in full and on time (doubtful for weak borrowers). One rate holds for all dates (false: rates differ by date). The price is one at which you can trade (doubtful for rarely traded bonds).",
    check: "A zero-coupon bond has the formula log(100/price)/T. For 2,000 bonds with a known yield, price and back gives the yield again. Two methods and a library agree.",
    matters: "The start of the search, for Newton. The time to run, for the precision of the answer: short bonds turn a tiny error in price into a large one in yield.",
    trust: "A yield that lies inside a tested range and gives back the price.",
    doubt: "A yield that equals an end of the range, any yield of a bond with a few days to run, and one yield used for bonds of different lengths.",
  },
};
