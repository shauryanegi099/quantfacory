/**
 * The whole syllabus. Navigation, progress, search and the research routes read from here.
 *
 * planned: not written. draft: written, not yet through every check. ready: passed `npm run verify`
 * and looked at in a browser. Drafts are held to the same automatic checks as ready lessons.
 * The status stands in meta.ts of the lesson folder, and scripts/register.mjs collects it.
 */
import { WRITTEN } from "./generated/lists";

export type Status = "planned" | "draft" | "ready";

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  prereqs: string[];
  status: Status;
  module: number;
}

export interface Module {
  id: number;
  title: string;
  part: number;
  lessons: Lesson[];
}

export const PARTS = [
  "Foundations",
  "Probability and statistics",
  "Stochastic analysis",
  "Derivatives pricing",
  "Rates and credit",
  "Portfolios, risk and trading",
  "Becoming employable",
  "Going further",
] as const;

type Row = [title: string, minutes: number, prereqs: string];

function module(id: number, part: number, title: string, rows: Row[]): Module {
  return {
    id,
    part,
    title,
    lessons: rows.map(([name, minutes, prereqs], i) => {
      const lesson = `${id}.${i + 1}`;
      return { id: lesson, title: name, minutes, prereqs: prereqs ? prereqs.split(" ") : [], status: WRITTEN[lesson] ?? "planned", module: id };
    }),
  };
}

