import type { Cell } from "@/lib/python/types";

const bill: Cell = {
  id: "19.9/bill",
  title: "The bill of a schedule",
  prints: ["Average bill", "evenly over 5 days"],
  code: String.raw`import numpy as np

# 100,000 shares at 100. Time in days, money in units of the price.
X, T, N = 100_000, 5.0, 50
sigma = 2.0          # the price moves by 2 a day
eta = 3e-6           # price given up per (share per day)
g = 2e-6             # lasting push of the price per share sold
fixed = 0.02 + 0.005 # half the spread, and a fee, per share

def expected(sells, tau):
    """Average bill and its standard deviation. sells: shares per step."""
    left = X - np.cumsum(sells)
    average = fixed * X + g * X**2 / 2 + eta * (sells**2).sum() / tau
    # selling in steps, the average push is a little smaller than g X^2 / 2
    average -= g * (sells**2).sum() / 2
    return average, sigma * np.sqrt(tau * (left[:-1]**2).sum())

def play(sells, tau, days, rng):
    """Sell on many simulated price paths. Returns the bills."""
    price = np.full(days, 100.0)
    money = np.zeros(days)
    for n in sells:
        money += n * (price - fixed - eta * n / tau)
        price += -g * n + sigma * np.sqrt(tau) * rng.normal(size=days)
    return 100.0 * X - money                # paper value minus real money

def best(lam, X=X, T=T, N=N, eta=eta, sigma=sigma):
    """Schedule with the smallest average + lam * variance."""
    tau = T / N
    kappa = np.sqrt(lam * sigma**2 / eta)
    t = np.linspace(0, T, N + 1)
    if kappa * T < 1e-6:
        left = X * (1 - t / T)
    else:
        left = X * np.sinh(kappa * (T - t)) / np.sinh(kappa * T)
    return -np.diff(left)

rng = np.random.default_rng(seed=1909)
one_day = np.zeros(N)
one_day[:10] = X / 10
plans = {"evenly over 1 day": one_day,
         "evenly over 5 days": np.full(N, X / N),
         "best for lam = 1e-6": best(1e-6)}
print("Plan                    Average bill (played)      One sd (played)")
for name, sells in plans.items():
    average, risk = expected(sells, T / N)
    bills = play(sells, T / N, 100_000, rng)
    print(f"{name:20} {average:9,.0f} ({bills.mean():7,.0f} "
          f"± {1.96 * bills.std() / np.sqrt(len(bills)):5,.0f})   "
          f"{risk:8,.0f} ({bills.std():8,.0f})")`,
};

const check: Cell = {
  id: "19.9/check",
  title: "Is this the best schedule? Ask an optimiser",
  prints: ["Largest difference", "Every other plan"],
  code: String.raw`def score(sells, lam, tau):
    """Impact bill plus lam times variance: what the plan can change."""
    left = X - np.cumsum(sells, axis=-1)
    return (eta * (sells**2).sum(axis=-1) / tau
            + lam * sigma**2 * tau * (left[..., :-1]**2).sum(axis=-1))

# The score is a bowl in the numbers left after each step. Its lowest point
# solves a system of linear equations.
lam, tau = 1e-6, T / N
A = (np.diag(np.full(N - 1, 2 * eta / tau + lam * sigma**2 * tau))
     - np.diag(np.full(N - 2, eta / tau), 1)
     - np.diag(np.full(N - 2, eta / tau), -1))
b = np.zeros(N - 1)
b[0] = eta / tau * X
left = np.linalg.solve(A, b)
exact = -np.diff(np.concatenate([[X], left, [0]]))
gap = np.abs(X - np.cumsum(exact) - (X - np.cumsum(best(lam)))).max()
print(f"Largest difference in shares left: {gap:,.0f} of {X:,}")

# Any other plan: shift shares from one step to another
rng = np.random.default_rng(seed=1910)
moves = rng.normal(size=(10_000, N)) * 200
moves -= moves.mean(axis=1, keepdims=True)
others = score(exact + moves, lam, tau)
print(f"Every other plan costs more: {np.all(others > score(exact, lam, tau))}")
print(f"Score of the formula, compared with the exact best: "
      f"{score(best(lam), lam, tau) / score(exact, lam, tau) - 1:.4%} more")`,
};

