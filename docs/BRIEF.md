# Build prompt: a complete, interactive quant finance course in Next.js

You are building a website I will use to teach myself quantitative finance, from the first idea in probability through Brownian motion, stochastic calculus, Black-Scholes and everything a working quant is expected to know after that.

I am the learner. Assume I can do school maths and have never written Python. Every lesson must be good enough that I do not need another source to understand the idea.

Four things matter most, in this order:

1. **The maths is right.** I cannot spot a wrong formula, so you have to. Section 8 has the numbers to test against.
2. **Every concept gets the same three answers:** a real-world example, how quants use it, and how it changes an analysis. Section 3.
3. **The site is interactive throughout, and the stochastic analysis animations are the best part of it.** Section 5.
4. **Python always comes with a mathematical model analysis,** starting from the very first Python lesson. Section 4.

---

## 1. How to work

This is too big for one session. Build it in the phases in Section 9 and keep your state in files, so that a fresh session can pick up where the last one stopped.

- On the first run, create `CLAUDE.md` (stack, commands, conventions, the rules in this file that apply to every lesson), `PROGRESS.md` (every lesson with its status) and `DECISIONS.md` (choices you made and why). Keep this prompt in the repo as `docs/BRIEF.md`.
- On every later run, read `CLAUDE.md` and `PROGRESS.md` first, then carry on with the next unfinished item.
- Commit after each finished lesson or component, so nothing is lost if a session ends.
- Make ordinary technical choices yourself and log them. Stop and ask me only if a choice costs money, needs an account, or would throw away finished work.
- Never fake progress. A lesson that is not written yet shows as "Planned" on the site. No filler text, no "coming soon" page counted as done, no lesson marked ready before it passes `npm run verify`.
- If you run low on room, finish fewer lessons properly. One complete lesson beats five thin ones.

---

## 2. Stack

I checked these versions on 28 December 2026. Use the latest stable release of each when you start, and read the current docs rather than relying on memory.

| Need | Use |
|---|---|
| Framework | Next.js (16.5 when checked, needs Node 20.9 or later), App Router, TypeScript in strict mode |
| Next.js docs | Bundled with the package at `node_modules/next/dist/docs`. Read the relevant page before you write routing, MDX or config code |
| Lessons | MDX through `@next/mdx`, one file per lesson in `content/`, loaded with a dynamic import and `generateStaticParams` |
| Maths | KaTeX through `remark-math` and `rehype-katex` |
| Styling | Tailwind CSS 4 |
| 2D animation | Canvas 2D for anything with many paths or particles, SVG for diagrams with few elements |
| 3D | Three.js with React Three Fiber, loaded only on pages that use it |
| Python in the browser | Pyodide (314.0 when checked, running Python 3.14) in a Web Worker |
| Code editor | CodeMirror 6 |
| Review scheduling | `ts-fsrs` |
| Saved progress | The browser (IndexedDB or localStorage) behind one small storage module, with export and import to a JSON file |
| Tests | Vitest for maths and logic, Playwright for pages |

Known traps:

- With Turbopack, remark and rehype plugins must be given as **strings** with serializable options, such as `'remark-math'` and `['rehype-katex', { strict: true, throwOnError: true }]`. Imported functions will not work.
- `mdx-components.tsx` is required for MDX in the App Router.
- Pyodide ships NumPy, SciPy, pandas 3, Matplotlib, statsmodels, scikit-learn, SymPy, XGBoost and LightGBM. It does **not** ship `arch`, `cvxpy` or `numba`. Write GARCH by hand with SciPy, and use SciPy for optimisation.
- Load Pyodide only when I first press Run, show the download progress, and keep one worker alive between cells. The Stop button terminates the worker and starts a new one.
- Heavy simulation in the animations runs in a Web Worker using typed arrays, so the page never freezes.

No backend, no login, no API keys, no paid services. The site must build as static files that I can run locally or host anywhere free.

---

## 3. What every lesson contains

Every lesson follows this order. The section names can vary to suit the topic. The content cannot be skipped.

1. **The question.** One concrete question the lesson answers, before any theory.
2. **Intuition.** Plain words and a picture. No symbols yet.
3. **Real-world example.** An everyday or business situation, with actual numbers worked through.
4. **The maths.** Definition or theorem, stated with its conditions, then the derivation one step at a time. Each step can be expanded to show why it is allowed.
5. **Interactive animation.** At least one that I can control. See Section 5.
6. **How quants use it.** Which desk or role, for which decision, with a worked calculation.
7. **How it changes the analysis.** A side-by-side panel: the same analysis done without the idea and with it, and the different conclusion each one reaches. Use numbers.
8. **Python and model analysis.** See Section 4.
9. **When it breaks.** The assumption that fails in practice, and what it looks like when it does.
10. **Practice.** Three to six problems from easy to interview level, with hints and full solutions, and at least one that needs code.
11. **Quick quiz.** Four to six questions. Wrong answers explain the misunderstanding behind that choice.
12. **Recap.** The key formulas, the links to earlier and later lessons, and the review cards added to my deck.

