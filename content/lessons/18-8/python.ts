import type { Cell } from "@/lib/python/types";

const rule: Cell = {
  id: "18.8/rule",
  title: "The best share, and what other shares are worth",
  prints: ["Best share for risk aversion 2.5: 50.0%", "as good as sure 4.25% a year"],
  code: String.raw`import numpy as np

r, mu, sd = 0.03, 0.05, 0.20    # cash, average above cash, volatility, a year

def best_share(gamma):
    return mu / (gamma * sd**2)

def sure_rate(x, gamma):
    """A constant share x is as good as this sure rate, for any horizon."""
    return r + x * mu - gamma * x**2 * sd**2 / 2

gamma = 2.5
print(f"Best share for risk aversion {gamma}: {best_share(gamma):.1%}")
for x in (0, 0.25, 0.5, 0.75, 1.0, 1.5):
    print(f"  always {x:4.0%} in the fund: "
          f"as good as sure {sure_rate(x, gamma):5.2%} a year")

print("Risk aversion   best share   sure rate")
for g in (1, 2, 2.5, 5, 10):
    x = best_share(g)
    print(f"{g:13}   {x:10.1%}   {sure_rate(x, g):9.2%}")`,
};

const backward: Cell = {
  id: "18.8/backward",
  title: "Backwards from the last day, without the guess",
  prints: ["years left"],
  code: String.raw`z, weight = np.polynomial.hermite_e.hermegauss(15)
weight = weight / weight.sum()              # averages over a normal number
dt = 0.25                                   # trade four times a year
cash = np.exp(r * dt)
fund = np.exp((r + mu - sd**2 / 2) * dt + sd * np.sqrt(dt) * z)

wealth = np.geomspace(10, 1000, 81)         # grid of wealth
share = np.linspace(0, 1, 201)              # all shares that we try
factor = (1 - share)[:, None] * cash + share[:, None] * fund  # 201 by 15
worth = wealth.copy()                       # sure sum as good as the future
tomorrow = wealth[:, None, None] * factor   # 81 by 201 by 15

print("years left   best share with wealth of 50, 100, 200")
for step in range(1, 41):                   # ten years, last quarter first
    ratio = np.interp(np.log(tomorrow), np.log(wealth), worth / wealth)
    good = (tomorrow * ratio) ** (1 - gamma) @ weight    # E[W^(1-gamma)]
    sure = good ** (1 / (1 - gamma))        # as a sure sum, 81 by 201
    pick = sure.argmax(axis=1)
    worth = sure.max(axis=1)
    if step in (1, 4, 20, 40):
        x = [share[pick[np.abs(wealth - w).argmin()]] for w in (50, 100, 200)]
        print(f"{step * dt:10.2f}   " + "   ".join(f"{v:.1%}" for v in x))
rate = np.log(worth[40] / wealth[40]) / (40 * dt)
print(f"Sure rate {rate:.4%}, formula {sure_rate(0.5, gamma):.4%}")`,
};

const rules: Cell = {
  id: "18.8/rules",
  title: "Five rules on the same twenty years",
  prints: ["always one half", "half, cash after a loss of 20%"],
  code: String.raw`rng = np.random.default_rng(seed=188)
runs, months, years = 40_000, 240, 20
shock = rng.normal(size=(months, runs)) / np.sqrt(12)       # same for all

def play(rule):
    """Final wealth. The share is set once a month and kept in between."""
    log_w = np.zeros(runs)
    low = np.zeros(runs)                    # lowest log wealth so far
    for m in range(months):
        x = rule(m / 12, log_w, low)
        log_w = (log_w + (r + x * mu - x**2 * sd**2 / 2) / 12
                 + x * sd * shock[m])
        low = np.minimum(low, log_w)
    return np.exp(log_w)

lost = np.log(0.8)
plans = {
    "always one half": (lambda t, w, low: 0.5, sure_rate(0.5, gamma)),
    "always all": (lambda t, w, low: 1.0, sure_rate(1.0, gamma)),
    "from 100% down to 0%": (lambda t, w, low: 1 - t / years,
        np.mean([sure_rate(1 - m / months, gamma) for m in range(months)])),
    "half, cash after a loss of 20%":
        (lambda t, w, low: np.where(low < lost, 0, 0.5), None),
    "half, all in after a loss of 20%":
        (lambda t, w, low: np.where(low < lost, 1.0, 0.5), None)}

print("Rule                                as good as sure      exact")
for name, (rule, exact) in plans.items():
    u = play(rule) ** (1 - gamma)
    rate = np.log(u.mean()) / (1 - gamma) / years
    error = u.std() / u.mean() / np.sqrt(runs) / (gamma - 1) / years
    print(f"{name:34} {rate:6.2%} ± {1.96 * error:.2%}   "
          + (f"{exact:6.2%}" if exact else "     –"))`,
};

