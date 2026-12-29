import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "best-of-a-hundred", title: "The best of a hundred offers", line: "Look at 37 offers, then take the first that beats them. It finds the very best in 37 of 100 searches." },
    { slug: "stick-in-three", title: "A stick in three pieces", line: "Two random breaks make a triangle one time in four. Break the longer piece again, and it is 39%." },
    { slug: "hth-against-htt", title: "HTH against HTT", line: "Two patterns of the same length. One takes two tosses longer, and still wins half of the races." },
  ],
  terms: [
    { id: "brain-teaser", term: "Brain teaser", meaning: "A short puzzle in an interview. Say aloud how you get to the answer, and not only the answer itself." },
    { id: "first-step-analysis", term: "First-step analysis", meaning: "Asking what can happen in the next step, and writing the answer as an average of the answers after it. It turns a waiting time into a linear equation." },
    { id: "look-then-leap", term: "Look-then-leap rule", meaning: "Look at some offers without taking any. Then take the first one that is better than all of them." },
    { id: "symmetry-argument", term: "Symmetry argument", meaning: "If two cases differ only by their names, they have the same probability. It often replaces a long calculation." },
  ],
  formulas: [
    { name: "The place of the first ace", tex: "\\frac{52 + 1}{4 + 1} = 10.6", says: "The aces cut the other cards into five gaps with the same mean length. For k special cards among n it is (n + 1)/(k + 1)." },
    { name: "Best of n offers", tex: "\\mathbb{P}(\\text{best}) = \\frac{r}{n} \\sum_{k=r+1}^{n} \\frac{1}{k-1}, \\qquad r^* \\approx \\frac{n}{e}", says: "Look at r offers, then take the first that beats them all. For large n the best chance is 1/e, about 37 percent." },
    { name: "Waiting for a pattern", tex: "m_j = 1 + \\tfrac12\\, m_{H(j)} + \\tfrac12\\, m_{T(j)}, \\qquad m_{\\text{done}} = 0", says: "The state j says how much of the pattern is already there. H(j) and T(j) are the states after the next toss." },
  ],
};
