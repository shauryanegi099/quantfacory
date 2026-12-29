import type { Fact } from "@/lib/lesson-types";
import { normCdf } from "@/lib/quant/normal";
import { mixSeed } from "@/lib/quant/rng";
import { mean } from "@/lib/quant/stats";
import { heightOf, lookAt, RANGE, refine } from "./maths";

const beyond = (z: number) => 2 * normCdf(-Math.abs(z));
const DAY = 360;
const move = (minutes: number) => Math.sqrt(minutes / DAY);
const speed = (minutes: number) => move(minutes) / (minutes / DAY);

/** The scene's own microscope: the average height of a stretched window, at three zooms. */
const paths = Array.from({ length: 300 }, (_, i) => refine(mixSeed(31, i)));
const window = (c: number) => mean(paths.map((p) => heightOf(lookAt(p, c)) * Math.sqrt(c)));

export const facts: Fact[] = [
  ["guess: zoom-without-end", Math.sqrt(10_000), 100, 1e-9],
  ["guess: speed-never-settles", (2 / Math.sqrt(3600)) * 3600, 120, 1e-9],
  // Seen at a few hundred points, a path misses its highest and lowest moments, so slightly under 1.596.
  ["zoom: average height in the window, zoom 1", window(1), RANGE, 0.12],
  ["zoom: average height in the window, zoom 10,000", window(1e4), RANGE, 0.12],
  ["zoom: average height in the window, zoom 1,000,000", window(1e6), RANGE, 0.12],
  ["dog: distance in a minute, metres", 2000 / Math.sqrt(60), 258, 0.3],
  ["dog: distance in a second, metres", 2000 / Math.sqrt(3600), 33, 0.4],
  ["dog: speed over a minute", (2 / Math.sqrt(60)) * 60, 15.5, 0.05],
  ["train: metres in a second", 100_000 / 3600, 28, 0.3],
  ["train: km in a minute", 100 / 60, 1.67, 0.005],
  ["move over 0.01", Math.sqrt(0.01), 0.1, 1e-12],
  ["speed over 0.0001", 1 / Math.sqrt(0.0001), 100, 1e-9],
  ["chance of a move above 0.1 in 0.01, percent", 100 * beyond(0.1 / Math.sqrt(0.01)), 32, 0.4],
  ["chance of a move above 0.1 in 0.001, percent", 100 * beyond(0.1 / Math.sqrt(0.001)), 0.16, 0.005],
  ["average range over 1", RANGE, 1.596, 0.0003],
  ["alarm: 5-minute typical move, percent", move(5), 0.118, 0.0003],
  ["alarm: 5-minute speed, percent a day", speed(5), 8.49, 0.006],
  ["alarm: 1-minute speed, percent a day", speed(1), 18.97, 0.006],
  ["alarm: 60-minute speed, percent a day", speed(60), 2.45, 0.006],
  ["alarm: 1 minute fires, percent", 100 * beyond(10 / speed(1)), 60, 0.3],
  ["alarm: 5 minutes fires, percent", 100 * beyond(10 / speed(5)), 24, 0.2],
  ["alarm: 60 minutes fires, percent", 100 * beyond(10 / speed(60)), 0.004, 0.0005],
  ["alarm: hourly move that rings, percent", 10 * (60 / DAY), 1.67, 0.005],
  ["alarm: hourly move that rings, in typical moves", (10 * (60 / DAY)) / move(60), 4, 0.1],
  ["alarm: level for 5 minutes, percent", 2.5758 * move(5), 0.304, 0.0005],
  ["compare: 0.153% in 5 minutes as a speed", (0.153 * DAY) / 5, 11, 0.02],
  ["compare: in typical moves", 0.153 / move(5), 1.3, 0.005],
  ["compare: calm windows that reach it, percent", 100 * beyond(0.153 / move(5)), 19.5, 0.2],
  ["compare: hourly limit by the root", 3 / Math.sqrt(6), 1.22, 0.006],
  ["compare: hourly limit of 0.5% rings, percent", 100 * beyond(0.5 / move(60)), 22, 0.2],
  ["easy: quarter hour", 2 / Math.sqrt(24), 0.41, 0.003],
  ["medium: 1 day, percent", 100 * beyond(1), 32, 0.4],
  ["medium: a quarter of a day, percent", 100 * beyond(2), 4.6, 0.06],
  ["medium: a 25th of a day, one in ... million", 1 / beyond(5) / 1e6, 1.74, 0.01],
  ["medium: jump against path, a 25th of a day", 0.0004 / beyond(5), 700, 3],
  ["interview: spread from the range, percent", 1.6 / RANGE, 1, 0.003],
  ["interview: range of a week, percent", 1.6 * Math.sqrt(5), 3.6, 0.03],
];
