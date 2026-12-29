import type { Cell } from "@/lib/python/types";

const sure: Cell = {
  id: "18.1/sure",
  title: "What is the concert worth, and to whom?",
  prints: ["organiser", "Sure price"],
  code: String.raw`import numpy as np

def sure_value(u, back, wealth):
    """The sure wealth with the same average utility. back undoes u."""
    return back(u(wealth).mean())

dry = np.array([0.0, 1.0])                       # rain and dry, equally likely
concert = np.where(dry == 1, 110_000.0, 10_000.0)

print("Sure price of the concert, logarithm of wealth as utility")
for who, savings in [("organiser", 40_000), ("family", 200_000),
                     ("insurer", 10_000_000)]:
    wealth = savings + concert
    c = sure_value(np.log, np.exp, wealth) - savings
    quick = concert.mean() - wealth.var() / wealth.mean() / 2
    print(f"{who:10} savings {savings:>10,}: {c:9,.0f}   "
          f"half the variance: {quick:7,.0f}")

# Ten organisers with 40,000 each share one concert
share = sure_value(np.log, np.exp, 40_000 + concert / 10) - 40_000
print(f"\nSure price if ten share it: {10 * share:,.0f} together")`,
};

const check: Cell = {
  id: "18.1/check",
  title: "Where half the variance is exact, and where it is not",
  prints: ["exponential, normal", "power, lognormal", "power, crash"],
  code: String.raw`rng = np.random.default_rng(seed=181)
n = 1_000_000
z = rng.standard_normal(n)
z = np.concatenate([z, -z])                      # paired draws, less noise

def spread(u, slope):
    """Standard error of the sure value (delta method, pairs of draws)."""
    pairs = (u[:n] + u[n:]) / 2
    return pairs.std() / np.sqrt(n) / slope

print("Wealth has the average 100. Sure value by simulation and by formula")
# 1. Exponential utility -exp(-a w), normal wealth: exact
a, sd = 0.03, 25.0
w = 100 + sd * z
u = -np.exp(-a * w)
c = -np.log(-u.mean()) / a
print(f"exponential, normal   {c:7.2f} ± "
      f"{1.96 * spread(u, a * np.exp(-a * c)):.2f}   "
      f"half the variance {100 - a * sd**2 / 2:7.2f}")

# 2. Power utility, lognormal wealth: average times exp(-gamma s^2 / 2)
gamma, s = 3.0, 0.25
w = 100 * np.exp(s * z - s**2 / 2)
u = w ** (1 - gamma) / (1 - gamma)
c = ((1 - gamma) * u.mean()) ** (1 / (1 - gamma))
print(f"power, lognormal      {c:7.2f} ± {1.96 * spread(u, c**-gamma):.2f}   "
      f"exact formula     {100 * np.exp(-gamma * s**2 / 2):7.2f}")

# 3. Power utility, same standard deviation, but a crash with chance 10%
w = np.array([25.0] + [100 + 25 / 3] * 9)
c = np.mean(w ** (1 - gamma)) ** (1 / (1 - gamma))
print(f"power, crash          {c:7.2f}          "
      f"half the variance {100 - gamma * w.var() / 200:7.2f}")`,
};

