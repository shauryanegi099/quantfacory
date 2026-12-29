import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A shuffled deck has 9 cards, and 2 of them are aces. At which place is the first ace, on average?",
      options: [
        { text: "4.5, because one card in 4.5 is an ace", why: "That would be the wait if each card were put back. Here the two aces share the deck with three gaps." },
        { text: "3 and one third", correct: true, why: "$(n+1)/(k+1) = 10/3$. The seven other cards fall into three gaps with $7/3$ each, and the ace is the next card." },
        { text: "5, the middle of the deck", why: "The middle is the average place of a single ace. With two of them, the first one comes earlier." },
      ],
    },
    {
      question: "An interviewer says: \"A stick is broken into three pieces at random. What is the chance of a triangle?\" What is a good first sentence?",
      options: [
        { text: "\"One quarter.\"", why: "This is right for one reading of the question. For another one the answer is 0.386, and you have not said which one you mean." },
        { text: "\"How are the two breaks chosen?\"", correct: true, why: "The answer depends on it. Asking shows that you know what \"at random\" leaves open." },
        { text: "\"I have seen this one before.\"", why: "It is honest, and it may be fine to say so. It does not move the problem forward." },
      ],
    },
    {
      question: "Why does HTH take longer than HTT on average?",
      options: [
        { text: "Because HTH is less likely in any three tosses", why: "Any three given tosses are HTH with probability 1/8 and HTT with probability 1/8." },
        { text: "Because HTT wins the race more often", why: "It does not. Each of them comes first in half of the games." },
        { text: "Because a failure at the last step costs more", correct: true, why: "If you wait for HTT and get H, that H is a new start. If you wait for HTH and get T, nothing is left." },
      ],
    },
    {
      question: "50 offers come in a random order, and only the very best counts. What is a good rule?",
      options: [
        { text: "Look at about 18, then take the first that beats them all", correct: true, why: "$50/e \\approx 18$. This wins with a chance of about 37%." },
        { text: "Look at 25, then take the first that beats them all", why: "It is not bad, because the curve is flat. But in half of the cases the best is already gone, and the chance is about 35%." },
        { text: "Take the first one that seems good", why: "Without a comparison you do not know what is good. Taking an offer blindly wins in 2% of the cases." },
      ],
    },
    {
      question: "You open one of two envelopes and see 100. The other one holds 50 or 200. Why is 125 not its expected value?",
      options: [
        { text: "Because the two cases need not be equally likely after you have seen 100", correct: true, why: "It depends on how the envelopes were filled. They cannot be equally likely for every amount, if the average amount is finite." },
        { text: "Because amounts of money are not random", why: "They are chosen by somebody in a way that you do not know. Treating them as random is allowed. The equal chances are the problem." },
        { text: "Because the average of 50 and 200 is 100", why: "The ordinary average is 125. The one that you get by multiplying and taking the root is 100, but nobody asked for it." },
      ],
    },
    {
      question: "You are stuck in the middle of a puzzle. What helps most?",
      options: [
        { text: "Staying silent until the solution is there", why: "The interviewer cannot see what you are doing. Two minutes of silence look like two minutes without an idea." },
        { text: "Saying what does not work, and going back to a smaller case aloud", correct: true, why: "It shows how you think, it often leads to the pattern, and it gives the other person a chance to help." },
        { text: "Guessing a round number with confidence", why: "A guess is fine if you call it one and say how you would check it. Alone, it shows nothing." },
      ],
    },
  ],
  cards: [
    { id: "21.5/routine", front: "What are the five steps for an interview puzzle?", back: "Ask back. Take a small case. Look for symmetry. Condition on the next step. Check with extreme cases and a simulation in words." },
    { id: "21.5/ace", front: "At which place is the first ace in a deck of 52, and why?", back: "10.6 on average. The 4 aces cut the 48 other cards into 5 gaps with 9.6 cards each, and the ace is the next card." },
    { id: "21.5/stick", front: "When do three pieces of a stick make a triangle, and how likely is it for two random breaks?", back: "If no piece is longer than half. Each piece is too long with probability 1/4, never two at once, so the chance is $1 - 3/4 = 1/4$." },
    { id: "21.5/hth", front: "How long do you wait for HTT and for HTH, and which comes first more often?", back: "8 and 10 tosses on average. Each comes first in half of the games, because the toss after the first HT decides." },
    { id: "21.5/best", front: "How do you find the best of $n$ offers that come one by one?", back: "Look at about $n/e$ of them, then take the first that beats them all. For large $n$ this wins with a chance of $1/e = 0.37$." },
    { id: "21.5/why-best", front: "Why is $\\frac{r}{k-1}$ in the formula for the best of $n$?", back: "The best offer at place $k$ is reached only if nothing before it was taken. So the best of the first $k-1$ must be among the first $r$." },
    { id: "21.5/envelopes", front: "What is wrong with \"the other envelope holds 1.25 times as much on average\"?", back: "Half and double cannot be equally likely for every amount. Both envelopes have the same average, so changing blindly gains nothing." },
  ],
  model: {
    title: "The best of n offers that come one by one",
    decision: "How many offers to look at before you begin to choose.",
    equation: "P(r) = \\frac{r}{n} \\sum_{k=r+1}^{n} \\frac{1}{k-1}, \\qquad r^* \\approx \\frac{n}{e}",
    assumptions: "Any two offers can be compared (reasonable). The number of offers is known (doubtful). All orders are equally likely (false).",
    check: "For 2 to 7 offers, the formula agrees with a count over all orders.",
    matters: "What counts as a success. For the very best of 20 you skip 7, and for a good average 3 or 4. A known range of offers helps most of all.",
    trust: "The rule itself, and a chance of about one in three to end with the best.",
    doubt: "The number 37%, if good offers come early. In the made-up records, skipping four wins 29% and not 40%.",
  },
};
