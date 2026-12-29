import type { Fact } from "@/lib/lesson-types";
import { mean } from "@/lib/quant/stats";
import { convertible, deltaAt, hazardAt, hedgedYears, valueAt } from "./maths";

const base = { vol: 0.3, hazard: 0.03 };
const slices = convertible(base);
const v = slices[0];
const floor = convertible({ ...base, exchange: false })[0];
const linked = convertible({ ...base, link: 1.4 }, 1, 200)[0];
const year = (vol: number, fails?: number) => hedgedYears(24, slices, vol, 11, 252, fails).map((y) => y.result[252]);
const [V, D] = [valueAt(v, 80), deltaAt(v, 80)];

export const facts: Fact[] = [
  ["guess: bond-below-share-above", V, 100.4, 0.05],
  ["the bond alone", valueAt(floor, 80), 75.5, 0.05],
  ["the bond alone, by the formula", 100 * (Math.exp(-0.35) + ((0.4 * 0.03) / 0.07) * (1 - Math.exp(-0.35))), 75.5, 0.05],
  ["the right to exchange", V - valueAt(floor, 80), 25, 0.2],
  ["shares that move like it", D, 0.7, 0.005],
  ["interest of an ordinary bond at 100", 4 + 3 * 0.6, 5.8, 1e-9],
  ["with a call at 120", valueAt(convertible({ ...base, call: 120 })[0], 80), 98.5, 0.15],
  ["share at 140", valueAt(v, 140), 150.2, 0.05],
  ["hedged, calm share", mean(year(0.15)), -1.4, 0.05],
  ["hedged, calm share, best year is a loss", Math.max(...year(0.15)) < 0 ? 1 : 0, 1, 0],
  ["hedged, wild share", mean(year(0.45)), 2.4, 0.05],
  ["hedged, wild share, worst year is a gain", Math.min(...year(0.45)) > 0 ? 1 : 0, 1, 0],
  ["hedged, the firm fails, worst year", Math.min(...year(0.3, 170)), -22, 0.5],
  ["hedged, the firm fails, best year", Math.max(...year(0.3, 170)), 26, 0.5],
  ["linked, share at 45", valueAt(linked, 45), 75.5, 0.5],
  ["linked, share at 10", valueAt(linked, 10), 52, 0.2],
  ["linked, default rate at 20", 100 * hazardAt(20, { ...base, link: 1.4 }), 21, 0.5],
  ["example table: share at 40", valueAt(v, 40), 79.4, 0.05],
  ["example table: linked, share at 40", valueAt(linked, 40), 72.8, 0.05],
  ["example table: linked, share at 20", valueAt(linked, 20), 60.5, 0.05],
  ["example table: share at 20", valueAt(v, 20), 75.8, 0.05],
  ["loss at failure, share at 80", V - D * 80 - 40, 4.5, 0.05],
  ["pay for that risk, a year", 0.03 * (V - D * 80 - 40), 0.14, 0.005],
  ["problem 1: conversion value", 8 * 110, 880, 1e-9],
  ["problem 1: premium", 100 * (1040 / 880 - 1), 18.2, 0.05],
  ["problem 2: safe bond", 100 * Math.exp(-0.2), 81.87, 0.005],
  ["problem 2: option", 102.21 - 100 * Math.exp(-0.2), 20.34, 0.005],
];