const sensitivity: Cell = {
  id: "18.1/sensitivity",
  title: "How much to hold, and how sure are we?",
  prints: ["Best share", "gamma"],
  code: String.raw`import matplotlib.pyplot as plt

def best_share(mu, sigma, gamma):
    return mu / (gamma * sigma**2)

base = dict(mu=0.06, sigma=0.15, gamma=3.0)
print(f"Best share with 6%, 15% and gamma 3: {best_share(**base):.0%}")
for name, low, high in [("mu", 0.03, 0.09), ("sigma", 0.135, 0.165),
                        ("gamma", 2.0, 4.0)]:
    a, b = (best_share(**{**base, name: v}) for v in (low, high))
    print(f"  {name:6} from {low:g} to {high:g}: {a:5.0%} to {b:5.0%}")

x = np.linspace(0, 2.5, 200)
fig, (left, right) = plt.subplots(1, 2, figsize=(9, 3.4))
for gamma, style in [(2, "--"), (3, "-"), (5, ":")]:
    left.plot(100 * x, 100 * (x * 0.06 - gamma / 2 * (x * 0.15) ** 2), style,
              color="C2", label=f"gamma {gamma}")
left.set_ylim(-6, 6)
left.set_xlabel("Share in the fund, %")
left.set_ylabel("As good as a sure result, %")
left.legend()

# You choose the share for an average of 6%. What if the truth is another?
truth = np.linspace(0, 0.12, 100)
mine = best_share(**base)
lost = 0.5 * 3 * 0.15**2 * (best_share(truth, 0.15, 3) - mine) ** 2
right.plot(100 * truth, 100 * lost, color="C1")
right.set_xlabel("True average return, %")
right.set_ylabel("Lost against the best share, % a year")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "18.1/fit",
  title: "Read the risk aversion from answers",
  prints: ["person A, small bets", "person B, small bets", "person B, large bets"],
  code: String.raw`def sure_power(w1, w2, gamma):
    """Sure value of a coin flip between w1 and w2, wealth 1 = today."""
    if abs(gamma - 1) < 1e-9:
        return np.sqrt(w1 * w2)
    return (0.5 * (w1**(1-gamma) + w2**(1-gamma))) ** (1 / (1-gamma))

def answers(person, size, count, rng):
    """SYNTHETIC answers to: lose L or gain G on a coin flip, yes or no?"""
    loss = size * rng.uniform(0.5, 1.0, count)
    gain = loss * rng.uniform(1.0, 3.5, count)
    if person == "A":                            # power utility, gamma = 3
        like = sure_power(1 - loss, 1 + gain, 3.0) - 1
    else:                                        # a loss counts twice, always
        like = 0.5 * gain - 0.5 * 2 * loss
    mood = 0.15 * loss * rng.logistic(size=count)
    return loss, gain, like + mood > 0

grid = np.concatenate([np.arange(0, 10, 0.1), np.arange(10, 400, 2.0)])

def read_gamma(loss, gain, yes):
    """Gamma with the largest likelihood, and its 95% likelihood range."""
    score = []
    for g in grid:
        like = (sure_power(1 - loss, 1 + gain, g) - 1) / (0.15 * loss)
        score.append(-np.logaddexp(0, np.where(yes, -like, like)).sum())
    score = np.array(score)
    inside = grid[score > score.max() - 1.92]
    return grid[score.argmax()], inside[0], inside[-1]

rng = np.random.default_rng(seed=18)
print("SYNTHETIC answers, 300 for each line")
for person in "AB":
    for name, size in [("small", 0.01), ("large", 0.30)]:
        g, low, high = read_gamma(*answers(person, size, 300, rng))
        print(f"person {person}, {name} bets (up to {size:.0%} of wealth): "
              f"gamma {g:5.1f}, range {low:.1f} to {high:.1f}")`,
};

const equivalent: Cell = {
  id: "18.1/certainty-equivalent",
  title: "Your turn: certainty_equivalent",
  code: String.raw`import numpy as np

def certainty_equivalent(wealth, chances, gamma):
    """Sure wealth that is as good as a gamble, for power utility.

    wealth:  array of possible wealth, all positive
    chances: their probabilities, which add up to 1
    gamma:   relative risk aversion, 0 or more. For gamma = 1 use the logarithm.
    """
    raise NotImplementedError


w = np.array([50_000.0, 150_000.0])
p = np.array([0.5, 0.5])
for g in (0, 1, 3):
    print(g, round(certainty_equivalent(w, p, g)))`,
  check: String.raw`import numpy as np
_w, _p = np.array([40.0, 90.0, 160.0]), np.array([0.2, 0.5, 0.3])
def _c(w, p, g):
    return float(np.exp(p @ np.log(w))) if g == 1 else float((p @ w**(1.0-g)) ** (1/(1.0-g)))
_g = certainty_equivalent(_w, _p, 3)
expect(_g is not None, "certainty_equivalent gives nothing back. Does it end with a return line?")
expect(np.ndim(_g) == 0, "Give back one number.")
expect(not close(_g, float(_p @ _w), 1e-6), "That is the average wealth. It is right only for gamma = 0.")
expect(not close(_g, float(_p @ (_w**-2.0 / -2)), 1e-9), "That is the average utility. Undo the utility to get back to money.")
expect(not close(_g, float(np.mean(_w**-2.0) ** -0.5), 1e-6), "The outcomes are not equally likely. Weight them with 'chances'.")
expect(not close(_g, float(_p @ _w - 1.5 * (_p @ (_w - _p @ _w)**2) / (_p @ _w)), 1e-6), "That is the rule with half the variance. Here we want the exact value.")
expect(not close(_g, _c(_w, _p, 2), 1e-6), "Check the power: it is 1 - gamma. Yours is 2 - gamma.")
expect(not close(_g, _c(_w, _p, 4), 1e-6), "Check the power: it is 1 - gamma. Yours is -gamma.")
expect(close(_g, _c(_w, _p, 3), 1e-6), f"For gamma = 3 the answer is {_c(_w, _p, 3):.3f}. Yours is {float(_g):.3f}.")
expect(close(certainty_equivalent(_w, _p, 0), float(_p @ _w), 1e-6), "For gamma = 0 a person counts money only. The answer is the average wealth.")
try:
    _one = float(certainty_equivalent(_w, _p, 1))
except ZeroDivisionError:
    _one = float("nan")
expect(close(_one, _c(_w, _p, 1), 1e-6), f"gamma = 1 needs its own case, with np.log and np.exp. The answer there is {_c(_w, _p, 1):.3f}.")`,
  solution: String.raw`import numpy as np

def certainty_equivalent(wealth, chances, gamma):
    """Sure wealth that is as good as a gamble, for power utility.

    wealth:  array of possible wealth, all positive
    chances: their probabilities, which add up to 1
    gamma:   relative risk aversion, 0 or more. For gamma = 1 use the logarithm.
    """
    if gamma == 1:
        return np.exp(np.sum(chances * np.log(wealth)))
    average = np.sum(chances * wealth ** (1.0 - gamma))
    return average ** (1 / (1 - gamma))


w = np.array([50_000.0, 150_000.0])
p = np.array([0.5, 0.5])
for g in (0, 1, 3):
    print(g, round(certainty_equivalent(w, p, g)))`,
};

export const cells = { sure, check, sensitivity, fit, equivalent };