const sensitivity: Cell = {
  id: "18.8/sensitivity",
  title: "The share from an estimated average",
  prints: ["years of data"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=1880)
S2 = (mu / sd) ** 2                         # squared ratio
top = S2 / (2 * gamma)                      # gain over cash, all known

print("years of data   range of the share   gain over cash      formula")
for T in (10, 16, 25, 50, 200):
    guess = rng.normal(mu, sd / np.sqrt(T), size=100_000)
    x = guess / (gamma * sd**2)
    gain = sure_rate(x, gamma) - r
    low, high = np.quantile(x, [0.025, 0.975])
    print(f"{T:13}   {low:7.0%} to {high:5.0%}     {gain.mean():6.2%} "
          f"± {1.96 * gain.std() / 100_000**0.5:.2%}   "
          f"{(S2 - 1 / T) / (2 * gamma):6.2%}")

x = np.linspace(-1, 2, 300)
plt.plot(100 * x, 100 * (sure_rate(x, gamma) - r), "C2", lw=2.5,
         label="worth of a share")
for T, colour in ((25, "C1"), (200, "C0")):
    guess = rng.normal(mu, sd / np.sqrt(T), size=60)
    v = guess / (gamma * sd**2)
    plt.plot(100 * v, 100 * (sure_rate(v, gamma) - r), "o", color=colour,
             alpha=0.6, label=f"shares from {T} years")
plt.axhline(0, color="C3", lw=0.8)
plt.ylim(-8, 2)
plt.xlabel("Share in the fund, %")
plt.ylabel("As good as sure, % a year above cash")
plt.legend()
plt.show()`,
};

const fit: Cell = {
  id: "18.8/fit",
  title: "Synthetic record of twenty-five years",
  prints: ["SYNTHETIC record", "Best share"],
  code: String.raw`rng = np.random.default_rng(seed=42)
n = 300                                     # months, SYNTHETIC
wild = (np.arange(n) // 30) % 4 == 3        # every fourth stretch is wild
vol = np.where(wild, 0.30, 0.15) / np.sqrt(12)
excess = mu / 12 + vol * rng.normal(size=n)

m, s = 12 * excess.mean(), np.sqrt(12) * excess.std(ddof=1)
error = s / np.sqrt(n / 12)
print(f"SYNTHETIC record: average {m:.1%} ± {1.96 * error:.1%} above cash, "
      f"volatility {s:.1%}")

def share_of(x):
    return x.mean() / (gamma * x.var(ddof=1))

print(f"Best share {share_of(excess):.0%}")
print(f"  first half of the record  {share_of(excess[:150]):.0%}")
print(f"  second half               {share_of(excess[150:]):.0%}")
low, high = (m + np.array([-1.96, 1.96]) * error) / (gamma * s**2)
print(f"  for averages within the error bar  {low:.0%} to {high:.0%}")

# The average is known here because we made it: 5%. What volatility says
for name, part in (("calm", ~wild), ("wild", wild)):
    v = np.sqrt(12) * excess[part].std(ddof=1)
    print(f"In {name} months: volatility {v:.0%}, "
          f"best share with 5%: {mu / (gamma * v**2):.0%}")`,
};

const yours: Cell = {
  id: "18.8/yours",
  title: "Your turn: trade only once a year",
  code: String.raw`import numpy as np

def yearly_share(mu, sd, r, gamma):
    """Best share between 0 and 1 if you may trade once a year only.
    The fund multiplies money by exp(r + mu - sd**2 / 2 + sd * Z),
    cash by exp(r). Z is a standard normal number, gamma is not 1."""
    z = np.linspace(-8, 8, 4001)
    weight = np.exp(-z**2 / 2)
    weight = weight / weight.sum()
    # your code here
    raise NotImplementedError

print(yearly_share(0.05, 0.20, 0.03, 2.5))`,
  check: String.raw`def worth(x, mu, sd, r, gamma):
    z, w = np.polynomial.hermite_e.hermegauss(60)
    w = w / w.sum()
    m = (1 - x) * np.exp(r) + x * np.exp(r + mu - sd**2 / 2 + sd * z)
    return (w @ m ** (1 - gamma)) ** (1 / (1 - gamma))

out = yearly_share(0.05, 0.20, 0.03, 2.5)
expect(out is not None, "yearly_share gives nothing back. Does it end with a return line?")
for case in ((0.05, 0.20, 0.03, 2.5), (0.04, 0.25, 0.01, 4.0),
             (0.06, 0.30, 0.02, 0.8)):
    x = float(yearly_share(*case))
    expect(0 <= x <= 1, f"{case}: the share must lie between 0 and 1")
    here = worth(x, *case)
    for step in (-0.01, 0.01):
        expect(here >= worth(min(1, max(0, x + step)), *case) - 1e-9,
               f"{case}: a share close by is better. Average "
               "W**(1 - gamma) / (1 - gamma) over z, and mind the sign "
               "of 1 - gamma")
expect(close(yearly_share(0.10, 0.10, 0.02, 2.0), 1, 1e-3),
       "A very good fund: stop at 100%")
expect(close(yearly_share(-0.02, 0.20, 0.02, 2.0), 0, 1e-3),
       "A fund that earns less than cash gets nothing")`,
  solution: String.raw`import numpy as np

def yearly_share(mu, sd, r, gamma):
    z = np.linspace(-8, 8, 4001)
    weight = np.exp(-z**2 / 2)
    weight = weight / weight.sum()
    fund = np.exp(r + mu - sd**2 / 2 + sd * z)
    share = np.linspace(0, 1, 1001)
    wealth = (1 - share)[:, None] * np.exp(r) + share[:, None] * fund
    utility = wealth ** (1 - gamma) / (1 - gamma) @ weight
    return share[utility.argmax()]

print(yearly_share(0.05, 0.20, 0.03, 2.5))`,
};

export const cells = { rule, backward, rules, sensitivity, fit, yours };
