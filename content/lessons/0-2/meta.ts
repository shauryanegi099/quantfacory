import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "braking-cars", title: "Two cars brake", line: "One extra km/h costs twice as many metres at 100 as it does at 50." },
    { slug: "zoom-until-straight", title: "Zoom in until it is straight", line: "A smooth curve turns into a line under the lens. A corner never does." },
    { slug: "slope-traced", title: "The slope has a curve of its own", line: "Roll a tangent along an option's price and its slope draws the hedge." },
  ],
  terms: [
    { id: "derivative", term: "Derivative (of a function)", meaning: "How fast the output changes per unit of input, right at one point. The slope of the curve there." },
    { id: "tangent", term: "Tangent line", meaning: "The straight line that touches a curve at a point and has the same slope there. Close to the point the two can hardly be told apart." },
    { id: "delta", term: "Delta", meaning: "How much an option's price moves when the stock moves by one. It is the derivative of the option price with respect to the stock price." },
    { id: "hedge", term: "Hedge", meaning: "A second position chosen so that its gains cancel the losses of the first when some input moves." },
    { id: "basis-point", term: "Basis point", meaning: "One hundredth of one percentage point, or 0.0001. Interest rates are quoted and hedged in basis points." },
  ],
  formulas: [
    { name: "Derivative", tex: "f'(x) = \\lim_{h\\to0}\\frac{f(x+h)-f(x)}{h}", says: "Rise over run, for a run that shrinks to nothing. It exists only if both sides agree." },
    { name: "Small moves", tex: "f(x+h) \\approx f(x) + f'(x)\\,h", says: "Old value plus slope times move. Good for small h, and only where the derivative exists." },
    { name: "Chain rule", tex: "\\frac{d}{dx} f(g(x)) = f'(g(x))\\,g'(x)", says: "Sensitivities in a chain multiply." },
    { name: "Bond price sensitivity", tex: "P = 100\\,e^{-yT} \\;\\Rightarrow\\; \\frac{dP}{dy} = -T\\,P", says: "A zero-coupon bond loses its price times its maturity, per 1.00 of yield." },
  ],
};