export const MODULES: Module[] = [
  module(0, 1, "The maths you need", [
    ["Exponentials, logs, and simple against log returns", 40, ""],
    ["Derivatives as sensitivity", 45, "0.1"],
    ["Taylor series, and why the second-order term will matter later", 45, "0.2"],
    ["Integration, and expectation as an area", 45, "0.2"],
    ["Several variables: partial derivatives, gradients, chain rule, Lagrange multipliers", 60, "0.2"],
    ["Vectors and matrices: a portfolio as a dot product", 45, ""],
    ["Eigenvalues, positive semi-definite matrices, Cholesky", 60, "0.6"],
    ["Differential equations and a first look at the heat equation", 60, "0.4 0.5"],
  ]),
  module(1, 1, "Python through mathematical models", [
    ["Variables, functions and loops: the compound interest model", 60, "0.1"],
    ["NumPy and vectorised code: a linear portfolio P&L model", 60, "1.1 0.6"],
    ["Numerical error: finite differences, and why a smaller step is not always better", 50, "1.2 0.3"],
    ["pandas: turning prices into a log-return model", 60, "1.2 0.1"],
    ["Plotting a model against data: histograms and QQ plots", 50, "1.4"],
    ["Random numbers and seeds: simulating a betting game", 50, "1.2"],
    ["Fitting a model: least squares and maximum likelihood", 60, "1.5 0.5"],
    ["Root-finding and optimisation: a bond's yield from its price", 60, "1.3"],
    ["One complete model analysis: a random walk with drift for a stock", 75, "1.6 1.7"],
  ]),
  module(2, 2, "Probability", [
    ["Outcomes, events and counting", 45, ""],
    ["Conditional probability, independence and Bayes' rule", 50, "2.1"],
    ["Random variables: mass, density and distribution functions", 50, "2.1 0.4"],
    ["Expectation, variance and the indicator trick", 50, "2.3"],
    ["Bernoulli, binomial, geometric and Poisson", 50, "2.4"],
    ["Uniform, exponential, normal and lognormal", 55, "2.4"],
    ["Heavy tails: Student t, Pareto, and moments that do not exist", 45, "2.6"],
    ["Joint distributions, covariance and correlation", 55, "2.4 0.5"],
    ["The multivariate normal", 55, "2.8 0.7"],
    ["Conditional expectation, the tower property and total variance", 55, "2.8 2.2"],
    ["Moment generating and characteristic functions", 55, "2.6"],
    ["Inequalities: Markov, Chebyshev and Jensen", 45, "2.4"],
    ["The law of large numbers", 60, "2.7 2.8 2.12"],
    ["The central limit theorem", 55, "2.13 2.11"],
    ["Transformations and order statistics", 50, "2.8"],
  ]),
  module(3, 2, "Statistics and time series", [
    ["Estimators: bias, variance and standard error", 50, "2.14"],
    ["Maximum likelihood", 60, "3.1 1.7"],
    ["Confidence intervals, hypothesis tests and multiple testing", 60, "3.1"],
    ["Bayesian inference", 55, "3.2 2.2"],
    ["Linear regression and its assumptions", 60, "3.1 0.6"],
    ["Regression in finance: beta, factor models, robust standard errors", 60, "3.5 3.3"],
    ["The bootstrap", 50, "3.3"],
    ["Principal component analysis", 55, "0.7 2.9"],
    ["Stationarity, autocorrelation and ARMA models", 60, "3.5"],
    ["Unit roots and cointegration", 60, "3.9"],
    ["Volatility clustering: EWMA, ARCH and GARCH", 60, "3.9 3.2"],
    ["Estimating covariance matrices, and shrinkage", 55, "3.8"],
    ["Copulas and tail dependence", 55, "2.9 2.15"],
    ["State-space models and the Kalman filter", 60, "3.9 2.9"],
  ]),
  module(4, 3, "Random processes in discrete time", [
    ["The simple random walk", 50, "2.14"],
    ["Gambler's ruin", 45, "4.1 2.10"],
    ["Markov chains and stationary distributions", 55, "2.2 0.7"],
    ["The Poisson process", 50, "2.5 2.6"],
    ["Filtrations: modelling what is known, and when", 45, "2.10"],
    ["Martingales", 55, "4.5 4.1"],
    ["Stopping times, optional stopping and the doubling trap", 55, "4.6 4.2"],
  ]),
  module(5, 3, "Measure theory, only as much as you need", [
    ["Why naive probability breaks, and sigma-algebras", 50, "2.3"],
    ["Measures and probability spaces", 50, "5.1"],
    ["Measurable functions and the Lebesgue integral", 55, "5.2 0.4"],
    ["Types of convergence, monotone and dominated convergence", 60, "5.3 2.13"],
    ["Conditional expectation as a best guess (projection)", 55, "5.3 2.10"],
    ["Change of measure and the Radon-Nikodym derivative", 55, "5.3"],
    ["Continuous-time filtrations, adapted processes and martingales", 50, "5.5 4.6"],
  ]),
  module(6, 3, "Brownian motion", [
    ["From random walk to Brownian motion (Donsker's theorem)", 55, "4.1 2.14"],
    ["Definition, covariance and basic properties", 55, "6.1 2.9"],
    ["Path properties: continuous, nowhere differentiable, self-similar", 55, "6.2"],
    ["Quadratic variation", 55, "6.2 2.13"],
    ["The Markov property and the three key martingales", 55, "6.2 4.6"],
    ["Hitting times, the reflection principle and the running maximum", 60, "6.5 4.7"],
    ["Brownian bridge and Lévy's construction", 50, "6.2"],
    ["Drift, scaling and correlated Brownian motions", 50, "6.2 0.7"],
  ]),
  module(7, 3, "Stochastic calculus", [
    ["Why ordinary calculus fails on Brownian paths", 45, "6.3 6.4 0.3"],
    ["Building the Itô integral", 60, "7.1"],
    ["The martingale property and the Itô isometry", 55, "7.2 6.5"],
    ["Itô's lemma", 60, "7.2"],
    ["Itô with time, several variables and the product rule", 60, "7.4 6.8"],
    ["Itô against Stratonovich", 45, "7.4"],
    ["Lévy's characterisation and local martingales", 55, "7.5 7.3 5.7"],
    ["Girsanov's theorem and the Novikov condition", 65, "7.7 5.6"],
    ["The martingale representation theorem, and why it means you can hedge", 55, "7.3"],
  ]),
  module(8, 3, "Stochastic differential equations", [
    ["What an SDE says, strong and weak solutions, existence and uniqueness", 55, "7.5"],
    ["Geometric Brownian motion", 50, "8.1"],
    ["The Ornstein-Uhlenbeck process", 50, "8.1"],
    ["Square-root processes and the Feller condition", 50, "8.3"],
    ["Generators and the Kolmogorov equations (Fokker-Planck)", 65, "8.1 0.8"],
    ["The Feynman-Kac formula", 60, "8.5"],
    ["Simulating SDEs: Euler, Milstein, strong and weak error", 60, "8.2 1.6"],
    ["Jump processes and Itô's lemma with jumps", 60, "8.2 4.4"],
    ["Optimal stopping and stochastic control: the HJB equation", 65, "8.6 4.7"],
  ]),
  module(9, 4, "Markets and products", [
    ["How markets work: exchanges, dealers, order types, clearing", 40, ""],
    ["Time value of money, discounting and bonds", 45, "0.1"],
    ["Stocks, dividends, indices and currencies", 40, "9.1"],
    ["Forwards and futures: cost of carry", 45, "9.2 9.3"],
    ["Options: payoffs, moneyness and exercise styles", 45, "9.3"],
    ["Option strategies", 45, "9.5"],
    ["Put-call parity and no-arbitrage bounds", 50, "9.4 9.5"],
    ["Swaps", 45, "9.4"],
  ]),
  module(10, 4, "No-arbitrage and the binomial model", [
    ["One period: pricing by replication", 50, "9.7"],
    ["Risk-neutral probabilities, and what they are not", 50, "10.1 2.4"],
    ["The multi-step tree", 50, "10.2 2.10"],
    ["The two fundamental theorems of asset pricing", 55, "10.3 4.6"],
    ["American options on a tree", 45, "10.3"],
    ["From the tree to Black-Scholes", 55, "10.3 2.14"],
  ]),
  module(11, 4, "Black-Scholes", [
    ["The model and its assumptions", 45, "8.2 9.5"],
    ["First derivation: delta hedging and the PDE", 60, "11.1 7.5 10.1"],
    ["Second derivation: risk-neutral expectation", 60, "11.1 7.8 10.2"],
    ["Solving the PDE through the heat equation", 60, "11.2 0.8"],
    ["Reading the formula: what N(d1) and N(d2) mean", 45, "11.3"],
    ["Dividends, currencies and futures: Merton, Garman-Kohlhagen, Black-76, and Bachelier", 55, "11.5 9.4"],
    ["Change of numéraire and exchange options", 60, "11.3"],
    ["Where Black-Scholes fails, and why traders still use it", 45, "11.5"],
  ]),
  module(12, 4, "Greeks and hedging", [
    ["Delta and gamma", 50, "11.5"],
    ["Theta, and the trade-off with gamma", 50, "12.1 11.2"],
    ["Vega and rho", 45, "12.1"],
    ["Vanna, volga and charm", 50, "12.3"],
    ["Hedging at discrete times, and the error it leaves", 55, "12.2 2.13"],
    ["P&L explained: realised against implied volatility", 55, "12.5 12.3"],
    ["Running an options book", 50, "12.6 12.4"],
  ]),
  module(13, 4, "American and exotic options", [
    ["Digital options and hedging near expiry", 45, "12.1"],
    ["Barrier options", 55, "11.5 6.6"],
    ["Asian options", 50, "11.5"],
    ["Lookback, forward-start and cliquet options", 55, "13.2"],
    ["American options: early exercise and the free boundary", 60, "10.5 11.2"],
    ["Several assets: baskets, spreads and quantos", 55, "11.7 6.8"],
  ]),
  module(14, 4, "Volatility", [
    ["Realised and implied volatility", 50, "11.5 6.4"],
    ["Building an implied volatility solver that never fails", 60, "14.1 1.8 12.3"],
    ["Smile, skew and term structure", 50, "14.2"],
    ["The volatility surface, SVI and no-arbitrage conditions", 60, "14.3 9.7"],
    ["The distribution hidden in option prices (Breeden-Litzenberger)", 55, "14.3"],
    ["Local volatility and Dupire's formula", 60, "14.5 8.5"],
    ["Stochastic volatility: Heston", 65, "14.3 8.4 2.11"],
    ["SABR", 50, "14.3 8.2"],
    ["Jump-diffusion: Merton", 60, "14.3 8.8"],
    ["Variance swaps and volatility indices", 55, "14.5"],
    ["Rough volatility: a first look", 45, "14.7"],
  ]),
  module(15, 4, "Numerical methods", [
    ["Monte Carlo pricing", 55, "11.3 2.14 1.6"],
    ["Variance reduction: antithetic, control variates, importance sampling", 60, "15.1"],
    ["Quasi-Monte Carlo", 50, "15.2"],
    ["Greeks by simulation: bumping, pathwise, likelihood ratio", 60, "15.1 12.1"],
    ["American options by regression (Longstaff-Schwartz)", 60, "15.1 13.5 3.5"],
    ["Finite differences: the explicit scheme and stability", 60, "11.4 1.3"],
    ["Implicit schemes, Crank-Nicolson and early exercise", 60, "15.6 13.5"],
    ["Fourier methods: Carr-Madan and COS", 65, "2.11 11.3"],
    ["Calibration, and why it is unstable", 60, "14.3 1.8"],
    ["Automatic differentiation", 50, "0.5 12.1"],
  ]),
  module(16, 5, "Interest rates", [
    ["Compounding, day counts, zero, forward and par rates", 50, "9.2"],
    ["Building a yield curve, and overnight rates after LIBOR", 60, "16.1 1.8"],
    ["Duration, convexity and DV01", 50, "16.1 0.3"],
    ["Swaps and multi-curve discounting", 60, "16.2 9.8"],
    ["Short-rate models: Vasicek and CIR", 60, "16.1 8.4 11.3"],
    ["Hull-White: fitting today's curve", 55, "16.5 16.2"],
    ["The HJM framework", 60, "16.6 7.8"],
    ["Market models for forward rates", 60, "16.7 11.7"],
    ["Caps, floors and swaptions", 55, "16.4 11.6"],
  ]),
  module(17, 5, "Credit and counterparty risk", [
    ["Default probability and hazard rates", 50, "4.4 9.2"],
    ["Credit default swaps", 50, "17.1 9.8"],
    ["Structural models: a company's equity as an option", 50, "11.5 17.1"],
    ["Portfolio credit, default correlation and the lessons of 2008", 60, "17.3 3.13"],
    ["Counterparty exposure and CVA", 60, "17.1 16.4"],
    ["Funding, margin and the other valuation adjustments", 50, "17.5"],
  ]),
  module(18, 6, "Portfolio theory and risk management", [
    ["Utility and risk aversion", 45, "2.12"],
    ["Mean-variance optimisation and the efficient frontier", 60, "0.5 2.9 3.1"],
    ["CAPM and arbitrage pricing theory", 50, "18.2 3.6"],
    ["Factor models", 55, "18.3 3.8"],
    ["Estimation error, robust optimisation and Black-Litterman", 60, "18.2 3.12 3.4"],
    ["Risk parity and hierarchical methods", 50, "18.2"],
    ["The Kelly criterion", 50, "18.1 2.13"],
    ["Merton's portfolio problem", 60, "18.7 8.9"],
    ["Value at Risk three ways", 55, "2.14 3.7"],
    ["Expected shortfall, coherent measures and backtesting risk models", 55, "18.9"],
    ["Extreme value theory and stress testing", 55, "18.10 2.7"],
  ]),
  module(19, 6, "Systematic trading", [
    ["From hypothesis to signal", 45, "3.3 1.4"],
    ["Backtesting without fooling yourself", 60, "19.1"],
    ["Sharpe ratio, drawdown and correcting for the number of trials", 55, "19.2 2.13"],
    ["Momentum and mean reversion", 50, "19.2 3.9"],
    ["Pairs trading and statistical arbitrage", 60, "19.4 3.10 8.3"],
    ["Cross-sectional signals, information coefficient and breadth", 55, "19.3 3.6"],
    ["The limit order book and market microstructure", 55, "9.1 4.4"],
    ["Market making: adverse selection and inventory", 60, "19.7 2.2"],
    ["Trading costs and optimal execution (Almgren-Chriss)", 60, "19.7 0.5"],
    ["From signals to a portfolio", 55, "19.6 19.9 18.5"],
  ]),
  module(20, 6, "Machine learning for quants", [
    ["Bias, variance, and why financial data is hard", 50, "3.5 19.2"],
    ["Ridge, lasso and elastic net", 55, "20.1"],
    ["Trees, random forests and boosting", 60, "20.1"],
    ["Cross-validation for time series: purging and embargo", 50, "20.1"],
    ["Features, labels and leakage", 50, "20.4"],
    ["Clustering and hidden Markov regimes", 60, "4.3 3.2"],
    ["Neural networks: fast pricing and deep hedging", 65, "20.1 12.5"],
    ["Reinforcement learning for execution", 60, "20.7 19.9 8.9"],
  ]),
  module(21, 7, "Tools, interviews and projects", [
    ["C++ for quants: types, memory and speed", 60, "1.2"],
    ["C++ for quants: a Monte Carlo pricer", 60, "21.1 15.1"],
    ["SQL and market data", 50, "1.4"],
    ["Software habits: version control, testing, reproducible research", 45, "1.1"],
    ["Interview probability and brain teasers", 60, "2.10 4.2"],
    ["Interview stochastic calculus and derivatives", 60, "7.4 11.5"],
    ["Mental maths and market-making games", 45, "2.4"],
    ["What quants do: trader, researcher, developer, risk and validation", 40, ""],
  ]),
  // Asked for on 2026-12-29. These two modules are not in the brief.
  module(22, 8, "More markets and products", [
    ["Inflation: linked bonds, breakevens and swaps", 55, "16.4 9.3"],
    ["Commodities and energy: storage, seasons and spikes", 60, "9.4 8.3"],
    ["Currency options: quotes in delta, and vanna-volga", 60, "11.6 14.3 12.4"],
    ["Mortgages and the option to repay early", 60, "16.3 16.5 17.1"],
    ["Convertible bonds", 60, "13.5 17.1"],
    ["Crypto: perpetual futures and automated market makers", 60, "9.4 19.8"],
  ]),
  module(23, 8, "Advanced maths and statistics", [
    ["Markov chain Monte Carlo", 60, "3.4 4.3"],
    ["Random matrices: signal and noise in many correlations", 60, "3.12 3.8"],
    ["Lévy processes: variance gamma and other jump models", 60, "8.8 2.11"],
    ["Hawkes processes: events that cause events", 55, "4.4 3.2 19.7"],
    ["Malliavin calculus: a derivative with respect to the path", 65, "7.3 7.9 15.4"],
    ["Backward stochastic differential equations", 65, "7.9 8.6 15.5"],
    ["Viscosity solutions: when the value has a kink", 60, "8.9 13.5 15.7"],
    ["Mean field games: many traders at once", 65, "8.9 19.9"],
    ["Optimal transport", 60, "2.15 14.5"],
    ["Path signatures", 60, "7.6 20.2"],
  ]),
];

export const LESSONS: Lesson[] = MODULES.flatMap((m) => m.lessons);
const byId = new Map(LESSONS.map((l) => [l.id, l]));

export function lesson(id: string): Lesson {
  const found = byId.get(id);
  if (!found) throw new Error(`No lesson ${id}`);
  return found;
}

export const slugOf = (id: string) => id.replace(".", "-");
export const idOf = (slug: string) => slug.replace("-", ".");
export const hrefOf = (id: string) => `/lesson/${slugOf(id)}/`;

export const leadsTo = (id: string) => LESSONS.filter((l) => l.prereqs.includes(id));

/** Everything needed before the given lessons, in course order, without the lessons themselves. */
export function neededBefore(ids: string[]): Lesson[] {
  const seen = new Set<string>();
  const visit = (id: string) => {
    for (const p of lesson(id).prereqs) {
      if (!seen.has(p)) {
        seen.add(p);
        visit(p);
      }
    }
  };
  ids.forEach(visit);
  return LESSONS.filter((l) => seen.has(l.id) && !ids.includes(l.id));
}