const sensitivity: Cell = {
  id: "19.9/sensitivity",
  title: "The frontier, and the price of a wrong guess",
  prints: ["Risk aversion", "Impact guessed"],
  code: String.raw`import matplotlib.pyplot as plt

print("Risk aversion   Average bill   One sd    Sold on day 1")
for l in (0, 1e-7, 3e-7, 1e-6, 3e-6):
    sells = best(l)
    average, risk = expected(sells, tau)
    print(f"{l:13.0e} {average:14,.0f} {risk:8,.0f} "
          f"{sells[:10].sum() / X:13.0%}")

print("Impact guessed   Score, compared with the best plan")
right = score(best(lam), lam, tau)
for factor in (0.25, 0.5, 2, 4):
    wrong = score(best(lam, eta=eta * factor), lam, tau)
    print(f"{factor:8} times {wrong / right - 1:18.1%} worse")
print(f"Evenly over 5 days: {score(best(0), lam, tau) / right - 1:.0%} worse")

curve = np.array([expected(best(l), tau) for l in np.geomspace(1e-9, 1e-5, 60)])
plt.plot(curve[:, 1] / 1000, curve[:, 0] / 1000, "C0", label="best schedules")
for name, sells in plans.items():
    average, risk = expected(sells, tau)
    plt.plot(risk / 1000, average / 1000, "o", label=name)
plt.xlabel("One standard deviation of the bill, thousands")
plt.ylabel("Average bill, thousands")
plt.legend()
plt.show()`,
};

const root: Cell = {
  id: "19.9/root",
  title: "If the impact grows with the square root",
  prints: ["Half sold after"],
  code: String.raw`from scipy.optimize import minimize

def plan_for(size, power, factor, lam=1e-6, N=40, T=5.0):
    """Best schedule if a speed v costs factor * v**power per share."""
    t = T * np.linspace(0, 1, N + 1) ** 2   # short steps at the start
    step = np.diff(t)

    def total(z):
        sells = np.exp(z - z.max())
        sells = sells / sells.sum()         # shares of the position
        left = 1 - np.cumsum(sells)
        speed = size * sells / step
        cost = factor * (size * sells * speed**power).sum()
        risk = 4.0 * size**2 * (left[:-1]**2 * step[1:]).sum()
        return (cost + lam * risk) / size

    r = minimize(total, np.log(step), method="L-BFGS-B",
                 options={"maxiter": 2000, "maxfun": 200_000})
    sells = np.exp(r.x) / np.exp(r.x).sum()
    return t, np.concatenate([[1], 1 - np.cumsum(sells)])

# Both rules cost 0.30 per share for 100,000 shares sold evenly in one day
rules = {"proportional": (1.0, 0.30 / 1e5), "square root": (0.5, 0.30 / 1e5**0.5)}
print("Impact          Shares    Half sold after")
for name, (power, factor) in rules.items():
    for size in (25_000, 100_000, 400_000):
        t, left = plan_for(size, power, factor)
        half = np.interp(-0.5, -left, t)
        print(f"{name:13} {size:8,} {half:12.2f} days")`,
};