Writing rules: explain each term the first time it appears, and each symbol under the formula where it first appears. Use short sentences. Build on earlier lessons by name. Never write "clearly", "obviously" or "it is easy to see". Write all explanations in your own words.

### The standard to match: the law of large numbers

Build this lesson first and hold every other lesson to its level. The numbers below are checked. Your code must reproduce them.

- **Question.** If one outcome is random, why can a business built on thousands of them be predictable?
- **Real-world example.** A car insurer. Each policy has a 5% chance of one claim costing 40,000, so the expected cost is 2,000 per policy. For a single policy the standard deviation is about 8,718, so one policy tells you nothing. Averaged over 100 policies the standard error is about 872, still 44% of the expected cost. Over 100,000 policies it is about 28, or 1.4%. The insurer never learns who will crash, and does not need to.
- **Maths.** For independent, identically distributed variables with a finite mean, the sample average converges to that mean. Give the weak form (in probability) and the strong form (almost surely), and prove the weak form with Chebyshev when the variance is finite. Say plainly that the theorem itself needs only a finite mean, while the σ/√n error size needs a finite variance.
- **Animation.** Many running averages drawn at once, all starting wild and squeezing into a funnel of ±1.96σ/√n. I can change the distribution, the number of paths and the sample size, and drag through time. One distribution is Cauchy, where the averages never settle.
- **How quants use it.** Monte Carlo pricing: an option price is the average of many simulated discounted payoffs. Take a call with spot 100, strike 100, rate 5%, volatility 20% and one year. The exact price is 10.4506 and the discounted payoff has a standard deviation of 14.72. With 10,000 paths the 95% error is ±0.29. With 1,000,000 it is ±0.029. Getting to ±0.01 takes about 8.3 million.
- **How it changes the analysis.**
  - *Pricing.* Without it: "the simulation says 10.62." With it: "10.62 ± 0.29, which cannot be told apart from 10.45." Since halving the error costs four times the paths, reducing variance is worth more than adding computers.
  - *Forecasting returns.* Without it: "this stock returned 8% a year for 25 years, so expect 8%." With it: at 20% volatility the standard error after 25 years is 4 percentage points, so the 95% range runs from about 0% to 16%. Sampling daily instead of yearly does not narrow it, because only the length of history matters for the mean. Daily data does sharpen the volatility estimate. So quants trust volatility estimates far more than return estimates.
- **When it breaks.** Distributions with no finite mean, strongly dependent data, and markets whose behaviour changes halfway through the sample.
- **Python.** The full model analysis from Section 4, applied to the Monte Carlo price.

### Seeds for other core ideas

Use these as starting points, and invent equally concrete ones for the rest.

| Idea | Real-world example | How quants use it | What it changes |
|---|---|---|---|
| Bayes' rule | A positive test for a rare disease is usually a false alarm | Updating belief that a signal is real after a good backtest | A "95% significant" strategy drawn from hundreds tried is probably noise |
| Conditional expectation | Updating an arrival time as the journey goes on | The fair price now, given what is known now | You price on today's information, never on tomorrow's |
| Central limit theorem | Heights, measurement errors | Error bars on simulations and P&L | You report a range, and you distrust it when tails are fat |
| Fat tails | Floods and city sizes | Sizing for crashes | A normal model calls some real market days practically impossible |
| Correlation and diversification | Selling both umbrellas and sunscreen | Portfolio risk | Adding a risky asset can lower total risk |
| Martingale | A fair game: no betting system creates an edge | Discounted prices under the risk-neutral measure | Pricing stops needing a forecast |
| Quadratic variation | Coastline length grows as the ruler shrinks | Measuring realised volatility | The squared-move term cannot be dropped, which is why Itô differs from ordinary calculus |
| Itô's lemma | Up 50% then down 50% leaves you at 75% | Going from a stock model to an option model | Typical growth is μ − σ²/2, not μ |
| Girsanov | Re-weighting a survey sample to match the population | Moving from real-world to risk-neutral probabilities | The same paths give a price without knowing the expected return |
| Mean reversion | A stretched spring, or a room thermostat | Rates, spreads, pairs trading | You ask how long the gap takes to close, not only how wide it is |
| Replication | Two baskets with identical contents cost the same | Pricing by building the payoff | Price comes from the cost of the hedge, not from opinion |
| Black-Scholes | Pricing insurance by what it costs to cover the claim | Quoting options in volatility terms | You compare options by implied volatility, not by price |
| Gamma and theta | Paying rent for the right to benefit from big moves | Long or short volatility positions | Profit depends on realised against implied volatility |
| Value at Risk | How high to build a flood wall | Risk limits and capital | You ask how bad it gets beyond the limit, which leads to expected shortfall |
| Overfitting | Memorising past exam answers | Judging backtests | You count how many strategies were tried before trusting the best one |

