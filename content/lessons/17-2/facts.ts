import type { Fact } from "@/lib/lesson-types";
import { bikeYears, ENDS, fairFee, hazardFromQuotes, legs, parSpread, QUOTES } from "./maths";

const hz = hazardFromQuotes(QUOTES, 0.4);
const three = legs(hz, ENDS, 3, 0.4);
const five = legs(hz, ENDS, 5, 0.4);
const forward = (five.protection - three.protection) / (five.annuity - three.annuity);
const flat = (rate: number, r?: number) => 1e4 * parSpread([rate], [99], 5, 0.4, r);
/** fair premium if nothing is owed for the time since the last payment date */
const noAccrued = (rate: number, r = 0.03) => 1e4 * 0.6 * rate * ((Math.exp((rate + r) / 4) - 1) / ((rate + r) / 4));
const UP = [0.01, 0.015, 0.02, 0.025, 0.03];
const upAnnuity = 4.1074;

export const facts: Fact[] = [
  ["guess: fee-until-theft", 100 * fairFee("steady"), 10, 1e-9],
  ["stolen within five years", 100 * (1 - Math.exp(-0.5)), 39.3, 0.05],
  ["divided by five", (100 * (1 - Math.exp(-0.5))) / 5, 7.9, 0.05],
  ["bike-years per bike", bikeYears("steady", 5), 3.9, 0.05],
  ["fee with rising thefts", 100 * fairFee("rising"), 9.2, 0.05],
  ["bikes: stolen in month 1", 1000 * (1 - Math.exp(-0.1 / 12)), 8.3, 0.05],
  ["bikes: fees in month 1", 25 * (1000 - 8.2987) + 12.5 * 8.2987, 24_896, 1],
  ["bikes: left after 11 months", 1000 * Math.exp(-1.1 / 12), 912.4, 0.05],
  ["bikes: stolen in month 12", 1000 * Math.exp(-1.1 / 12) * (1 - Math.exp(-0.1 / 12)), 7.57, 0.005],
  ["bikes: claims in month 24", 3000 * 1000 * Math.exp(-2.3 / 12) * (1 - Math.exp(-0.1 / 12)), 20_554, 1],
  ["one contract, buyer's result", 6000 - 372, 5628, 1e-9],
  ["premiums until the default", 120 * 3.1, 372, 1e-9],
  ["quarterly, 2%", flat(0.02), 120.45, 0.005],
  ["quarterly, 10%", flat(0.1), 602.2, 0.05],
  ["quarterly, 30%", flat(0.3), 1806.7, 0.05],
  ["quarterly without interest", flat(0.02, 0), 120, 0.001],
  ["without accrued, 2%", noAccrued(0.02), 120.75, 0.005],
  ["without accrued, 10%", noAccrued(0.1), 609.9, 0.05],
  ["without accrued, 30%", noAccrued(0.3), 1876.3, 0.05],
  ["half a quarter of interest", 120 * 0.03 * 0.125, 0.45, 1e-9],
  ["rising hazard, fair premium", 1e4 * parSpread(UP, [1, 2, 3, 4, 5], 5, 0.4), 117.5, 0.05],
  ["hazard, year 1", 100 * hz[0], 1.0, 0.005],
  ["hazard, years 2 and 3", 100 * hz[1], 2.02, 0.005],
  ["hazard, years 4 and 5", 100 * hz[2], 3.47, 0.005],
  ["hazard, years 6 and 7", 100 * hz[3], 3.34, 0.005],
  ["naive hazard at five years", 1.4 / 0.6, 2.33, 0.005],
  ["fails within five years", 100 * (1 - Math.exp(-(hz[0] + 2 * hz[1] + 2 * hz[2]))), 11.3, 0.05],
  ["fair premium, years 4 and 5", 1e4 * forward, 208.9, 0.05],
  ["loss when selling at 160", 1e7 * (forward - 0.016) * (five.annuity - three.annuity), 79_400, 50],
  ["annuity of five years", five.annuity, 4.423, 0.0005],
  ["upfront at 100 bp, on 10 million", 1e7 * 0.004 * five.annuity, 176_900, 50],
  ["annuity at 300 bp", legs([0.0498131], [99], 5, 0.4).annuity, upAnnuity, 5e-5],
  ["gain from 140 to 300", 1e7 * 0.016 * upAnnuity, 657_000, 200],
  ["five-year quote at 60", 100 * hazardFromQuotes([0.006, 0.01, 0.006, 0.0155], 0.4)[2], -0.11, 0.005],
  ["five-year quote at 150, third step", 100 * hazardFromQuotes([0.006, 0.01, 0.015, 0.0155], 0.4)[2], 3.93, 0.005],
  ["five-year quote at 150, fourth step", 100 * hazardFromQuotes([0.006, 0.01, 0.015, 0.0155], 0.4)[3], 2.83, 0.005],
  ["exercise: premium for 3% and 25%", 0.75 * 3, 2.25, 1e-9],
  ["exercise: second year by hand", 100 * (0.016 / 0.6), 2.67, 0.005],
  ["exercise: second year exact", 100 * hazardFromQuotes([0.008, 0.012], 0.4, 0.03, [1, 2])[1], 2.69, 0.005],
  ["exercise: 500 bp, hazard rate", 5 / 0.6, 8.33, 0.005],
  ["exercise: 500 bp, five years", 100 * (1 - Math.exp(-0.25 / 0.6)), 34.1, 0.05],
  ["exercise: factor at 30%", (Math.exp(0.0825) - 1) / 0.0825, 1.042, 0.0005],
];