const fit: Cell = {
  id: "19.9/fit",
  title: "Synthetic record: which power does the impact have?",
  prints: ["SYNTHETIC", "Fitted power"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=1911)
m = 20_000                                  # past orders of many shares
size = 10 ** rng.uniform(-4, -1, m)         # share of the day's volume
hurried = rng.random(m) < 0.3               # sent because of a signal
time = np.sqrt(size)                        # larger orders take longer
# cost in daily volatilities: square root, luck, and the signal's own move
cost = (2 / 3 * np.sqrt(size) + 0.12 * hurried
        + np.sqrt(time / 3) * rng.normal(size=m))

powers = np.linspace(0.05, 1.2, 116)
curves = size[:, None] ** powers            # one column for each power

def fit_power(weight):
    """Weighted least squares for cost = c * size**power. One row of
    weights for each fit: how often each order counts."""
    w = weight / time                       # less weight for much luck
    top = (w * cost) @ curves
    best = (top**2 / (w @ curves**2)).argmax(axis=-1)
    return powers[best]                     # the power that explains most

print("SYNTHETIC record of 20,000 orders, true power 0.50")
print(f"Luck of one order of 1% of the volume: "
      f"{np.sqrt(0.1 / 3):.2f}, its impact {2 / 3 * 0.1:.2f}")
for name, keep in (("all orders", np.ones(m, bool)),
                   ("without signal", ~hurried)):
    again = rng.multinomial(m, np.full(m, 1 / m), size=60) * keep
    print(f"Fitted power, {name:15} {fit_power(1.0 * keep):.2f} "
          f"± {1.96 * fit_power(again).std():.2f}")

edges = np.logspace(-4, -1, 10)
middle = np.sqrt(edges[1:] * edges[:-1])
group = np.digitize(size, edges[1:-1])
for mask, colour, name in ((np.ones(m, bool), "C1", "all orders"),
                           (~hurried, "C0", "without signal")):
    mean = [cost[mask & (group == k)].mean() for k in range(9)]
    error = [cost[mask & (group == k)].std()
             / np.sqrt((mask & (group == k)).sum()) for k in range(9)]
    plt.errorbar(middle, mean, 1.96 * np.array(error), fmt="o", color=colour,
                 label=name)
plt.plot(middle, 2 / 3 * np.sqrt(middle), "C2", label="square root")
plt.xscale("log")
plt.xlabel("Order as a share of the day's volume")
plt.ylabel("Cost per share, in daily volatilities")
plt.legend()
plt.show()`,
};

const yours: Cell = {
  id: "19.9/yours",
  title: "Your turn: the best schedule in steps",
  code: String.raw`import numpy as np

def schedule(shares, days, steps, impact, volatility, lam):
    """Shares to sell in each step, so that
    impact * sum(sells**2) / tau + lam * volatility**2 * tau * sum(left**2)
    is as small as possible. tau = days / steps, left = what is still held
    after each step."""
    # your code here
    raise NotImplementedError

print(schedule(100_000, 5, 5, 3e-6, 2.0, 1e-6).round())`,
  check: String.raw`rng = np.random.default_rng(seed=7)

def score_of(sells, days, impact, volatility, lam):
    tau = days / sells.shape[-1]
    left = sells.sum(axis=-1, keepdims=True) - np.cumsum(sells, axis=-1)
    return (impact * (sells**2).sum(axis=-1) / tau
            + lam * volatility**2 * tau * (left**2).sum(axis=-1))

for shares, days, steps, impact, lam in ((1e5, 5, 5, 3e-6, 1e-6),
                                         (4e4, 2, 20, 1e-6, 3e-7),
                                         (1e5, 1, 8, 3e-6, 0.0)):
    sells = np.asarray(schedule(shares, days, steps, impact, 2.0, lam), float)
    expect(sells.shape == (steps,), "Return one number for each step")
    expect(close(sells.sum(), shares, 1e-6 * shares), "Sell everything")
    if lam == 0:
        expect(close(np.ptp(sells), 0, 1e-6 * shares),
               "Without risk aversion the best plan is even")
    moves = rng.normal(size=(2000, steps)) * shares * 0.002
    moves -= moves.mean(axis=1, keepdims=True)
    here = score_of(sells, days, impact, 2.0, lam)
    there = score_of(sells + moves, days, impact, 2.0, lam)
    expect(there.min() >= here * (1 - 1e-9),
           "Another plan has a smaller total. In steps the speed kappa solves "
           "2 cosh(kappa tau) = 2 + lam volatility^2 tau^2 / impact")`,
  solution: String.raw`import numpy as np

def schedule(shares, days, steps, impact, volatility, lam):
    tau = days / steps
    k = np.arange(steps + 1)
    bend = lam * volatility**2 * tau**2 / impact
    if bend < 1e-12:
        left = shares * (1 - k / steps)
    else:
        angle = np.arccosh(1 + bend / 2)            # kappa * tau
        left = shares * np.sinh(angle * (steps - k)) / np.sinh(angle * steps)
    return -np.diff(left)

print(schedule(100_000, 5, 5, 3e-6, 2.0, 1e-6).round())`,
};

export const cells = { bill, check, sensitivity, root, fit, yours };
