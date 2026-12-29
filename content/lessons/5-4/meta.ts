import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "mass-escapes", title: "The chance vanishes, the average stays", line: "A block of area 1 grows thinner and taller until no single future can see it. The average still can." },
    { slug: "slower-cleaner", title: "Ever rarer, and never over", line: "A cleaning machine passes your house less and less often. The chance goes to zero, and the visits never end." },
    { slug: "last-paths", title: "The last paths that react", line: "Move the starting price by a cent, and 20 futures in 100,000 change. Those 20 carry the whole hedge." },
  ],
  terms: [
    { id: "converge-on-average", term: "Convergence on average", meaning: "The average distance between the sequence and its limit shrinks to zero. In mean square, the average squared distance does." },
    { id: "monotone-convergence", term: "Monotone convergence", meaning: "If quantities of at least zero climb to a limit, their averages climb to the average of the limit." },
    { id: "dominated-convergence", term: "Dominated convergence", meaning: "If a sequence settles, and one quantity with a finite average covers every member of it, then the averages settle on the average of the limit." },
    { id: "fatou", term: "Fatou's lemma", meaning: "For quantities of at least zero, the average of the limit is at most the limit of the averages. Mass can get lost on the way, and none can appear." },
    { id: "digital-option", term: "Digital option", meaning: "A contract that pays a fixed amount if the price ends above a level, and nothing otherwise." },
  ],
  formulas: [
    { name: "Four kinds of convergence", tex: "\\begin{aligned} &\\mathbb P(X_n \\to X) = 1 \\\\ &\\mathbb E|X_n - X|^p \\to 0 \\\\ &\\mathbb P(|X_n - X| > \\varepsilon) \\to 0 \\text{ for all } \\varepsilon > 0 \\\\ &F_n(x) \\to F(x) \\text{ where } F \\text{ is continuous} \\end{aligned}", says: "Almost surely, on average, in probability, in distribution. The first two each give the third, and the third gives the fourth." },
    { name: "Monotone convergence", tex: "0 \\le X_1 \\le X_2 \\le \\cdots \\to X \\;\\Rightarrow\\; \\mathbb E[X_n] \\to \\mathbb E[X]", says: "Both sides may be infinite." },
    { name: "Dominated convergence", tex: "X_n \\to X,\\; |X_n| \\le Y,\\; \\mathbb E[Y] < \\infty \\;\\Rightarrow\\; \\mathbb E[X_n] \\to \\mathbb E[X]", says: "One lid Y with a finite average must cover all members of the sequence." },
    { name: "Fatou's lemma", tex: "X_n \\ge 0 \\;\\Rightarrow\\; \\mathbb E\\bigl[\\liminf_n X_n\\bigr] \\le \\liminf_n \\mathbb E[X_n]", says: "In the limit an average can lose mass, and never gain it." },
  ],
};
