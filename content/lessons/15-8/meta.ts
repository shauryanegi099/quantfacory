import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "density-in-a-tub", title: "A density in a tub", line: "Standing waves between two walls add up to the density of a share. Move the walls, and see what the price loses." },
    { slug: "damped-price", title: "A price that has to be damped", line: "A call price does not die out for low strikes. A factor repairs that, until it lifts the other side." },
    { slug: "two-roads-one-price", title: "Two roads to one price", line: "Simulated futures and waves race to the same price. One road is a gentle slope, the other a cliff." },
  ],
  terms: [
    { id: "fourier-pricing", term: "Fourier pricing", meaning: "Option prices from the characteristic function of the log price, without knowing its density." },
    { id: "carr-madan-method", term: "Carr-Madan method", meaning: "The transform of a call price over all log strikes, after a damping factor has made it finite. It is a simple fraction of the characteristic function." },
    { id: "damping-factor", term: "Damping factor", meaning: "The factor e raised to α times the log strike that makes a call price die out for low strikes. It is allowed only if the average of the price to the power 1 + α is finite." },
    { id: "cos-method", term: "COS method", meaning: "The density on a finite range as a sum of cosines, whose heights are read off the characteristic function. Each cosine has a known payoff." },
    { id: "truncation-range", term: "Truncation range", meaning: "The finite interval on which a method keeps the density. What lies outside is lost, and more terms do not bring it back." },
    { id: "variance-gamma", term: "Variance gamma model", meaning: "A log price that is a Brownian motion on a random clock with gamma-distributed steps. It moves only by jumps, infinitely many of them small." },
  ],
  formulas: [
    { name: "Transform of a damped call price", tex: "\\begin{aligned}\\psi(u) &= \\int_{-\\infty}^\\infty e^{iuk}\\,e^{\\alpha k}c(k)\\,dk \\\\ &= \\frac{\\varphi(u - i(\\alpha+1))}{(\\alpha+iu)(\\alpha+1+iu)}\\end{aligned}", says: "c is the undiscounted call price over the forward price, k the log of strike over forward. Needs α > 0 and a finite average of the price to the power 1 + α." },
    { name: "Carr-Madan price", tex: "c(k) = \\frac{e^{-\\alpha k}}{\\pi}\\int_0^\\infty \\operatorname{Re}\\bigl[e^{-iuk}\\,\\psi(u)\\bigr]\\,du", says: "Any allowed α gives the same price. Times the discounted forward price this is the call." },
    { name: "Heights of the waves", tex: "A_j \\approx \\frac{2}{b-a}\\operatorname{Re}\\bigl[\\varphi(u_j)\\,e^{-iu_ja}\\bigr], \\quad u_j = \\frac{j\\pi}{b-a}", says: "The density on [a, b] is the sum of A_j cos(u_j (x − a)), with the first term halved. The error comes from the mass outside [a, b]." },
    { name: "COS price", tex: "V \\approx D\\sum_{j=0}^{N-1}{}^{\\prime}\\,A_j\\int_a^b \\text{payoff}(x)\\cos(u_j(x-a))\\,dx", says: "The prime says that the first term counts half. For puts and calls the integrals are elementary." },
  ],
};
