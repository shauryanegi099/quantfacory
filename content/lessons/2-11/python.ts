import type { Cell } from "@/lib/python/types";

const loss: Cell = {
  id: "2.11/loss",
  title: "Ten days from one day",
  prints: ["Fat-tailed days: 0.148%", "Normal days:     0.078%"],
  code: String.raw`import numpy as np

s = 0.01       # spread of one day's log return: 1%
tail = 1.0     # weight of the tails. Close to 0 is a normal, 1 is fat
days = 10      # how many days we add up

def phi_day(u, s=s, tail=tail):
    """Characteristic function of one day's return."""
    return (1 + tail * s**2 * u**2 / 2) ** (-1 / tail)

def chance_below(x, phi, spread):
    """P(total < x), read from the characteristic function phi."""
    du = 0.02 / spread                      # a small step in frequency
    u = du * (np.arange(20_000) + 0.5)      # midpoints, so u is never 0
    waves = np.imag(np.exp(-1j * u * x) * phi(u)) / u
    return 0.5 - waves.sum() * du / np.pi

# Ten independent days: multiply the function by itself ten times
def phi_total(u):
    return phi_day(u) ** days

# The same ten days if every day were normal, with the same spread
def phi_normal(u):
    return np.exp(-(s**2) * u**2 / 2) ** days

spread = s * np.sqrt(days)
p_fat = chance_below(-0.10, phi_total, spread)
p_normal = chance_below(-0.10, phi_normal, spread)

print("Chance of losing more than 10% in ten days")
print(f"Fat-tailed days: {p_fat:.3%}, once in {1 / p_fat:,.0f} periods")
print(f"Normal days:     {p_normal:.3%}, once in {1 / p_normal:,.0f} periods")`,
};

const check: Cell = {
  id: "2.11/check",
  title: "Three checks",
  prints: ["Check 1. Exact 0.1747%", "Check 2. Exact 0.0783%", "standard errors"],
  code: String.raw`from scipy.stats import norm

# Check 1: a single day has a simple exact answer when tail = 1
exact = 0.5 * np.exp(-np.sqrt(2) * 0.04 / s)
ours = chance_below(-0.04, phi_day, s)
print(f"Check 1. Exact {exact:.4%}, error {ours - exact:+.1e}")

# Check 2: ten normal days add up to a normal, which SciPy knows
exact = norm.cdf(-0.10, scale=spread)
print(f"Check 2. Exact {exact:.4%}, error {p_normal - exact:+.1e}")

# Check 3: no waves at all. Simulate a million ten-day periods.
# busy is how lively each day was: 1 on average, with variance 'tail'
rng = np.random.default_rng(seed=8)
total = np.zeros(1_000_000)
for day in range(days):
    busy = tail * rng.standard_gamma(1 / tail, total.size)
    total += s * np.sqrt(busy) * rng.standard_normal(total.size)
share = np.mean(total < -0.10)
error = np.sqrt(share * (1 - share) / total.size)
print(f"Check 3. Simulated {share:.4%} against {p_fat:.4%}")
print(f"         That is {(share - p_fat) / error:+.1f} standard errors apart")`,
};

const sensitivity: Cell = {
  id: "2.11/sensitivity",
  title: "How large a loss should the buffer cover?",
  prints: ["daily spread", "tail weight", "starting inputs: 10.47%"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def buffer(s=0.01, tail=1.0, days=10, one_in=1000):
    """The loss, in %, that is passed once in 'one_in' periods."""
    spread = s * np.sqrt(days)
    x = spread * np.linspace(-9, -1.5, 26)
    phi = lambda u: phi_day(u, s, tail) ** days
    chances = [chance_below(v, phi, spread) for v in x]
    # chances grow with x, so we can read the table backwards
    return -100 * np.interp(np.log(1 / one_in), np.log(chances), x)

ranges = {
    "daily spread": ("s", np.linspace(0.005, 0.02, 7)),
    "tail weight": ("tail", np.linspace(0.05, 3, 7)),
    "days": ("days", np.array([1, 2, 5, 10, 15, 20])),
    "once in ... periods": ("one_in", np.array([100, 300, 1000, 3000])),
}
rows = []
fig, axes = plt.subplots(1, 4, figsize=(10, 3.1), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    losses = [buffer(**{key: v}) for v in values]
    ax.plot(values, losses, marker="o", markersize=4)
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], losses[0], losses[-1]])
axes[0].set_ylabel("Buffer, % of value")
plt.tight_layout()
plt.show()

