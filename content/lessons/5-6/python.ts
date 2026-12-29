import type { Cell } from "@/lib/python/types";

const cover: Cell = {
  id: "5.6/cover",
  title: "A cover against a crash, simulated twice",
  prints: ["Plain: 33.3 plus or minus 9.3", "Shifted by -3: 30.1 plus or minus 0.4", "ended below 85"],
  code: String.raw`import numpy as np

S0, K, T, r, sigma = 100.0, 85.0, 1 / 12, 0.05, 0.20
units = 10_000                                # a portfolio of 1 million

def end_price(z):
    """The price in one month, under Q, from a bell-curve number z."""
    return S0 * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)

def cover(z):
    """What the cover pays, discounted: the fall below 85."""
    return units * np.exp(-r * T) * np.maximum(K - end_price(z), 0)

def simulate(n, shift, seed):
    """Draw from a bell around 'shift' and weight the draws back to 0."""
    rng = np.random.default_rng(seed)
    z = shift + rng.standard_normal(n)
    weight = np.exp(-shift * z + shift**2 / 2)
    value = weight * cover(z)
    return z, weight, value

for name, shift in (("Plain", 0.0), ("Shifted by -3", -3.0)):
    z, weight, value = simulate(10_000, shift, seed=1)
    se = value.std() / np.sqrt(len(value))
    hits = np.sum(end_price(z) < K)
    print(f"{name}: {value.mean():.1f} plus or minus {se:.1f}, "
          f"{hits:,} of 10,000 ended below 85")`,
};

const check: Cell = {
  id: "5.6/check",
  title: "Are the weights honest?",
  prints: ["Exact price: 30.07", "All passed: True"],
  code: String.raw`def price_by_averaging(payoff, S, T, sigma, r=0.05):
    """Average the payoff over all prices at expiry, under Q, and discount."""
    z = np.linspace(-8, 8, 4001)
    density = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
    S_T = S * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)
    return np.exp(-r * T) * np.trapezoid(payoff(S_T) * density, z)

exact = units * price_by_averaging(lambda s: np.maximum(K - s, 0), S0, T, sigma)
print(f"Exact price: {exact:.2f}")

z, weight, value = simulate(200_000, -3.0, seed=2)

def report(name, sample, truth):
    """Compare an average with what it must be, in standard errors."""
    gap = (sample.mean() - truth) / (sample.std() / np.sqrt(len(sample)))
    print(f"{name:<26}{sample.mean():8.3f}, must be {truth:7.3f} ({gap:+.1f} se)")
    return abs(gap) < 3.5

passed = [
    report("Average weight", weight, 1.0),
    report("Price of the cover", value, exact),
    # The share itself must still be worth 100 today
    report("Price of the share", weight * np.exp(-r * T) * end_price(z), S0),
]

# Many short runs: is the answer right on average, and how far off is each?
runs = {s: np.array([simulate(10_000, s, seed=k)[2].mean()
                     for k in range(300)]) for s in (0.0, -3.0)}
for s, x in runs.items():
    print(f"300 runs, shift {s:+.0f}: average {x.mean():.2f}, "
          f"spread {x.std():.2f}")
print("All passed:", all(passed) and runs[-3.0].std() < runs[0.0].std() / 20)`,
};

