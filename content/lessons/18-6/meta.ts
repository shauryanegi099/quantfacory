import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "equal-sliders-unequal-sound", title: "Who makes the sound", line: "Drums, bass and flute with their sliders at the same height. One of them makes most of the sound." },
    { slug: "bowl-with-two-walls", title: "Downhill to the only solution", line: "Three walkers start in different places. All of them end at the one portfolio whose risk is split as asked." },
    { slug: "cutting-the-ordered-list", title: "Eight assets, one tree, three rounds of cuts", line: "The hierarchical method sorts eight assets into families and hands the money down, half by half." },
  ],
  terms: [
    { id: "risk-contribution", term: "Risk contribution", meaning: "The part of a portfolio's volatility that is counted for one position: its size times the extra volatility for a little more of it. All parts add up to the volatility." },
    { id: "risk-parity", term: "Risk parity", meaning: "Choosing the weights so that every position has the same risk contribution. Also called the equal risk portfolio." },
    { id: "risk-budget", term: "Risk budget", meaning: "The share of the risk that each position is meant to bring, decided before the weights. Equal shares give risk parity." },
    { id: "hierarchical-clustering", term: "Hierarchical clustering", meaning: "Joining the two closest groups again and again, until one group is left. The result is a tree." },
    { id: "single-linkage", term: "Single linkage", meaning: "A rule for the distance between two groups: the distance of their two closest members." },
  ],
  formulas: [
    { name: "Risk contributions", tex: "\\sigma(w) = \\sum_i w_i\\,\\frac{\\partial\\sigma}{\\partial w_i} = \\sum_i \\frac{w_i(\\Sigma w)_i}{\\sigma(w)}", says: "Euler's theorem: volatility doubles if all weights double, so the parts add up to the whole." },
    { name: "Portfolio with a risk budget", tex: "\\min_{y > 0}\\ \\tfrac12\\,y^\\top\\Sigma\\,y - \\sum_i b_i\\ln y_i", says: "For a positive definite Σ and positive budgets that add up to 1 it has exactly one solution. Divided by its sum it is the only long portfolio whose risk shares are the budgets b." },
    { name: "Inverse volatility", tex: "w_i = \\frac{1/\\sigma_i}{\\sum_j 1/\\sigma_j}", says: "The equal risk portfolio if every asset has the same sum of correlations with all the others. With two assets that is always so." },
    { name: "Distance from a correlation", tex: "d_{ij} = \\sqrt{\\tfrac12(1 - \\rho_{ij})}", says: "0 for a correlation of 1, about 0.71 for 0, and 1 for −1." },
    { name: "Split between two halves", tex: "a = 1 - \\frac{V_1}{V_1 + V_2}", says: "The part of the money for the first half. V is the variance of a half with weights in proportion to 1 over the variance." },
  ],
};