print(f"Buffer with the starting inputs: {buffer():.2f}%")
columns = ["input", "low", "high", "buffer at low", "buffer at high"]
pd.DataFrame(rows, columns=columns).round(3)`,
};

const fit: Cell = {
  id: "2.11/fit",
  title: "Read the tail weight from a history",
  prints: ["SYNTHETIC", "Tail weight", "Average of sin"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC returns, not a real market: ten years of days. The truth is a
# spread of 1%, a tail weight of 1, and a lean to the left that our model
# does not know about: busy days fall a little more often than they rise.
maker = np.random.default_rng(seed=20)
n = 2520
busy = maker.standard_gamma(1.0, n)
lean = 0.002
part = np.sqrt(0.01**2 - lean**2)
returns = lean * (1 - busy) + part * np.sqrt(busy) * maker.standard_normal(n)
returns -= returns.mean()              # we study the shape, not the average
print("SYNTHETIC returns: true spread 1%, true tail weight 1")

s_hat = returns.std(ddof=1)
u = 1 / s_hat                          # one useful frequency

# The average arrow across, and how uncertain it is
wave = np.cos(u * returns)
height, height_error = wave.mean(), wave.std(ddof=1) / np.sqrt(n)

# Which tail weight gives that height? Tabulate the model and look it up.
grid = np.linspace(0.01, 5, 2000)
model = phi_day(1 / s_hat, s_hat, grid)
found = np.interp(height, model, grid)
low = np.interp(height - 1.96 * height_error, model, grid)
high = np.interp(height + 1.96 * height_error, model, grid)
print(f"Daily spread   {s_hat:.3%}")
print(f"Tail weight    {found:.2f}, 95% range {low:.2f} to {high:.2f}")
print(f"A normal would give height {np.exp(-0.5):.3f}. We see {height:.3f}")

# What the model fails to explain: it is symmetric, so this should be 0
sine = np.sin(u * returns)
sine_error = sine.std(ddof=1) / np.sqrt(n)
print(f"Average of sin {sine.mean():+.3f} ± {1.96 * sine_error:.3f}")

us = np.linspace(0, 4, 60) / s_hat
fig, ax = plt.subplots()
across = [np.cos(v * returns).mean() for v in us]
up = [np.sin(v * returns).mean() for v in us]
ax.plot(us * s_hat, across, "C1", label="cos, data")
ax.plot(us * s_hat, phi_day(us, s_hat, found), "C2--", label="cos, model")
ax.plot(us * s_hat, np.exp(-(us * s_hat)**2 / 2), "C0:", label="cos, normal")
ax.plot(us * s_hat, up, "C1", alpha=0.5, label="sin, data (model says 0)")
ax.set_xlabel("Frequency times daily spread")
ax.set_ylabel("Average arrow")
ax.legend()
plt.show()`,
};

const total: Cell = {
  id: "2.11/total",
  title: "Your turn: total_delay",
  code: String.raw`import numpy as np

def total_delay(p, n):
    """p[k] is the chance that one leg is k minutes late.
    Return the chances of the total delay of n independent legs."""
    raise NotImplementedError


leg = [0.6, 0.3, 0.1]             # 0, 1 or 2 minutes late
total = total_delay(leg, 5)
print("Chance of no delay at all:", round(total[0], 4))
print("Chance of 4 or more:      ", round(sum(total[4:]), 4))`,
  check: String.raw`import numpy as np
out = total_delay([0.6, 0.3, 0.1], 2)
expect(out is not None, "total_delay gives nothing back. Does it end with a return line?")
out = np.asarray(out)
expect(not np.iscomplexobj(out), "Your answer is still complex. The imaginary parts are only rounding dust: take .real at the end.")
expect(out.ndim == 1, f"Return one row of chances. Yours has {out.ndim} dimensions.")
expect(out.size != 3, "Only three entries. Two legs can be up to 4 minutes late, so you need room for 0, 1, 2, 3 and 4. Without room, the late cases wrap round to the front.")
expect(out.size >= 5, f"There is room for only {out.size} totals. Two legs can be 0, 1, 2, 3 or 4 minutes late together, and that makes five.")
expect(close(out.sum(), 1, 1e-9), f"The chances should add up to 1. Yours add up to {out.sum():.4f}.")
expect(np.allclose(out[5:], 0, atol=1e-9), "A total of more than 4 minutes is impossible for two legs.")
expect(np.allclose(out[:5], [0.36, 0.36, 0.21, 0.06, 0.01], atol=1e-9), f"For two legs the chances are 0.36, 0.36, 0.21, 0.06, 0.01. Yours are {np.round(out[:5], 3).tolist()}.")
one = np.asarray(total_delay([0.6, 0.3, 0.1], 1))
expect(np.allclose(one[:3], [0.6, 0.3, 0.1], atol=1e-9), "With one leg, you should get p back.")
dice = np.asarray(total_delay([0, 1/6, 1/6, 1/6, 1/6, 1/6, 1/6], 10))
expect(close(dice[35], 0.07269, 1e-4), f"Ten dice give a total of 35 with chance 0.0727. Yours says {dice[35]:.4f}.")`,
  solution: String.raw`import numpy as np

def total_delay(p, n):
    """p[k] is the chance that one leg is k minutes late.
    Return the chances of the total delay of n independent legs."""
    size = n * (len(p) - 1) + 1           # totals run from 0 to n * longest
    phi = np.fft.fft(p, size)             # the function of one leg
    return np.fft.ifft(phi**n).real       # multiply, then turn back


leg = [0.6, 0.3, 0.1]             # 0, 1 or 2 minutes late
total = total_delay(leg, 5)
print("Chance of no delay at all:", round(total[0], 4))
print("Chance of 4 or more:      ", round(sum(total[4:]), 4))`,
};

export const cells = { loss, check, sensitivity, fit, total };
