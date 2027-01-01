# Progress

Updated 2027-01-01.

## Where the work stands

- **Phase 0, foundation: done.** Project, themes, lesson layout, curriculum of 194 lessons (210 since modules 22 and 23 were added), course map, saved progress, review, models, formulas, glossary, tests and `npm run verify`.
- **Phase 1, the standard: done.** Animation engine, Python in the page, lesson 2.13 and signature scenes 2 (coin flips), 4 (quadratic variation) and 10 (Itô's lemma), plus the running averages animation for 2.13.
- **Research section: done.** Guide in eight stages, smile, decay and reform test labs, workshop for the five functions.
- **Interface: rebuilt to the author's choices.** Split screen lessons, cinematic look, today's plan as the home, streaks, predict first, exam mode, focus mode. Lesson 2.13 gained four animations (coin luck, insurer, option paths, four failures) and a chart of the chance of a large miss.
- **Phase 2, all lessons: done.** All 210 are written and on the site. A second reader recomputed modules 0 to 21. In modules 22 and 23 the main numbers were computed twice, in Python and for the animations, but nobody else has read them yet.
- **Read-through as a beginner: under way.** Modules 0 to 4, lessons 5.1 to 5.3 and module 6 are done. The rest of module 5 and modules 7 to 21 follow.

- **Lab, routes, books, module exams: done.** Six tools in the lab, five routes, a dated plan, 29 books, and an exam for each module.
- **Capstone projects: all six done.** Pricing library, delta hedging, volatility surface, yield curve and swaptions, pairs trading, portfolio risk. Each has seven or eight milestones with hidden checks, a reference solution and a marking guide.
- **Practice questions with checked answers: done.** 631 questions whose numbers change, at least three in each lesson, and a page that mixes ten of them. One version of each was read through, and 193 answers were recomputed in Python.
- **Exam papers from MIT OpenCourseWare: first 13 done.** Linear algebra (2), probability and statistics (3), probability (4), finance (2), analytics of finance (1), advanced stochastic processes (1). About 55 more could follow: other years of 18.600 and 18.440, 18.05 practice sets, 6.041 quizzes, 18.06 exams 2 and 3, 18.03, 15.433.

Known gaps:

- Topics that no lesson covers yet, found by a search for their names: convex optimisation and KKT, entropy and Kullback-Leibler, game theory, singular values, Laplace transforms, vector autoregression, sufficient statistics, Neyman-Pearson, analysis of variance, large deviations, renewal processes, event studies, transformers.
- Lessons 5.4 to 5.7 and modules 7 to 23 have not been read by a beginner yet.
- The labs' noise levels are placeholders until the pilot files have been measured.
- Tested in Chrome only, not yet in Safari or Firefox.

## Lessons


### Module 0: The maths you need

Part 1, Foundations

- 0.1 Exponentials, logs, and simple against log returns: ready
- 0.2 Derivatives as sensitivity: ready
- 0.3 Taylor series, and why the second-order term will matter later: ready
- 0.4 Integration, and expectation as an area: ready
- 0.5 Several variables: partial derivatives, gradients, chain rule, Lagrange multipliers: ready
- 0.6 Vectors and matrices: a portfolio as a dot product: ready
- 0.7 Eigenvalues, positive semi-definite matrices, Cholesky: ready
- 0.8 Differential equations and a first look at the heat equation: ready

### Module 1: Python through mathematical models

Part 1, Foundations

- 1.1 Variables, functions and loops: the compound interest model: ready
- 1.2 NumPy and vectorised code: a linear portfolio P&L model: ready
- 1.3 Numerical error: finite differences, and why a smaller step is not always better: ready
- 1.4 pandas: turning prices into a log-return model: ready
- 1.5 Plotting a model against data: histograms and QQ plots: ready
- 1.6 Random numbers and seeds: simulating a betting game: ready
- 1.7 Fitting a model: least squares and maximum likelihood: ready
- 1.8 Root-finding and optimisation: a bond's yield from its price: ready
- 1.9 One complete model analysis: a random walk with drift for a stock: ready

### Module 2: Probability

Part 2, Probability and statistics

- 2.1 Outcomes, events and counting: ready
- 2.2 Conditional probability, independence and Bayes' rule: ready
- 2.3 Random variables: mass, density and distribution functions: ready
- 2.4 Expectation, variance and the indicator trick: ready
- 2.5 Bernoulli, binomial, geometric and Poisson: ready
- 2.6 Uniform, exponential, normal and lognormal: ready
- 2.7 Heavy tails: Student t, Pareto, and moments that do not exist: ready
- 2.8 Joint distributions, covariance and correlation: ready
- 2.9 The multivariate normal: ready
- 2.10 Conditional expectation, the tower property and total variance: ready
- 2.11 Moment generating and characteristic functions: ready
- 2.12 Inequalities: Markov, Chebyshev and Jensen: ready
- 2.13 The law of large numbers: ready
- 2.14 The central limit theorem: ready
- 2.15 Transformations and order statistics: ready

### Module 3: Statistics and time series

Part 2, Probability and statistics

- 3.1 Estimators: bias, variance and standard error: ready
- 3.2 Maximum likelihood: ready
- 3.3 Confidence intervals, hypothesis tests and multiple testing: ready
- 3.4 Bayesian inference: ready
- 3.5 Linear regression and its assumptions: ready
- 3.6 Regression in finance: beta, factor models, robust standard errors: ready
- 3.7 The bootstrap: ready
- 3.8 Principal component analysis: ready
- 3.9 Stationarity, autocorrelation and ARMA models: ready
- 3.10 Unit roots and cointegration: ready
- 3.11 Volatility clustering: EWMA, ARCH and GARCH: ready
- 3.12 Estimating covariance matrices, and shrinkage: ready
- 3.13 Copulas and tail dependence: ready
- 3.14 State-space models and the Kalman filter: ready

### Module 4: Random processes in discrete time

Part 3, Stochastic analysis

- 4.1 The simple random walk: ready
- 4.2 Gambler's ruin: ready
- 4.3 Markov chains and stationary distributions: ready
- 4.4 The Poisson process: ready
- 4.5 Filtrations: modelling what is known, and when: ready
- 4.6 Martingales: ready
- 4.7 Stopping times, optional stopping and the doubling trap: ready

### Module 5: Measure theory, only as much as you need

Part 3, Stochastic analysis

- 5.1 Why naive probability breaks, and sigma-algebras: ready
- 5.2 Measures and probability spaces: ready
- 5.3 Measurable functions and the Lebesgue integral: ready
- 5.4 Types of convergence, monotone and dominated convergence: ready
- 5.5 Conditional expectation as a best guess (projection): ready
- 5.6 Change of measure and the Radon-Nikodym derivative: ready
- 5.7 Continuous-time filtrations, adapted processes and martingales: ready

### Module 6: Brownian motion

Part 3, Stochastic analysis

- 6.1 From random walk to Brownian motion (Donsker's theorem): ready
- 6.2 Definition, covariance and basic properties: ready
- 6.3 Path properties: continuous, nowhere differentiable, self-similar: ready
- 6.4 Quadratic variation: ready
- 6.5 The Markov property and the three key martingales: ready
- 6.6 Hitting times, the reflection principle and the running maximum: ready
- 6.7 Brownian bridge and Lévy's construction: ready
- 6.8 Drift, scaling and correlated Brownian motions: ready

### Module 7: Stochastic calculus

Part 3, Stochastic analysis

- 7.1 Why ordinary calculus fails on Brownian paths: ready
- 7.2 Building the Itô integral: ready
- 7.3 The martingale property and the Itô isometry: ready
- 7.4 Itô's lemma: ready
- 7.5 Itô with time, several variables and the product rule: ready
- 7.6 Itô against Stratonovich: ready
- 7.7 Lévy's characterisation and local martingales: ready
- 7.8 Girsanov's theorem and the Novikov condition: ready
- 7.9 The martingale representation theorem, and why it means you can hedge: ready

### Module 8: Stochastic differential equations

Part 3, Stochastic analysis

- 8.1 What an SDE says, strong and weak solutions, existence and uniqueness: ready
- 8.2 Geometric Brownian motion: ready
- 8.3 The Ornstein-Uhlenbeck process: ready
- 8.4 Square-root processes and the Feller condition: ready
- 8.5 Generators and the Kolmogorov equations (Fokker-Planck): ready
- 8.6 The Feynman-Kac formula: ready
- 8.7 Simulating SDEs: Euler, Milstein, strong and weak error: ready
- 8.8 Jump processes and Itô's lemma with jumps: ready
- 8.9 Optimal stopping and stochastic control: the HJB equation: ready

### Module 9: Markets and products

Part 4, Derivatives pricing

- 9.1 How markets work: exchanges, dealers, order types, clearing: ready
- 9.2 Time value of money, discounting and bonds: ready
- 9.3 Stocks, dividends, indices and currencies: ready
- 9.4 Forwards and futures: cost of carry: ready
- 9.5 Options: payoffs, moneyness and exercise styles: ready
- 9.6 Option strategies: ready
- 9.7 Put-call parity and no-arbitrage bounds: ready
- 9.8 Swaps: ready

### Module 10: No-arbitrage and the binomial model

Part 4, Derivatives pricing

- 10.1 One period: pricing by replication: ready
- 10.2 Risk-neutral probabilities, and what they are not: ready
- 10.3 The multi-step tree: ready
- 10.4 The two fundamental theorems of asset pricing: ready
- 10.5 American options on a tree: ready
- 10.6 From the tree to Black-Scholes: ready

### Module 11: Black-Scholes

Part 4, Derivatives pricing

- 11.1 The model and its assumptions: ready
- 11.2 First derivation: delta hedging and the PDE: ready
- 11.3 Second derivation: risk-neutral expectation: ready
- 11.4 Solving the PDE through the heat equation: ready
- 11.5 Reading the formula: what N(d1) and N(d2) mean: ready
- 11.6 Dividends, currencies and futures: Merton, Garman-Kohlhagen, Black-76, and Bachelier: ready
- 11.7 Change of numéraire and exchange options: ready
- 11.8 Where Black-Scholes fails, and why traders still use it: ready

### Module 12: Greeks and hedging

Part 4, Derivatives pricing

- 12.1 Delta and gamma: ready
- 12.2 Theta, and the trade-off with gamma: ready
- 12.3 Vega and rho: ready
- 12.4 Vanna, volga and charm: ready
- 12.5 Hedging at discrete times, and the error it leaves: ready
- 12.6 P&L explained: realised against implied volatility: ready
- 12.7 Running an options book: ready

### Module 13: American and exotic options

Part 4, Derivatives pricing

- 13.1 Digital options and hedging near expiry: ready
- 13.2 Barrier options: ready
- 13.3 Asian options: ready
- 13.4 Lookback, forward-start and cliquet options: ready
- 13.5 American options: early exercise and the free boundary: ready
- 13.6 Several assets: baskets, spreads and quantos: ready

### Module 14: Volatility

Part 4, Derivatives pricing

- 14.1 Realised and implied volatility: ready
- 14.2 Building an implied volatility solver that never fails: ready
- 14.3 Smile, skew and term structure: ready
- 14.4 The volatility surface, SVI and no-arbitrage conditions: ready
- 14.5 The distribution hidden in option prices (Breeden-Litzenberger): ready
- 14.6 Local volatility and Dupire's formula: ready
- 14.7 Stochastic volatility: Heston: ready
- 14.8 SABR: ready
- 14.9 Jump-diffusion: Merton: ready
- 14.10 Variance swaps and volatility indices: ready
- 14.11 Rough volatility: a first look: ready

### Module 15: Numerical methods

Part 4, Derivatives pricing

- 15.1 Monte Carlo pricing: ready
- 15.2 Variance reduction: antithetic, control variates, importance sampling: ready
- 15.3 Quasi-Monte Carlo: ready
- 15.4 Greeks by simulation: bumping, pathwise, likelihood ratio: ready
- 15.5 American options by regression (Longstaff-Schwartz): ready
- 15.6 Finite differences: the explicit scheme and stability: ready
- 15.7 Implicit schemes, Crank-Nicolson and early exercise: ready
- 15.8 Fourier methods: Carr-Madan and COS: ready
- 15.9 Calibration, and why it is unstable: ready
- 15.10 Automatic differentiation: ready

### Module 16: Interest rates

Part 5, Rates and credit

- 16.1 Compounding, day counts, zero, forward and par rates: ready
- 16.2 Building a yield curve, and overnight rates after LIBOR: ready
- 16.3 Duration, convexity and DV01: ready
- 16.4 Swaps and multi-curve discounting: ready
- 16.5 Short-rate models: Vasicek and CIR: ready
- 16.6 Hull-White: fitting today's curve: ready
- 16.7 The HJM framework: ready
- 16.8 Market models for forward rates: ready
- 16.9 Caps, floors and swaptions: ready

### Module 17: Credit and counterparty risk

Part 5, Rates and credit

- 17.1 Default probability and hazard rates: ready
- 17.2 Credit default swaps: ready
- 17.3 Structural models: a company's equity as an option: ready
- 17.4 Portfolio credit, default correlation and the lessons of 2008: ready
- 17.5 Counterparty exposure and CVA: ready
- 17.6 Funding, margin and the other valuation adjustments: ready

### Module 18: Portfolio theory and risk management

Part 6, Portfolios, risk and trading

- 18.1 Utility and risk aversion: ready
- 18.2 Mean-variance optimisation and the efficient frontier: ready
- 18.3 CAPM and arbitrage pricing theory: ready
- 18.4 Factor models: ready
- 18.5 Estimation error, robust optimisation and Black-Litterman: ready
- 18.6 Risk parity and hierarchical methods: ready
- 18.7 The Kelly criterion: ready
- 18.8 Merton's portfolio problem: ready
- 18.9 Value at Risk three ways: ready
- 18.10 Expected shortfall, coherent measures and backtesting risk models: ready
- 18.11 Extreme value theory and stress testing: ready

### Module 19: Systematic trading

Part 6, Portfolios, risk and trading

- 19.1 From hypothesis to signal: ready
- 19.2 Backtesting without fooling yourself: ready
- 19.3 Sharpe ratio, drawdown and correcting for the number of trials: ready
- 19.4 Momentum and mean reversion: ready
- 19.5 Pairs trading and statistical arbitrage: ready
- 19.6 Cross-sectional signals, information coefficient and breadth: ready
- 19.7 The limit order book and market microstructure: ready
- 19.8 Market making: adverse selection and inventory: ready
- 19.9 Trading costs and optimal execution (Almgren-Chriss): ready
- 19.10 From signals to a portfolio: ready

### Module 20: Machine learning for quants

Part 6, Portfolios, risk and trading

- 20.1 Bias, variance, and why financial data is hard: ready
- 20.2 Ridge, lasso and elastic net: ready
- 20.3 Trees, random forests and boosting: ready
- 20.4 Cross-validation for time series: purging and embargo: ready
- 20.5 Features, labels and leakage: ready
- 20.6 Clustering and hidden Markov regimes: ready
- 20.7 Neural networks: fast pricing and deep hedging: ready
- 20.8 Reinforcement learning for execution: ready

### Module 21: Tools, interviews and projects

Part 7, Becoming employable

- 21.1 C++ for quants: types, memory and speed: ready
- 21.2 C++ for quants: a Monte Carlo pricer: ready
- 21.3 SQL and market data: ready
- 21.4 Software habits: version control, testing, reproducible research: ready
- 21.5 Interview probability and brain teasers: ready
- 21.6 Interview stochastic calculus and derivatives: ready
- 21.7 Mental maths and market-making games: ready
- 21.8 What quants do: trader, researcher, developer, risk and validation: ready

### Module 22: More markets and products

Part 8, Going further

- 22.1 Inflation: linked bonds, breakevens and swaps: ready
- 22.2 Commodities and energy: storage, seasons and spikes: ready
- 22.3 Currency options: quotes in delta, and vanna-volga: ready
- 22.4 Mortgages and the option to repay early: ready
- 22.5 Convertible bonds: ready
- 22.6 Crypto: perpetual futures and automated market makers: ready

### Module 23: Advanced maths and statistics

Part 8, Going further

- 23.1 Markov chain Monte Carlo: ready
- 23.2 Random matrices: signal and noise in many correlations: ready
- 23.3 Lévy processes: variance gamma and other jump models: ready
- 23.4 Hawkes processes: events that cause events: ready
- 23.5 Malliavin calculus: a derivative with respect to the path: ready
- 23.6 Backward stochastic differential equations: ready
- 23.7 Viscosity solutions: when the value has a kink: ready
- 23.8 Mean field games: many traders at once: ready
- 23.9 Optimal transport: ready
- 23.10 Path signatures: ready