---

## 4. Python and the mathematical model analysis

Python is never taught as syntax alone. From the first Python lesson, each piece of code carries out an analysis of a mathematical model, and I learn the syntax because the model needs it.

Every Python section walks through these eight steps, visibly labelled:

1. **What are we modelling, and what decision depends on it?**
2. **Assumptions.** Listed one by one, each marked reasonable, doubtful or false in real markets.
3. **The equations.** With every variable and parameter defined, including units.
4. **Equation to code.** The formula beside the code, linked: hovering over a term highlights the line that computes it, and the other way round.
5. **Check it.** Against a closed form, a limiting case or a known value. Show the error, not only the answer.
6. **Sensitivity.** Move each input across a sensible range and plot the output. Say which input matters most.
7. **Fit it to data.** Estimate the parameters, give their uncertainty, and look at what the model fails to explain.
8. **Verdict.** Where the model can be trusted, where it cannot, and what I would do differently because of it.

Simple lessons can keep some steps to a line or two, but all eight appear. Save each finished analysis as a one-page **model card**, collected at `/models`, so that by the end I have a library covering everything from compound interest to Heston.

The code cells:

- Editable, with Run, Stop and Reset. Output shows text, tables, plots and readable errors.
- Code is commented for a beginner in the early modules, and gets closer to professional style as the course goes on.
- Exercises have hidden checks that say what is wrong, not only that something is.
- Every random example sets a seed.
- A download button gives the lesson as a `.ipynb` notebook.
- A script runs every code cell of every lesson through Pyodide in Node and fails if any cell errors or misses its expected value.

Data: generate synthetic data in code and label it "synthetic" wherever it appears. Let me upload my own CSV of prices. Never present invented numbers as real market history.

---

## 5. Animations

These are the reason to build a website rather than read a book. The stochastic analysis modules (4 to 8) deserve the most care.

### Rules for all of them

- **Driven by the real maths.** Every frame is computed from a simulation or a formula. Never draw a curve by hand to look right.
- **Repeatable.** The picture is a pure function of seed, parameters and time, so I can pause, step, change speed, and drag the timeline backwards as well as forwards.
- **Two modes.** *Story* plays three to five short steps with a caption for each. *Explore* hands me the controls.
- **Predict first.** Before the key moment, ask what I think will happen, then show it.
- **Numbers on screen.** Show the live estimate beside the theoretical value, so I can watch them agree.
- **Linked colour.** A term keeps one colour in the equation, the animation and the code. For example, drift is always one colour and randomness another. Pair colour with a label or line style as well, and check it for colour blindness.
- **Smooth.** Aim for 60 frames a second on an ordinary laptop with 500 paths. Pause when off screen.
- **Usable by everyone.** Keyboard controls, touch support, a text description, and still frames for people who have reduced motion switched on.

Build one shared engine first: seeded random numbers, path simulators, a player with timeline and controls, axes, and a live histogram. Every scene uses it.

### Signature scenes for stochastic analysis

Each needs a unit test for the fact in the last column.

