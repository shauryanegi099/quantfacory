import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "now-or-later", title: "Use it now, or wait?", line: "Fold a tree back and take the larger of two numbers at each node. Three nodes of the put say: now." },
    { slug: "payoff-or-wait", title: "The payoff now against a promise for later", line: "The value of a waiting call never sinks below its payoff. That of a waiting put does." },
    { slug: "where-to-stop", title: "Where to stop", line: "Forty paths and one line. Touch it, and take the money. The best line rises as time runs out." },
  ],
  terms: [
    { id: "early-exercise", term: "Early exercise", meaning: "Using an option before its last day. Only an American option allows it on any day." },
    { id: "exercise-boundary", term: "Exercise boundary", meaning: "For each moment, the share price at which waiting stops being better than using the option now." },
    { id: "snell-envelope", term: "Snell envelope", meaning: "The smallest process that is never below a given payoff and that a player cannot beat on average. It is the value of being allowed to stop at the best time." },
    { id: "bermudan-option", term: "Bermudan option", meaning: "An option that can be used on a few fixed dates. Its value lies between that of the European and that of the American option." },
  ],
  formulas: [
    { name: "American option, one step back", tex: "V_k(S) = \\max\\Bigl(g(S),\\ e^{-r\\Delta t}\\bigl(q\\,V_{k+1}(uS) + (1-q)\\,V_{k+1}(dS)\\bigr)\\Bigr)", says: "The larger of using it now and waiting. Start with the payoff g on the last day." },
    { name: "The best stopping time", tex: "V_0 = \\max_\\tau\\ \\mathbb E^{\\mathbb Q}\\bigl[e^{-r\\tau\\Delta t}\\,g(S_\\tau)\\bigr]", says: "Over all stopping times τ up to the last step. The first time at which V equals the payoff is a best one." },
    { name: "Why a call waits", tex: "C \\ge S - Ke^{-r(T-t)} \\ge S - K", says: "Before the last day, for a share that pays no dividend and an interest rate that is not negative. No model is needed." },
    { name: "Parity for American options", tex: "S - K \\le C - P \\le S - Ke^{-rT}", says: "No dividends, and r not negative. For European options the right side is an equation." },
  ],
};
