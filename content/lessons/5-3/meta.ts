import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "sort-the-coins", title: "Three ways to count a heap of coins", line: "Count coins one by one, by value, or in layers. The last two ways are the Lebesgue integral." },
    { slug: "strips-or-layers", title: "Strips or layers", line: "The area under a curve, cut both ways, and a function on which only one of them works." },
    { slug: "call-in-layers", title: "A call is a stack of layers", line: "Each layer of a call pays 1 if the price ends above its level. The option costs the area under a curve." },
  ],
  terms: [
    { id: "measurable", term: "Measurable function", meaning: "A quantity for which every question \"is it at most x?\" is an event. With less information: a quantity that the information settles." },
    { id: "lebesgue-integral", term: "Lebesgue integral", meaning: "The average, or total, that you get by asking how large the set is on which a function takes each value, instead of walking along the axis." },
    { id: "simple-function", term: "Simple function", meaning: "A function that takes only finitely many values. Its integral is a sum of value times size." },
    { id: "integrable", term: "Integrable", meaning: "Having a finite average distance from zero. Only then does a quantity have a well-behaved average." },
    { id: "call-spread", term: "Call spread", meaning: "A call bought and another with a higher strike sold. It pays the rise of the price between the two strikes and no more." },
  ],
  formulas: [
    { name: "Expected value as an integral", tex: "\\mathbb E[X] = \\int_\\Omega X\\,d\\mathbb P", says: "Value times probability, added up over the outcomes. Defined by staircases from below." },
    { name: "Average in layers", tex: "\\mathbb E[X] = \\int_0^\\infty \\mathbb P(X > x)\\,dx \\quad (X \\ge 0)", says: "Add up, over all levels, the chance to be above the level." },
    { name: "One formula for lumps and densities", tex: "\\mathbb E[g(X)] = \\int g(x)\\,dF(x)", says: "It is a sum where F jumps, and the integral of g times the density where F has one." },
    { name: "A call in layers", tex: "C = e^{-rT}\\int_K^\\infty \\mathbb Q(S_T > s)\\,ds", says: "Each layer pays 1 if the price ends above s." },
  ],
};
