import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "shared-birthdays", title: "One more person walks in", line: "Drop birthdays on a calendar and see how soon two of them meet." },
    { slug: "every-selection", title: "Every inspection that could happen", line: "All 220 ways to check 3 stalls out of 12, sorted into those that find the fault and those that miss it." },
    { slug: "ten-good-years", title: "Ten good years in a row", line: "A thousand managers guess every year. One of them ends up looking like a genius." },
  ],
  terms: [
    { id: "sample-space", term: "Sample space", meaning: "The list of everything that could happen, written so that exactly one entry does happen. Its entries are called outcomes." },
    { id: "event", term: "Event", meaning: "A set of outcomes that you give a name to, such as \"at least one fault is found\". It happens when the outcome is in the set." },
    { id: "complement", term: "Complement", meaning: "Everything in the sample space that is not in the event. Its probability is 1 minus that of the event." },
    { id: "permutation", term: "Permutation", meaning: "A choice of things in which the order counts, such as first, second and third place." },
    { id: "combination", term: "Combination", meaning: "A choice of things in which the order does not count, such as three stalls to check. Written C(n, k), read \"n choose k\"." },
    { id: "factorial", term: "Factorial", meaning: "The number of ways to put n things in order: n × (n − 1) × … × 1, written n!. By agreement 0! = 1." },
    { id: "track-record", term: "Track record", meaning: "The list of past results that a manager or a strategy shows to investors." },
  ],
  formulas: [
    { name: "Equally likely outcomes", tex: "\\mathbb P(A) = \\frac{|A|}{|\\Omega|}", says: "Count what you want, divide by all there is. Only when every outcome has the same probability." },
    { name: "The opposite event", tex: "\\mathbb P(\\text{at least one}) = 1 - \\mathbb P(\\text{none})", says: "One product instead of a long sum." },
    { name: "One event or the other", tex: "\\mathbb P(A\\cup B) = \\mathbb P(A) + \\mathbb P(B) - \\mathbb P(A\\cap B)", says: "What lies in both was counted twice, so take it away once." },
    { name: "Choosing k from n", tex: "\\binom nk = \\frac{n!}{k!\\,(n-k)!}", says: "The number of ways when order does not count." },
    { name: "Shared birthdays", tex: "1 - \\frac{365\\cdot 364\\cdots(365-n+1)}{365^n} \\ge 1 - e^{-n(n-1)/730}", says: "Matches grow with the number of pairs, not the number of people." },
  ],
};