const sensitivity: Cell = {
  id: "5.6/sensitivity",
  title: "How far to shift, and what moves the price?",
  prints: ["29.4%", "1.2%", "volatility 25%:   236"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

grid = np.linspace(-14, 10, 24_001)
bell = np.exp(-grid**2 / 2) / np.sqrt(2 * np.pi)

def relative_error(shift, n=10_000):
    """Exact standard error of the weighted average, as a share of the price."""
    squares = np.trapezoid(cover(grid)**2 * bell
                           * np.exp(-shift * grid + shift**2 / 2), grid)
    return np.sqrt((squares / exact**2 - 1) / n)

shifts = np.arange(-7, 1.01, 0.25)
errors = np.array([relative_error(s) for s in shifts])
fig, axes = plt.subplots(1, 2, figsize=(9, 3.4))
axes[0].plot(shifts, 100 * errors, color="C0")
axes[0].set_ylim(0, 60)
axes[0].set_xlabel("Shift of the bell")
axes[0].set_ylabel("Error with 10,000 futures, percent")
print(pd.DataFrame({"shift": [1, 0, -1, -2, -3, -4, -6]}).assign(
    error=lambda d: [f"{relative_error(s):.1%}" for s in d["shift"]])
    .to_string(index=False))

# One set of simulated prices, four models: only the weights change
z, _, _ = simulate(200_000, -3.0, seed=3)
move = (r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z     # log return
drawn = np.exp(-(z + 3)**2 / 2) / (sigma * np.sqrt(T))     # its density
vols, prices = [0.15, 0.20, 0.25, 0.30], []
for vol in vols:
    u = (move - (r - vol**2 / 2) * T) / (vol * np.sqrt(T))
    wanted = np.exp(-u**2 / 2) / (vol * np.sqrt(T))
    prices.append(np.mean(wanted / drawn * cover(z)))
    truth = units * price_by_averaging(lambda s: np.maximum(K - s, 0),
                                       S0, T, vol)
    print(f"volatility {vol:.0%}: {prices[-1]:7.1f} from the same futures, "
          f"{truth:7.1f} exact")
axes[1].bar([f"{v:.0%}" for v in vols], prices, color="C0")
axes[1].set_xlabel("Volatility")
axes[1].set_ylabel("Price of the cover")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "5.6/fit",
  title: "Risk-neutral weights for a history of returns",
  prints: ["SYNTHETIC", "worst month (-10.7%) counts 1.79", "Cover below 85: plain average     0.0"],
  code: String.raw`# SYNTHETIC monthly returns, not a real market: 20 years with heavy tails.
rng = np.random.default_rng(seed=17)
ret = 0.009 + 0.040 * rng.standard_t(5, 240) * np.sqrt(3 / 5)
riskless = np.exp(r * T) - 1
print(f"SYNTHETIC history: {len(ret)} months, average {ret.mean():.2%}, "
      f"riskless {riskless:.2%}")

def tilted(strength):
    """Weights exp(-strength * return), scaled so that they average 1."""
    w = np.exp(-strength * ret)
    return w / w.mean()

# The larger the strength, the lower the weighted average return.
# Find the strength at which it equals the riskless return.
trial = np.linspace(0, 15, 3001)
means = np.array([np.mean(tilted(s) * ret) for s in trial])
strength = np.interp(-riskless, -means, trial)
w = tilted(strength)
print(f"Strength {strength:.2f}: weighted average {np.mean(w * ret):.2%}, "
      f"average weight {w.mean():.3f}")
low, high = ret.argmin(), ret.argmax()
print(f"The worst month ({ret[low]:+.1%}) counts {w[low]:.2f}, "
      f"the best ({ret[high]:+.1%}) {w[high]:.2f}")

prices = S0 * (1 + ret)
def average(strike, weights):
    pay = np.maximum(strike - prices, 0)
    return units * np.exp(-r * T) * np.mean(weights * pay)

for strike in (95, 85):
    bell_price = units * price_by_averaging(
        lambda s: np.maximum(strike - s, 0), S0, T, ret.std() * np.sqrt(12))
    print(f"Cover below {strike}: plain average {average(strike, 1):7.1f}, "
          f"weighted {average(strike, w):7.1f}, bell curve {bell_price:6.1f}")

# We know the recipe, so we can ask it for two million months
long_run = 0.009 + 0.040 * rng.standard_t(5, 2_000_000) * np.sqrt(3 / 5)
years = 1 / np.mean(long_run < -0.15) / 12
print(f"By the recipe, a month below 85 comes about once in {years:.0f} years")

fig, ax = plt.subplots()
ax.scatter(100 * ret, w, s=14, color="C1", label="Months, with their weights")
ax.axhline(1, color="C2", linewidth=1, linestyle="--", label="Equal weights")
ax.set_xlabel("Return of the month, percent")
ax.set_ylabel("Weight under Q")
ax.legend()
plt.show()`,
};

const newAverage: Cell = {
  id: "5.6/new-average",
  title: "Your turn: new_average",
  code: String.raw`import numpy as np

def new_average(x, p, q):
    """Outcome i has the value x[i], probability p[i] under P and q[i] under Q.
    Give back E_Q[X], computed as an average under P with weights q/p.
    Raise a ValueError if no weights can do it."""
    raise NotImplementedError


print(new_average([20, 0], [0.6, 0.4], [1/3, 2/3]))`,
  check: String.raw`out = new_average([20, 0], [0.6, 0.4], [1/3, 2/3])
expect(out is not None, "new_average gives nothing back. Does it end with a return line?")
expect(not close(out, 12, 1e-9), "12 is the average under P. The weights are missing.")
expect(not close(out, 100/9, 1e-9) and not close(out, 50/9, 1e-9), "You left out p, or averaged the weighted values with equal shares. Under P each outcome still counts with its probability p.")
expect(not close(out, 21.6, 1e-9), "Your weights are upside down. The weight is the new probability divided by the old one, q / p.")
expect(close(out, 20/3, 1e-9), f"The call of the lesson averages 6.67 under Q. Yours is {float(out):.4g}.")
expect(close(new_average([1, 2, 3, 4, 5, 6], [1/6]*6, [0.1]*5 + [0.5]), 4.5, 1e-9), "The loaded die has an average of 4.5.")

def attempt(x, p, q):
    try:
        return new_average(x, p, q)
    except ValueError:
        return "refused"
    except ZeroDivisionError:
        return "divided by 0"

def refused(result):
    return isinstance(result, str) and result == "refused"

expect(refused(attempt([1, 2, 3], [0.5, 0.5, 0.0], [0.4, 0.4, 0.2])), "Outcome 3 is impossible under P but not under Q. No weight can turn 0 into 0.2, so raise a ValueError.")
out = attempt([1, 2, 300], [0.5, 0.5, 0.0], [0.25, 0.75, 0.0])
expect(not refused(out), "Outcome 3 is impossible under both P and Q. That is no reason to refuse. Leave it out.")
expect(not isinstance(out, str) and np.isfinite(out), "An outcome that is impossible under both must not disturb the result. Leave it out before you divide.")
expect(close(out, 1.75, 1e-9), "Outcome 3 is impossible under both P and Q, so it does not count: 0.25 * 1 + 0.75 * 2 = 1.75.")
expect(close(attempt([1, 2, 3], [0.2, 0.3, 0.5], [0.0, 0.5, 0.5]), 2.5, 1e-9), "Q may give 0 to an outcome that P allows. Its weight is 0, and nothing is wrong with that.")`,
  solution: String.raw`import numpy as np

def new_average(x, p, q):
    """Outcome i has the value x[i], probability p[i] under P and q[i] under Q.
    Give back E_Q[X], computed as an average under P with weights q/p.
    Raise a ValueError if no weights can do it."""
    x, p, q = (np.asarray(v, float) for v in (x, p, q))
    if np.any((p == 0) & (q > 0)):
        raise ValueError("Q allows an outcome that is impossible under P")
    possible = p > 0
    weight = q[possible] / p[possible]
    return float(np.sum(p[possible] * weight * x[possible]))


print(new_average([20, 0], [0.6, 0.4], [1/3, 2/3]))`,
};

export const cells = { cover, check, sensitivity, fit, newAverage };