| # | Scene | What I see and control | Fact to verify |
|---|---|---|---|
| 1 | Pollen in water | A large particle knocked about by hundreds of small ones, leaving its trail. The x-coordinate unrolls into a path over time | After the first few collisions, mean squared displacement grows in proportion to time |
| 2 | Coin flips become Brownian motion | A slider takes the steps from 10 to 10,000 while the path is rescaled by 1/√n and the end-point histogram fills in | Variance at time 1 is 1, and the end point tends to a normal |
| 3 | Infinite zoom | Keep zooming into one path. New detail is filled in with Brownian bridges and it never smooths out | Stretching time by c and space by √c gives the same law |
| 4 | Quadratic variation | Finer and finer partitions. Squared moves stack into a bar that settles at t while total path length explodes. A smooth curve alongside does the opposite | Sum of squared increments tends to t, with standard deviation t√(2/n) |
| 5 | Information arriving | A tree of possible worlds. As time passes, impossible branches fade and the conditional expectation updates | The tower property |
| 6 | Martingale fan | Freeze a path anywhere, and hundreds of possible futures burst out of that point. Their average stays level | E[B(t) given F(s)] = B(s) |
| 7 | The doubling strategy | Bet 1, double after each loss, stop after 10 losses. Many small wins, then one collapse | Wins 1 with probability 1 − 1/1024, loses 1,023 with probability 1/1024, mean 0 |
| 8 | Reflection principle | A path touches a level and its mirror image splits off. Pairs are matched and counted | P(max over [0,1] ≥ 1) = 2P(B(1) ≥ 1) = 0.3173 |
| 9 | Building the Itô integral | Rectangles under a Brownian path using the left end of each interval, then the midpoint. Refine and watch the two answers stay apart | ∫B dB is (B(T)² − T)/2 for Itô and B(T)²/2 for Stratonovich |
| 10 | Itô's lemma, term by term | For f(B) = B², the change in f is split into stacked contributions. Switch off the second-order term and the reconstruction drifts away | As the steps shrink, the missing amount tends to exactly t |
| 11 | Volatility drag | Hundreds of geometric Brownian paths, with mean and median lines pulling apart | With μ = 8%, σ = 40% and 10 years, the mean multiplies by 2.2255 while the median stays at 1.00 |
| 12 | Mean reversion | An Ornstein-Uhlenbeck path drawn as a ball on a spring. Drag it away and let go | Stationary variance σ²/(2κ), half-life ln 2/κ |
| 13 | A cloud of particles becomes a density | Thousands of particles move on their own while the Fokker-Planck solution is drawn over their histogram | Histogram and equation agree at every time shown |
| 14 | Feynman-Kac | Pick a point. Paths fly from it to the payoff, their average flies back, and that point of the price surface lights up. Repeat until the surface is filled | The path average matches the PDE solution |
| 15 | Girsanov | The paths never move. Their weights change, shown by thickness and opacity, and the average line tilts | Weight exp(−θB(T) − θ²T/2) averages to 1, and B(t) + θt is Brownian under the new measure |
| 16 | Simulating an SDE | Exact, Euler and Milstein paths driven by the same noise, with a log-log error plot building up beside them | Strong order 1/2 for Euler and 1 for Milstein |
| 17 | Jumps | Poisson arrivals drop onto a diffusion. Raise the jump rate and size, and watch the tails fatten | Count has mean and variance λt |
| 18 | Correlated Brownian motions | A round cloud is stretched into an ellipse by a Cholesky factor while two paths begin to move together | Sample correlation matches ρ |

### Scenes for the rest of the course

| Module | Scenes |
|---|---|
| 2, 3 | Galton board, running averages (the lesson above), Bayes as areas, correlation cloud, bootstrap resampling, regression as squares, volatility clustering |
| 10, 11 | Binomial tree folding backwards, tree price converging to Black-Scholes, payoff diffusing back through time as a 3D surface |
| 12 | Greek surfaces in 3D, and a delta-hedging game where I rebalance by hand and then compare with the automatic hedge |
| 13 to 15 | Barrier knock-outs, early-exercise boundary, implied volatility surface I can rotate and reshape, Heston volatility colouring the price path, stable against exploding finite-difference grids, Monte Carlo with and without variance reduction |
| 16, 17 | Yield curve moved by level, slope and curvature, short-rate paths generating a curve, default times and credit losses as correlation rises |
| 18 | Efficient frontier with draggable assets, Kelly betting, VaR and expected shortfall on a moving loss distribution |
| 19, 20 | A live limit order book, a market maker managing inventory, overfitting in slow motion as more strategies are tried |

---

## 6. Syllabus

Keep this in one typed file, `content/curriculum.ts`, holding the id, title, prerequisites, estimated minutes and status of each lesson. Navigation, progress, search and the study plan all read from it. If you find a real gap, add a lesson and log it. Do not remove any.

### Part I: Foundations

**Module 0. The maths you need**
- 0.1 Exponentials, logs, and simple against log returns
- 0.2 Derivatives as sensitivity
- 0.3 Taylor series, and why the second-order term will matter later
- 0.4 Integration, and expectation as an area
- 0.5 Several variables: partial derivatives, gradients, chain rule, Lagrange multipliers
- 0.6 Vectors and matrices: a portfolio as a dot product
- 0.7 Eigenvalues, positive semi-definite matrices, Cholesky
- 0.8 Differential equations and a first look at the heat equation

