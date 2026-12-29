import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "weights-on-patients", title: "The same patients, counted differently", line: "Two hospitals and their success rates. Give each patient a weight for your town, and the better one changes." },
    { slug: "tilt-the-bell", title: "Tilt the bell", line: "A thousand draws that never move describe another bell curve as soon as they are weighted." },
    { slug: "simulate-the-crash", title: "Go where the crash is", line: "Simulate the rare event itself, weight each future back, and a price that would not settle settles." },
  ],
  terms: [
    { id: "change-of-measure", term: "Change of measure", meaning: "Replacing the probabilities of a model by others on the same outcomes. Averages under the new ones are weighted averages under the old ones." },
    { id: "radon-nikodym", term: "Radon-Nikodym derivative", meaning: "The weight of each outcome that turns averages under one probability into averages under another. In finite cases: new probability divided by old." },
    { id: "absolutely-continuous", term: "Absolutely continuous", meaning: "One probability is absolutely continuous with respect to another if it gives zero to every event to which the other gives zero." },
    { id: "equivalent-measures", term: "Equivalent probabilities", meaning: "Two probabilities that agree on what is impossible. They may disagree on everything else." },
    { id: "importance-sampling", term: "Importance sampling", meaning: "Simulating from other probabilities than the ones you want, so that rare and costly outcomes come up often, and weighting each draw to make up for it." },
    { id: "effective-draws", term: "Effective number of draws", meaning: "How many equally weighted draws a weighted sample is worth. A few very large weights make it small." },
  ],
  formulas: [
    { name: "Change of measure", tex: "\\mathbb E_{\\mathbb Q}[X] = \\mathbb E_{\\mathbb P}[L\\,X], \\qquad L = \\frac{d\\mathbb Q}{d\\mathbb P}", says: "Weight each outcome with L and average under the old probability. The weights are at least 0 and average 1." },
    { name: "When it is possible", tex: "\\mathbb P(A) = 0 \\;\\Rightarrow\\; \\mathbb Q(A) = 0", says: "The new probability must not allow what the old one rules out. Then the weight exists (Radon-Nikodym)." },
    { name: "Moving a bell by θ", tex: "L = e^{\\theta Z - \\theta^2/2}", says: "Z is standard normal under P and normal with mean θ and variance 1 under Q." },
    { name: "Best guess under new weights", tex: "\\mathbb E_{\\mathbb Q}[X \\mid \\mathcal G] = \\frac{\\mathbb E_{\\mathbb P}[L X \\mid \\mathcal G]}{\\mathbb E_{\\mathbb P}[L \\mid \\mathcal G]}", says: "Weight, average over what is still possible, and divide by the average weight there." },
  ],
};
