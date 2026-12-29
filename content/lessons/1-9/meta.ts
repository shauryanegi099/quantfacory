import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "growth-or-luck", title: "One share, many possible histories", line: "A share grows by 9% a year, and one in four of its four-year histories ends with a loss." },
    { slug: "the-same-history", title: "The same history, read more often", line: "Read a thousand times more prices. The volatility becomes sharp, and the drift stays as blurred as it was." },
    { slug: "luck-and-ignorance", title: "Two reasons not to know the future", line: "One fan counts the luck to come. A wider one also counts that the drift was only measured." },
  ],
  terms: [
    { id: "log-price", term: "Log price", meaning: "The logarithm of a price. Its changes are the log returns, so it grows by adding and not by multiplying." },
    { id: "forecast-error", term: "Forecast error", meaning: "What happens minus what was forecast. Part of it is luck still to come, and part is an input that was measured badly." },
  ],
  formulas: [
    { name: "Drift measured from a history", tex: "\\hat m = \\frac{\\log S_T - \\log S_0}{T}, \\quad \\operatorname{SE} = \\frac{\\sigma}{\\sqrt T}", says: "Independent returns with constant drift and volatility. Only the first and last price enter, and only the years T count." },
    { name: "Forecast with a measured drift", tex: "\\text{variance} = \\sigma^2\\Bigl(H + \\frac{H^2}{T}\\Bigr)", says: "Of the log price H years ahead, with T years of history. The first part is luck, the second the error of the drift. The volatility is taken as known." },
  ],
};
