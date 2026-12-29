/** Zero-coupon bond prices in two short-rate models. */

export interface ShortRateParams {
  r0: number;
  kappa: number;
  theta: number;
  sigma: number;
}

/** dr = κ(θ − r)dt + σ dB */
export function vasicekZero(T: number, { r0, kappa, theta, sigma }: ShortRateParams): number {
  const B = (1 - Math.exp(-kappa * T)) / kappa;
  const A = (theta - sigma ** 2 / (2 * kappa ** 2)) * (B - T) - (sigma ** 2 * B ** 2) / (4 * kappa);
  return Math.exp(A - B * r0);
}

/** dr = κ(θ − r)dt + σ√r dB */
export function cirZero(T: number, { r0, kappa, theta, sigma }: ShortRateParams): number {
  const h = Math.sqrt(kappa ** 2 + 2 * sigma ** 2);
  const e = Math.exp(h * T) - 1;
  const denominator = 2 * h + (kappa + h) * e;
  const A = ((2 * h * Math.exp(((kappa + h) * T) / 2)) / denominator) ** ((2 * kappa * theta) / sigma ** 2);
  return A * Math.exp((-2 * e * r0) / denominator);
}
