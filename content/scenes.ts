import { NEW_SCENES } from "./generated/lists";

/** Animations with a component of their own, and the lessons they belong to. */
const FIRST = [
  { slug: "coin-luck", title: "Luck grows, the average settles", lesson: "2.13", line: "The same flips drift apart as a total and close in as a share." },
  { slug: "insurer", title: "A year at the insurer", lesson: "2.13", line: "Every crash is a surprise. The bill for ten thousand cars is not." },
  { slug: "running-averages", title: "Running averages", lesson: "2.13", line: "Hundreds of averages squeeze into a funnel, except when there is no mean to find." },
  { slug: "option-paths", title: "Futures that pay, and their average", lesson: "2.13", line: "Thousands of possible years for a stock, and the price of a call as their average." },
  { slug: "failures", title: "Four ways an average fails", lesson: "2.13", line: "No mean, infinite variance, a shared shock, and a world that changes halfway." },
  { slug: "coin-flips", title: "Coin flips become Brownian motion", lesson: "6.1", line: "Shrink the steps by √n and a coin turns into Brownian motion." },
  { slug: "quadratic-variation", title: "Quadratic variation", lesson: "6.4", line: "Squared moves of a random path add up to elapsed time." },
  { slug: "ito-lemma", title: "Itô's lemma, term by term", lesson: "7.4", line: "Drop the second-order term and watch the answer fall behind by the time elapsed." },
] as const;

export type FirstScene = (typeof FIRST)[number]["slug"];

/** Every finished animation. The newer ones are data in the scenes.ts of their lesson. */
export const SCENES: { slug: string; title: string; lesson: string; line: string }[] = [...FIRST, ...NEW_SCENES];
