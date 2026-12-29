import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A bond position is worth 40 million and has a duration of 6 years. All rates rise by 5 basis points. About how much is lost?",
      options: [
        { text: "24,000", why: "That is the DV01, $40{,}000{,}000 \\times 6 \\times 0.0001$. Rates have moved by five basis points and not by one." },
        { text: "120,000", correct: true, why: "$40{,}000{,}000 \\times 6 \\times 0.0005 = 120{,}000$. That is five times the DV01." },
        { text: "12 million", why: "This multiplies by 5% and not by 5 basis points. A basis point is a hundredth of a percent." },
      ],
    },
    {
      question: "Two bonds without default risk pay out for the last time in ten years. One has a coupon of 2%, the other one of 8%. The curve is the same for both. Which one has the longer duration?",
      options: [
        { text: "The bond with the 2% coupon", correct: true, why: "More of its value comes from the last payment, so the average waiting time is longer." },
        { text: "The bond with the 8% coupon, because it pays more", why: "More money early pulls the average forward in time. The size of the payments counts only as a weight." },
        { text: "Both the same, because both end after ten years", why: "The term is the date of the last payment. The duration averages over all payments." },
      ],
    },
    {
      question: "A book holds ten-year bonds and has sold two-year bonds, so that its DV01 is zero. On one day the ten-year rate rises by 10 basis points and the two-year rate by 2. What happens?",
      options: [
        { text: "Nothing, since the DV01 is zero", why: "Zero means that gains and losses cancel if all rates move by the same amount. These two did not." },
        { text: "The book gains", why: "It would gain if the two-year rate had risen more. The two-year bonds were sold, and they have hardly fallen." },
        { text: "The book loses", correct: true, why: "The ten-year bonds lose ten times their DV01, the short position wins back only two times that amount." },
      ],
    },
    {
      question: "Rates rise by two points at once. You estimate the loss of an ordinary bond with the duration alone. What do you get?",
      options: [
        { text: "Too small a loss", why: "The convexity term $\\frac12 C h^2$ is positive in both directions, so the bond does better than the straight line says." },
        { text: "The exact loss, if the shift is parallel", why: "Even for a parallel shift the price is a curve and not a line. The duration is only its slope today." },
        { text: "Too large a loss", correct: true, why: "The line lies below the curve. For the ten-year bond of this lesson it says 16.8%, and the truth is 15.3%." },
      ],
    },
    {
      question: "A barbell and a bullet have the same value and the same duration. The barbell has more convexity. Why does anybody hold the bullet?",
      options: [
        { text: "Because it can earn more while rates stay quiet, and a twist of the curve can hurt the barbell", correct: true, why: "Convexity pays when rates move together and far. In a market that charges for it, one pays with a lower return on quiet days." },
        { text: "Because convexity is a risk that one should avoid", why: "For the owner of a bond, convexity helps for a parallel shift in either direction. The question is what it costs." },
        { text: "Because the bullet has the smaller DV01", why: "Same value and same duration give the same DV01." },
      ],
    },
  ],
  cards: [
    { id: "16.3/duration", front: "What is the Macaulay duration of a bond?", back: "The average time until its payments arrive, weighted by the value today of each payment. With continuous interest it is also $-V'/V$ for a parallel shift." },
    { id: "16.3/modified", front: "Macaulay and modified duration: when do they differ?", back: "When the yield is quoted with $m$ payments a year: $D_{\\text{mod}} = D_{\\text{Mac}}/(1 + y_m/m)$. For a continuous yield they are equal." },
    { id: "16.3/dv01", front: "What is the DV01, with sign and unit?", back: "$V \\times D \\times 0.0001$, in money per basis point. Here it is positive for the owner of a bond: the money lost when all rates rise by one basis point." },
    { id: "16.3/second", front: "Write the change of value for a parallel shift $h$ to second order.", back: "$\\Delta V/V \\approx -D h + \\frac12 C h^2$, with $C = \\sum w_k t_k^2$." },
    { id: "16.3/spread", front: "Two portfolios have the same duration. Which one has more convexity?", back: "The one whose payments are more spread out: $C = D^2 + \\sum w_k (t_k - D)^2$." },
    { id: "16.3/limits", front: "What does a DV01 of zero protect against?", back: "Small moves in which all rates change by the same amount. It says nothing about a twist of the curve. The DV01 by date shows that." },
    { id: "16.3/immune", front: "Rates jump up once, right after you buy a bond, and then stay. When have you caught up with the plan?", back: "About when the time since the purchase equals the duration. At that date the lower price and the higher income cancel, and convexity leaves a small gain." },
  ],
  model: {
    title: "Duration, convexity and DV01",
    decision: "How much of one bond to sell against another, and how much a bank loses when rates rise.",
    equation: "\\frac{\\Delta V}{V} \\approx -D h + \\tfrac12 C h^2, \\qquad \\text{DV01} = V D \\times 0.0001",
    assumptions: "All zero rates move by the same amount (false on most days). The payments do not depend on rates (reasonable for plain bonds, false for loans that can be repaid early). The move is small (reasonable for a day).",
    check: "The error of the straight line grows with the square of the shift, and that of the parabola with its cube.",
    matters: "Where on the curve the DV01 sits. The total alone does not show it.",
    trust: "The size of the loss for a small move of the whole curve.",
    doubt: "A hedge with a total DV01 of zero that is long one date and short another.",
  },
};
