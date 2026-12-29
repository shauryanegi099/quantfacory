import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "You run a simulation with seed 5, and then again with seed 5. Both give exactly 12.37. What have you learned from the second run?",
      options: [
        { text: "The answer is very precise", why: "Both runs used the same random numbers, so they had to agree. This says nothing about the error." },
        { text: "The program repeats itself, and nothing about the error", correct: true, why: "The same seed gives the same list of numbers. For a second opinion you need another seed, or more runs." },
        { text: "The generator is broken, because random numbers never repeat", why: "They are calculated from the seed. Repeating them on purpose is what a seed is for." },
      ],
    },
    {
      question: "A simulation with 2,500 runs has a 95% error of ±0.40. You want ±0.10. How many runs do you need in total?",
      options: [
        { text: "5,000", why: "Twice the runs shrink the error only by $\\sqrt2$, to about ±0.28." },
        { text: "10,000", why: "Four times the runs halve the error, to ±0.20. You need a quarter." },
        { text: "40,000", correct: true, why: "A quarter of the error needs $4^2 = 16$ times the runs, and $16 \\times 2{,}500 = 40{,}000$." },
      ],
    },
    {
      question: "Each round multiplies your money by 1.5 or by 0.6, with chance ½ each and independent rounds. What happens over many rounds?",
      options: [
        { text: "The average falls and the middle falls", why: "The average is multiplied by $(1.5 + 0.6)/2 = 1.05$ in each round, so it grows." },
        { text: "The average grows and the middle falls", correct: true, why: "The average is multiplied by 1.05 per round. For the middle, two rounds multiply by $1.5 \\times 0.6 = 0.9$." },
        { text: "Both grow, because the bet is favourable", why: "Favourable means that the average grows. The player in the middle meets one good round for each bad one, and $1.5 \\times 0.6$ is less than 1." },
      ],
    },
    {
      question: "You want to know which of two trading rules is better, and you can afford 200 simulated years for each. What is the best plan, if a year that is good for one rule is usually good for the other?",
      options: [
        { text: "Run both rules on the same 200 simulated years", correct: true, why: "Then good and bad years hit both rules alike and mostly cancel in the difference. What is left comes from the rules." },
        { text: "Use a new seed for each rule, so that the comparison is fair", why: "Then one rule may get the lucky years. The difference holds the luck of both simulations." },
        { text: "Run each rule with several seeds and compare the best results", why: "The best of several runs measures luck above all. It also gets better with every seed you add." },
      ],
    },
    {
      question: "A program sets `rng = np.random.default_rng(seed=1)` inside the loop over 10,000 players. What comes out?",
      options: [
        { text: "The same as with one line before the loop, only slower", why: "Before the loop, the generator moves on from player to player. Inside, it goes back to the start each time." },
        { text: "10,000 copies of one player, with a standard deviation of 0", correct: true, why: "Every player starts at the same place of the same list and gets the same coins. The simulation has one run and not 10,000." },
        { text: "An error, because a seed can be used only once", why: "Python does not complain. That is what makes this mistake dangerous." },
      ],
    },
    {
      question: "A simulation reports an average of 309 ± 25. The exact value is 344. Each run gives a small amount, and about one in a thousand gives a huge one. What is the most likely explanation?",
      options: [
        { text: "The formula $1.96\\,s/\\sqrt N$ holds only for coins", why: "It holds for any independent runs with a finite standard deviation, if there are enough of them." },
        { text: "The seed was a bad one and should be replaced", why: "No seed is good or bad. If the answer depends so much on the seed, there are too few runs for this question." },
        { text: "The sample holds too few huge results, so both the average and the ± came out too small", correct: true, why: "The ± is measured from the same runs as the average. If the rare results are missing, neither number knows about them." },
      ],
    },
  ],
  cards: [
    { id: "1.6/seed", front: "What does a seed do, and what does the same seed twice tell you about the error?", back: "It sets the first state of the generator and so fixes the whole list of random numbers. The same seed twice gives the same answer, and says **nothing** about the error." },
    { id: "1.6/coin", front: "How do you turn a random number $u$ between 0 and 1 into an event of probability $p$?", back: "Let the event happen when $u < p$. Because $u$ is evenly spread, that has the chance $p$." },
    { id: "1.6/middle", front: "Money is multiplied by $a$ or $c$, each with chance ½, in independent rounds. How do the average and the middle grow per round?", back: "The average by $\\frac{a+c}{2}$, the middle by $\\sqrt{ac}$. The second is smaller unless $a = c$." },
    { id: "1.6/runs", front: "How many independent runs give a 95% range of $\\pm h$?", back: "$N = (1.96\\,s/h)^2$, with $s$ the standard deviation of one run, if it is finite and $N$ is large. Half the error costs four times the runs." },
    { id: "1.6/same-luck", front: "Why compare two rules on the same random numbers?", back: "If the same luck helps both rules, it cancels in the difference, and far fewer runs are enough to see which rule is better." },
    { id: "1.6/rare", front: "When is the reported error of a simulation too small?", back: "When a few rare, huge results carry the average. A sample that misses them gives too low an average **and** too small an error." },
  ],
  model: {
    title: "A repeated bet with a fixed share",
    decision: "What share of the money to stake each time in a game that is good on average.",
    equation: "W_n = W_0\\,G_1 G_2 \\cdots G_n, \\qquad G_k = 1 + bf \\ \\text{or}\\ 1 - f",
    assumptions: "The generator's numbers behave like independent draws (reasonable). The same share each time (reasonable). Good and bad are equally likely, with fixed odds (doubtful). One round says nothing about the next (false for weather).",
    check: "Counting all sequences gives 66.41% losers, which the simulation hits, and an average of 343.71, which it misses by 2.7 standard errors because very rich players are rare.",
    matters: "The share at stake. Above one sixth the player in the middle loses, although the average keeps growing.",
    trust: "It for the choice between stakes, compared on the same random numbers.",
    doubt: "The average as a forecast for one person, and any error that a few huge results decide.",
  },
};
