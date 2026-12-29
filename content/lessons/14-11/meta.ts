import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "one-day-and-a-hundred", title: "One day and a hundred", line: "Turn one number, and the same luck makes a calm hill or a nervous band. The number is a slope." },
    { slug: "smooth-but-badly-measured", title: "Smooth, but badly measured", line: "A volatility that is not rough at all, seen through a few returns a day. The estimate says: very rough." },
    { slug: "steeper-every-week", title: "Steeper every week", line: "The slope of the smile while expiry comes near: for an ordinary volatility, for a rough one, and for a rough one that ignores the price." },
  ],
  terms: [
    { id: "fractional-brownian-motion", term: "Fractional Brownian motion", meaning: "A Gaussian path without drift whose move over a time h has variance h^(2H). For H = ½ it is Brownian motion; otherwise its moves depend on each other." },
    { id: "hurst-exponent", term: "Roughness exponent H", meaning: "Also Hurst exponent. The typical move over a time h grows like h^H. Small H: large moves at once, and little more over long times." },
    { id: "rough-volatility", term: "Rough volatility", meaning: "A volatility whose logarithm moves like a path with H below ½, so that short moves are large and are partly taken back." },
    { id: "spot-volatility", term: "Spot volatility", meaning: "The volatility at one moment. It cannot be observed; it is estimated from returns around this moment." },
  ],
  formulas: [
    { name: "Fractional Brownian motion", tex: "\\mathbb E\\bigl[(W^H_t - W^H_s)^2\\bigr] = \\lvert t - s\\rvert^{2H}", says: "Gaussian, with average zero, 0 < H < 1. The typical move over a time h is h to the power H." },
    { name: "Neighbouring moves", tex: "\\operatorname{Corr} = 2^{2H-1} - 1", says: "The correlation of two moves of equal length, one right after the other. Negative for H < ½." },
    { name: "Measured with errors", tex: "\\mathbb E\\bigl[(Y_{t+h} - Y_t)^2\\bigr] = \\nu^2h^{2H} + 2\\eta^2", says: "Independent errors with variance η² add a constant. The fitted slope is then too small, most of all for short times." },
    { name: "Error of a measured log volatility", tex: "\\eta \\approx \\frac1{\\sqrt{2m}}", says: "If the volatility of a day is computed from m independent normal returns with the same volatility." },
    { name: "Slope of the smile at the forward", tex: "\\begin{aligned} \\frac{\\partial\\sigma}{\\partial k}\\Big|_{k=0} &\\approx \\rho\\,\\nu\\,c_H\\,\\tau^{H-1/2} \\\\ c_H &= \\tfrac{\\sqrt{2H}}{(H+\\frac12)(H+\\frac32)} \\end{aligned}", says: "For short times, and to first order in ν. For H < ½ it grows without limit as expiry comes near, but only if ρ is not zero." },
  ],
};