**Module 1. Python through mathematical models**
- 1.1 Variables, functions and loops: the compound interest model
- 1.2 NumPy and vectorised code: a linear portfolio P&L model
- 1.3 Numerical error: finite differences, and why a smaller step is not always better
- 1.4 pandas: turning prices into a log-return model
- 1.5 Plotting a model against data: histograms and QQ plots
- 1.6 Random numbers and seeds: simulating a betting game
- 1.7 Fitting a model: least squares and maximum likelihood
- 1.8 Root-finding and optimisation: a bond's yield from its price
- 1.9 One complete model analysis: a random walk with drift for a stock

### Part II: Probability and statistics

**Module 2. Probability**
- 2.1 Outcomes, events and counting
- 2.2 Conditional probability, independence and Bayes' rule
- 2.3 Random variables: mass, density and distribution functions
- 2.4 Expectation, variance and the indicator trick
- 2.5 Bernoulli, binomial, geometric and Poisson
- 2.6 Uniform, exponential, normal and lognormal
- 2.7 Heavy tails: Student t, Pareto, and moments that do not exist
- 2.8 Joint distributions, covariance and correlation
- 2.9 The multivariate normal
- 2.10 Conditional expectation, the tower property and total variance
- 2.11 Moment generating and characteristic functions
- 2.12 Inequalities: Markov, Chebyshev and Jensen
- 2.13 The law of large numbers
- 2.14 The central limit theorem
- 2.15 Transformations and order statistics

**Module 3. Statistics and time series**
- 3.1 Estimators: bias, variance and standard error
- 3.2 Maximum likelihood
- 3.3 Confidence intervals, hypothesis tests and multiple testing
- 3.4 Bayesian inference
- 3.5 Linear regression and its assumptions
- 3.6 Regression in finance: beta, factor models, robust standard errors
- 3.7 The bootstrap
- 3.8 Principal component analysis
- 3.9 Stationarity, autocorrelation and ARMA models
- 3.10 Unit roots and cointegration
- 3.11 Volatility clustering: EWMA, ARCH and GARCH
- 3.12 Estimating covariance matrices, and shrinkage
- 3.13 Copulas and tail dependence
- 3.14 State-space models and the Kalman filter

### Part III: Stochastic analysis

**Module 4. Random processes in discrete time**
- 4.1 The simple random walk
- 4.2 Gambler's ruin
- 4.3 Markov chains and stationary distributions
- 4.4 The Poisson process
- 4.5 Filtrations: modelling what is known, and when
- 4.6 Martingales
- 4.7 Stopping times, optional stopping and the doubling trap

**Module 5. Measure theory, only as much as you need**
- 5.1 Why naive probability breaks, and sigma-algebras
- 5.2 Measures and probability spaces
- 5.3 Measurable functions and the Lebesgue integral
- 5.4 Types of convergence, monotone and dominated convergence
- 5.5 Conditional expectation as a best guess (projection)
- 5.6 Change of measure and the Radon-Nikodym derivative
- 5.7 Continuous-time filtrations, adapted processes and martingales

