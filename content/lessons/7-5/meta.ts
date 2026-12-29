import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "corner-that-remains", title: "The corner that remains", line: "Catch and price wander without a trend. Their product has one, because the two are linked." },
    { slug: "nine-products", title: "Nine products of two small steps", line: "Time and two random paths, multiplied with each other in every way. Four of the nine boxes keep something." },
    { slug: "three-pieces", title: "Three pieces of one change", line: "A stock returns to where it began. What time took from the option, the bend has given back." },
  ],
  terms: [
    { id: "product-rule", term: "Itô's product rule", meaning: "The change of a product is each factor times the change of the other, plus the product of the two changes. For rough paths the last part does not vanish." },
    { id: "integration-by-parts", term: "Integration by parts", meaning: "The product rule, solved for one of its two integrals. It trades an integral you cannot do for one that you can." },
    { id: "discounted-price", term: "Discounted price", meaning: "A price divided by the value of a savings account that started with 1. It measures the price in units of saved money." },
  ],
  formulas: [
    { name: "Itô's lemma with time", tex: "df(t,X_t) = \\bigl(f_t + a f_x + \\tfrac12b^2f_{xx}\\bigr)dt + b f_x\\,dB_t", says: "For dX = a dt + b dB. The passing of time adds its own slope. No other term is new." },
    { name: "Product rule", tex: "d(XY) = X\\,dY + Y\\,dX + dX\\,dY", says: "The two sides of the rectangle, and the corner." },
    { name: "The corner of two Itô processes", tex: "dX\\,dY = \\rho\\,b_X\\,b_Y\\,dt", says: "Correlation times the two noises times the time. If one of the two paths is smooth, it is 0." },
    { name: "Products of small steps", tex: "dt\\,dt = 0,\\quad dt\\,dB = 0,\\quad dB_1\\,dB_2 = \\rho\\,dt", says: "Short for statements about sums over ever finer cuts." },
    { name: "The stock equation, solved", tex: "S_t = S_0\\,e^{(\\mu - \\sigma^2/2)t + \\sigma B_t}", says: "It satisfies dS = μS dt + σS dB. Lesson 8.2 works with it." },
  ],
};