**Module 6. Brownian motion**
- 6.1 From random walk to Brownian motion (Donsker's theorem)
- 6.2 Definition, covariance and basic properties
- 6.3 Path properties: continuous, nowhere differentiable, self-similar
- 6.4 Quadratic variation
- 6.5 The Markov property and the three key martingales
- 6.6 Hitting times, the reflection principle and the running maximum
- 6.7 Brownian bridge and Lévy's construction
- 6.8 Drift, scaling and correlated Brownian motions

**Module 7. Stochastic calculus**
- 7.1 Why ordinary calculus fails on Brownian paths
- 7.2 Building the Itô integral
- 7.3 The martingale property and the Itô isometry
- 7.4 Itô's lemma
- 7.5 Itô with time, several variables and the product rule
- 7.6 Itô against Stratonovich
- 7.7 Lévy's characterisation and local martingales
- 7.8 Girsanov's theorem and the Novikov condition
- 7.9 The martingale representation theorem, and why it means you can hedge

**Module 8. Stochastic differential equations**
- 8.1 What an SDE says, strong and weak solutions, existence and uniqueness
- 8.2 Geometric Brownian motion
- 8.3 The Ornstein-Uhlenbeck process
- 8.4 Square-root processes and the Feller condition
- 8.5 Generators and the Kolmogorov equations (Fokker-Planck)
- 8.6 The Feynman-Kac formula
- 8.7 Simulating SDEs: Euler, Milstein, strong and weak error
- 8.8 Jump processes and Itô's lemma with jumps
- 8.9 Optimal stopping and stochastic control: the HJB equation

### Part IV: Derivatives pricing

**Module 9. Markets and products**
- 9.1 How markets work: exchanges, dealers, order types, clearing
- 9.2 Time value of money, discounting and bonds
- 9.3 Stocks, dividends, indices and currencies
- 9.4 Forwards and futures: cost of carry
- 9.5 Options: payoffs, moneyness and exercise styles
- 9.6 Option strategies
- 9.7 Put-call parity and no-arbitrage bounds
- 9.8 Swaps

**Module 10. No-arbitrage and the binomial model**
- 10.1 One period: pricing by replication
- 10.2 Risk-neutral probabilities, and what they are not
- 10.3 The multi-step tree
- 10.4 The two fundamental theorems of asset pricing
- 10.5 American options on a tree
- 10.6 From the tree to Black-Scholes

**Module 11. Black-Scholes**
- 11.1 The model and its assumptions
- 11.2 First derivation: delta hedging and the PDE
- 11.3 Second derivation: risk-neutral expectation
- 11.4 Solving the PDE through the heat equation
- 11.5 Reading the formula: what N(d1) and N(d2) mean
- 11.6 Dividends, currencies and futures: Merton, Garman-Kohlhagen, Black-76, and Bachelier
- 11.7 Change of numéraire and exchange options
- 11.8 Where Black-Scholes fails, and why traders still use it

**Module 12. Greeks and hedging**
- 12.1 Delta and gamma
- 12.2 Theta, and the trade-off with gamma
- 12.3 Vega and rho
- 12.4 Vanna, volga and charm
- 12.5 Hedging at discrete times, and the error it leaves
- 12.6 P&L explained: realised against implied volatility
- 12.7 Running an options book

**Module 13. American and exotic options**
- 13.1 Digital options and hedging near expiry
- 13.2 Barrier options
- 13.3 Asian options
- 13.4 Lookback, forward-start and cliquet options
- 13.5 American options: early exercise and the free boundary
- 13.6 Several assets: baskets, spreads and quantos

**Module 14. Volatility**
- 14.1 Realised and implied volatility
- 14.2 Building an implied volatility solver that never fails
- 14.3 Smile, skew and term structure
- 14.4 The volatility surface, SVI and no-arbitrage conditions
- 14.5 The distribution hidden in option prices (Breeden-Litzenberger)
- 14.6 Local volatility and Dupire's formula
- 14.7 Stochastic volatility: Heston
- 14.8 SABR
- 14.9 Jump-diffusion: Merton
- 14.10 Variance swaps and volatility indices
- 14.11 Rough volatility: a first look

**Module 15. Numerical methods**
- 15.1 Monte Carlo pricing
- 15.2 Variance reduction: antithetic, control variates, importance sampling
- 15.3 Quasi-Monte Carlo
- 15.4 Greeks by simulation: bumping, pathwise, likelihood ratio
- 15.5 American options by regression (Longstaff-Schwartz)
- 15.6 Finite differences: the explicit scheme and stability
- 15.7 Implicit schemes, Crank-Nicolson and early exercise
- 15.8 Fourier methods: Carr-Madan and COS
- 15.9 Calibration, and why it is unstable
- 15.10 Automatic differentiation

### Part V: Rates and credit

**Module 16. Interest rates**
- 16.1 Compounding, day counts, zero, forward and par rates
- 16.2 Building a yield curve, and overnight rates after LIBOR
- 16.3 Duration, convexity and DV01
- 16.4 Swaps and multi-curve discounting
- 16.5 Short-rate models: Vasicek and CIR
- 16.6 Hull-White: fitting today's curve
- 16.7 The HJM framework
- 16.8 Market models for forward rates
- 16.9 Caps, floors and swaptions

**Module 17. Credit and counterparty risk**
- 17.1 Default probability and hazard rates
- 17.2 Credit default swaps
- 17.3 Structural models: a company's equity as an option
- 17.4 Portfolio credit, default correlation and the lessons of 2008
- 17.5 Counterparty exposure and CVA
- 17.6 Funding, margin and the other valuation adjustments

### Part VI: Portfolios, risk and trading

**Module 18. Portfolio theory and risk management**
- 18.1 Utility and risk aversion
- 18.2 Mean-variance optimisation and the efficient frontier
- 18.3 CAPM and arbitrage pricing theory
- 18.4 Factor models
- 18.5 Estimation error, robust optimisation and Black-Litterman
- 18.6 Risk parity and hierarchical methods
- 18.7 The Kelly criterion
- 18.8 Merton's portfolio problem
- 18.9 Value at Risk three ways
- 18.10 Expected shortfall, coherent measures and backtesting risk models
- 18.11 Extreme value theory and stress testing

**Module 19. Systematic trading**
- 19.1 From hypothesis to signal
- 19.2 Backtesting without fooling yourself
- 19.3 Sharpe ratio, drawdown and correcting for the number of trials
- 19.4 Momentum and mean reversion
- 19.5 Pairs trading and statistical arbitrage
- 19.6 Cross-sectional signals, information coefficient and breadth
- 19.7 The limit order book and market microstructure
- 19.8 Market making: adverse selection and inventory
- 19.9 Trading costs and optimal execution (Almgren-Chriss)
- 19.10 From signals to a portfolio

**Module 20. Machine learning for quants**
- 20.1 Bias, variance, and why financial data is hard
- 20.2 Ridge, lasso and elastic net
- 20.3 Trees, random forests and boosting
- 20.4 Cross-validation for time series: purging and embargo
- 20.5 Features, labels and leakage
- 20.6 Clustering and hidden Markov regimes
- 20.7 Neural networks: fast pricing and deep hedging
- 20.8 Reinforcement learning for execution

### Part VII: Becoming employable

**Module 21. Tools, interviews and projects**
- 21.1 C++ for quants: types, memory and speed
- 21.2 C++ for quants: a Monte Carlo pricer (read and explain here, compile on my own machine)
- 21.3 SQL and market data
- 21.4 Software habits: version control, testing, reproducible research
- 21.5 Interview probability and brain teasers
- 21.6 Interview stochastic calculus and derivatives
- 21.7 Mental maths and market-making games
- 21.8 What quants do: trader, researcher, developer, risk and validation

**Capstone projects.** Each has a brief, milestones, a marking guide and a reference solution kept hidden until I ask for it.
- A. An option pricing library, tested against closed forms
- B. A delta-hedging study: when does selling volatility make money?
- C. An implied volatility surface, built and calibrated with Heston
- D. A yield curve and swaption pricer
- E. A pairs-trading backtest with honest costs and statistics
- F. A portfolio risk system with VaR, expected shortfall and stress tests

---

## 7. The site around the lessons

| Page | Purpose |
|---|---|
| Home | Where I stopped, what is due for review, and the next lesson. One obvious button |
| Course map | All modules as a prerequisite graph. Shows what I have done, what is open and what each lesson leads to |
| Lesson | The content, with a table of contents, a notes box, and previous and next |
| Study plan | I enter hours per week and a start date and get a dated schedule. It re-plans when I fall behind, without scolding me |
| Review | Spaced repetition cards from the lessons I have finished |
| Module exam | About ten mixed questions. I can take it first to skip a module I already know |
| Lab | Free-standing tools: option pricer with Greeks, path simulator, volatility surface, delta-hedging game, portfolio optimiser, and an empty Python notebook |
| Models | The model cards from Section 4 |
| Formulas | Searchable sheet. Each formula links to its lesson |
| Glossary | Every term in one or two plain sentences, also shown as a hover note inside lessons |
| Books | For each module, the standard texts worth reading alongside, with a line on when to use each |

The study plan offers four routes through the same lessons: the **full course**, **derivatives** (Parts I to V), **trading** (Parts I, II and VI, plus Modules 4, 9 and 12, and the short prerequisites they need), and an **interview sprint**.

### Look and feel

This is a place to read and think for an hour at a time.

- Two themes: a dark one like a chalkboard and a light one like good paper. Avoid the usual purple gradients, glowing cards and rows of identical boxes.
- Lesson text in a readable serif around 18px with lines of roughly 70 characters. Interface text in a plain sans. Code in a clear monospace.
- Animations can break out wider than the text. Nothing else competes with them for attention.
- Movement belongs to the teaching animations. Keep page transitions and decoration quiet.
- Everything works on a phone, including the animations. Wide equations scroll inside their own box.
- Meet WCAG AA contrast in both themes, and work fully by keyboard.

---

## 8. Getting the maths right

Put all pricing and simulation code in `lib/quant/` as pure, tested functions. Lessons, animations and quizzes import from there. A number that appears in a lesson should be computed or tested, not typed from memory.

**Conventions.** Rates are continuously compounded, volatility is annual, time is in years. Theta is per year unless labelled per day. Vega and rho are per 1.00 change, and the interface also shows them per one percentage point. State the measure (real-world P or risk-neutral Q) every time an expectation is used in Parts III to V.

**Reference values.** I had these computed separately, and cross-checked the harder ones by simulation. Your library must match them to the digits shown, except where a tolerance is given. Unless a row says otherwise: spot 100, strike 100, rate 5%, no dividend, volatility 20%, one year.

| Quantity | Value |
|---|---|
| European call / put | 10.4506 / 5.5735 |
| Call delta, gamma | 0.6368, 0.01876 |
| Call vega, theta, rho | 37.524, −6.4140, 53.232 |
| Digital call paying 1 | 0.5323 |
| Three-step CRR tree, European call | 11.0439 |
| American put | 6.0904 (within 0.001) |
| American put, spot 36, strike 40, rate 6% | 4.4867 (within 0.001). European version 3.8443 |
| Call / put, strike 105, dividend yield 3%, volatility 25%, half a year | 5.2966 / 9.1929 |
| Black-76 call, forward 100 | 7.5771 |
| Bachelier call, forward 100, normal volatility 20 | 7.5897 |
| Down-and-out call, barrier 90, continuously monitored | 8.6655 |
| Geometric Asian call, continuous averaging | 5.5468 |
| Exchange option, both assets 100, volatilities 20% and 30%, correlation 0.5 | 10.5243 |
| Merton jump call, risk-neutral λ = 0.5, log-jump mean −0.10 and standard deviation 0.15 | 11.6617 |
| Heston call, v0 = 0.04, κ = 2, θ = 0.04, vol of vol 0.3, ρ = −0.7 | 10.3942 |
| Vasicek 5-year zero, r0 = 3%, κ = 0.5, θ = 4%, σ = 1% | 0.834287 |
| CIR 5-year zero, same but σ = 10% | 0.835234 |
| Standard deviation of the discounted delta-hedging error for the base call, real drift equal to r, 21 / 84 / 252 rebalances | 1.40 / 0.71 / 0.42 (within 5%) |
| Gambler's ruin, from 50 to 100 before 0, unit bets, win probability 0.49 | 0.1192 |
| 1-day 99% VaR, portfolio of 1,000,000, normal, daily standard deviation 1%, zero mean | 23,263 |
| Expected shortfall for the same, at 97.5% / 99% | 23,378 / 26,652 |

**Also test relationships, not only values:** put-call parity, prices rising with volatility, American at least as large as European, trees and finite differences converging to closed forms, Monte Carlo inside its own error bars, Heston approaching Black-Scholes as vol of vol goes to zero, and each Greek matching a finite difference.

**Before a lesson is marked ready:**

1. Re-derive its main result yourself, step by step, and compare with what you wrote.
2. Check that each theorem states its conditions.
3. Recompute every number in the text and quiz with code.
4. Solve each practice problem from the question alone, and compare with the stored solution.
5. If you are unsure of a claim, check it against a reliable source or leave it out. Never invent a quote, a citation or a historical figure.

---

## 9. Build order

**Phase 0. Foundation.** Project, theme, MDX with maths, curriculum file with every lesson, course map, lesson layout, saved progress, tests, and `npm run verify`.

**Phase 1. Prove the standard.** The animation engine, the Python cell, and the law of large numbers lesson finished to the level in Section 3. Then signature scenes 2, 4 and 10, so the engine is proven on hard cases early. **Stop here and show me.** Everything after copies this quality, so I want to react before you repeat it.

**Phase 2. Part I and Part II.** Modules 0 to 3.

**Phase 3. Part III.** Modules 4 to 8 with all 18 signature scenes. Take the most time here.

**Phase 4. Part IV.** Modules 9 to 15, with the pricer, hedging game and volatility surface in the Lab.

**Phase 5. Parts V and VI.** Modules 16 to 20.

**Phase 6. Part VII and finish.** Module 21, capstones, module exams, the study plan routes, and a full read-through as a beginner, fixing whatever confuses.

Within a phase, work one module at a time: `lib/quant` functions and tests, then animations, then lessons, then the review cards and module exam.

### `npm run verify` must check

- Types, lint, unit tests and a production build
- Every "ready" lesson has all twelve parts from Section 3 and all eight model analysis steps (make each part an MDX component, so its title can vary and the check still works)
- Every quiz question has exactly one correct answer and an explanation for each wrong one
- Every Python cell runs and gives its expected result
- Every internal link, prerequisite and glossary term exists
- Every equation renders without a KaTeX error

For each new animation, also take Playwright screenshots at the start, middle and end, on desktop and phone sizes, in both themes. **Open the images and look at them.** Fix overlapping labels, empty canvases, clipped axes and unreadable text before moving on.

### Done means

A lesson is done when it passes verify, you have looked at it in the browser, and a beginner who finished the lessons before it could follow every line. A phase is done when all its lessons are done, `PROGRESS.md` is current and everything is committed. At the end of each phase, tell me in a few sentences what I can now use, what you are least sure of, and what comes next.

---

## 10. Start

Read this file fully. Then give me a short plan for Phases 0 and 1, list anything in this brief that contradicts itself or that you would do differently, and begin Phase 0 without waiting for approval.
