import type { Cell } from "@/lib/python/types";

const pool: Cell = {
  id: "17.4/pool",
  title: "A very large pool, and what its slices lose",
  prints: ["0.1          73.8%         20.6%        0.014%", "0.3          54.1%         21.7%        0.468%", "Loss of the whole pool, with 0.3: 5.00%"],
  code: String.raw`import numpy as np
from scipy import stats

p = 0.05                              # chance that one loan fails
c = stats.norm.ppf(p)                 # it fails if its number X is below c
m = np.linspace(-9, 9, 8001)          # outcomes of the common factor M
weight = stats.norm.pdf(m)
weight /= weight.sum()                # their probabilities

def pool_loss(rho):
    """Share of the loans that fails, for each outcome of M."""
    return stats.norm.cdf((c - np.sqrt(rho) * m) / np.sqrt(1 - rho))

def slice_loss(L, a, b, weight=weight):
    """Average loss of the slice from a to b, as a share of the slice."""
    return np.sum(np.clip(L - a, 0, b - a) * weight) / (b - a)

slices = {"low 0-5%": (0, 0.05), "middle 5-10%": (0.05, 0.10),
          "safe 20-100%": (0.20, 1.0)}

print("rho   " + "".join(f"{name:>14}" for name in slices))
for rho in (0.01, 0.1, 0.2, 0.3, 0.5):
    L = pool_loss(rho)
    x, y, s = [slice_loss(L, a, b) for a, b in slices.values()]
    print(f"{rho:<6}{x:12.1%}{y:14.1%}{s:14.3%}")
whole = np.sum(pool_loss(0.3) * weight)
print(f"Loss of the whole pool, with 0.3: {whole:.2%}")`,
};

const check: Cell = {
  id: "17.4/check",
  title: "Real pools have a number of loans",
  prints: ["All passed: True", "very large"],
  code: String.raw`ok = []
# 1. The average loss never depends on the correlation
means = [np.sum(pool_loss(x) * weight) for x in (0.05, 0.3, 0.8)]
ok.append(np.allclose(means, p, atol=1e-6))
print("Average loss for rho 0.05, 0.3, 0.8:", np.round(means, 5))

# 2. The formula for the loss of a very bad year against the grid
rho = 0.2
z = stats.norm.ppf(0.999)
bad = stats.norm.cdf((c + np.sqrt(rho) * z) / np.sqrt(1 - rho))
beyond = np.sum(weight[pool_loss(rho) > bad])
ok.append(abs(beyond - 0.001) < 1e-5)
print(f"One year in 1,000 loses more than {bad:.1%}: {beyond:.5f}")

# 3. Pools with 100 loans, loan by loan
rng = np.random.default_rng(seed=174)
n = 60_000
M = rng.standard_normal((n, 1))
X = np.sqrt(rho) * M + np.sqrt(1 - rho) * rng.standard_normal((n, 100))
L100 = np.mean(X < c, axis=1)
se = L100.std() / np.sqrt(n)
ok.append(abs(L100.mean() - p) < 3.5 * se)
print(f"100 loans: average loss {L100.mean():.2%} ± {1.96 * se:.2%}")

# 4. More and more loans in a pool, with the same M
print("\nloans     low slice    safe slice")
M = rng.standard_normal(400_000)
given = stats.norm.cdf((c - np.sqrt(rho) * M) / np.sqrt(1 - rho))
flat = 1 / len(M)
for size in (20, 100, 1000, 100_000):
    L = rng.binomial(size, given) / size
    low, safe = slice_loss(L, 0, 0.05, flat), slice_loss(L, 0.2, 1, flat)
    err = np.std(np.clip(L - 0.2, 0, 0.8) / 0.8) / np.sqrt(len(M))
    print(f"{size:<9,}{low:9.1%}{safe:12.3%} ± {1.96 * err:.3%}")
exact = slice_loss(pool_loss(rho), 0.2, 1)
ok.append(abs(safe - exact) < 3.5 * err)
print(f"very large{slice_loss(pool_loss(rho), 0, 0.05):8.1%}{exact:12.3%}")
print("All passed:", bool(np.all(ok)))`,
};

const sensitivity: Cell = {
  id: "17.4/sensitivity",
  title: "Three slices, all correlations, two links",
  prints: ["Safe slice, rho 0.1:"],
  code: String.raw`import matplotlib.pyplot as plt

nu = 4                                # degrees of freedom of the t link
c_t = stats.t.ppf(p, nu)
small = np.linspace(-6, 6, 241)       # M
W = stats.chi2.ppf((np.arange(400) + 0.5) / 400, nu) / nu   # shared shock
w_t = np.outer(np.full(400, 1 / 400), stats.norm.pdf(small))
w_t /= w_t.sum()

def pool_loss_t(rho):
    """Rows: the shared shock W. Columns: the common factor M."""
    top = c_t * np.sqrt(W)[:, None] - np.sqrt(rho) * small
    return stats.norm.cdf(top / np.sqrt(1 - rho))

rhos = np.linspace(0.005, 0.9, 40)
normal = {k: [slice_loss(pool_loss(x), *ab) for x in rhos]
          for k, ab in slices.items()}
student = {k: [slice_loss(pool_loss_t(x), *ab, w_t) for x in rhos]
           for k, ab in slices.items()}

fig, axes = plt.subplots(1, 3, figsize=(10.5, 3.3))
for ax, k in zip(axes, slices):
    ax.plot(rhos, 100 * np.array(normal[k]), label="normal link")
    ax.plot(rhos, 100 * np.array(student[k]), "--", label="t link, 4")
    ax.set_title(k)
    ax.set_xlabel("correlation")
    ax.set_ylim(bottom=0)
axes[0].set_ylabel("Average loss, % of the slice")
axes[0].legend()
plt.tight_layout()
plt.show()

for x in (0.1, 0.3):
    a = slice_loss(pool_loss(x), 0.2, 1)
    b = slice_loss(pool_loss_t(x), 0.2, 1, w_t)
    print(f"Safe slice, rho {x}: normal {a:.3%}, t {b:.3%}, {b / a:.0f} times")
best = rhos[np.argmax(normal["middle 5-10%"])]
print(f"The middle slice loses most near rho = {best:.2f}")`,
};

const again: Cell = {
  id: "17.4/again",
  title: "A pool made of slices",
  prints: ["same factor"],
  code: String.raw`# 100 pools of loans. From each one take the slice from 10% to 20%.
# Put these 100 slices into a new pool, and sell its part above 20%.
rng = np.random.default_rng(seed=1743)
n, rho = 40_000, 0.2
G = rng.standard_normal((n, 1))       # what all pools have in common
own = rng.standard_normal((n, 100))   # what only one pool has

print("link of the pools   one slice loses   new safe part is hit")
for g in (0.0, 0.25, 0.5, 0.75, 1.0):
    M = np.sqrt(g) * G + np.sqrt(1 - g) * own
    L = stats.norm.cdf((c - np.sqrt(rho) * M) / np.sqrt(1 - rho))
    one = np.clip(L - 0.10, 0, 0.10) / 0.10     # loss of each old slice
    new = one.mean(axis=1)                      # loss of the new pool
    hit = np.mean(new > 0.20)
    err = 1.96 * np.sqrt(hit * (1 - hit) / n)
    note = "  <- the same factor" if g == 1 else ""
    print(f"{g:<20.2f}{one.mean():12.1%}{hit:18.2%} ± {err:.2%}{note}")`,
};

const fit: Cell = {
  id: "17.4/fit",
  title: "Measuring a correlation from yearly default rates",
  prints: ["SYNTHETIC"],
  code: String.raw`# SYNTHETIC: 40 years of default rates of a very large pool.
# True values: p = 5%, correlation 0.20.
rng = np.random.default_rng(seed=1744)
M = rng.standard_normal(40)
rates = stats.norm.cdf((c - np.sqrt(0.2) * M) / np.sqrt(0.8))

def fit_pool(rates):
    """In this model ppf(rate) is normal. Mean and variance give p and rho."""
    y = stats.norm.ppf(rates)
    v = y.var()
    rho = v / (1 + v)
    n = len(y)                        # range for the variance, lesson 3.3
    ends = n * v / stats.chi2.ppf([0.975, 0.025], n - 1)
    return stats.norm.cdf(y.mean() * np.sqrt(1 - rho)), rho, ends / (1 + ends)

def report(name, rates):
    p_fit, rho, (low, high) = fit_pool(rates)
    L = stats.norm.cdf((stats.norm.ppf(p_fit) - np.sqrt(rho) * m)
                       / np.sqrt(1 - rho))
    print(f"{name:<24}{p_fit:6.1%}{rho:8.2f}   {low:.2f} to {high:.2f}"
          f"{slice_loss(L, 0.2, 1):12.4%}")

print("SYNTHETIC rates, largest five:", np.round(np.sort(rates)[-5:], 3))
print("\nyears used                p     rho    95% range    safe slice")
report("all 40", rates)
runs = [rates[i:i + 20] for i in range(21)]
calm = min(runs, key=lambda x: x.var())
report("the calmest 20 in a row", calm)
true = slice_loss(pool_loss(0.2), 0.2, 1)
print(f"{'truth':<24}{0.05:6.1%}{0.2:8.2f}{'':15}{true:12.4%}")

# Is this one history special? Take 1,000 of them
y = (c - np.sqrt(0.2) * rng.standard_normal((1000, 40))) / np.sqrt(0.8)
v = np.min([y[:, i:i + 20].var(axis=1) for i in range(21)], axis=0)
print(f"\nCalmest 20 years in 1,000 histories: rho {np.median(v / (1 + v)):.2f}"
      " in the middle")`,
};

const exercise: Cell = {
  id: "17.4/exercise",
  title: "Your turn: slice_report",
  code: String.raw`import numpy as np

def slice_report(L, a, b):
    """L: losses of simulated pools, as shares of the pool.
    The slice carries the losses between a and b.
    Give back the average loss as a share of the slice, and the share
    of the pools in which the slice loses anything."""
    raise NotImplementedError


average, hit = slice_report([0.0, 0.02, 0.08, 0.30], 0.05, 0.15)
print(f"loses {average:.1%} on average, is hit in {hit:.0%} of the pools")`,
  check: String.raw`import numpy as np
L = np.array([0.0, 0.04, 0.05, 0.07, 0.30])
out = slice_report(L, 0.05, 0.10)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
expect(np.size(out) == 2, "Give back two numbers: return average, hit.")
avg, hit = [float(x) for x in out]
expect(not close(avg, 0.014, 1e-9), "That is a share of the whole pool. Divide by the size of the slice, b - a.")
expect(not close(avg, 1.08, 1e-9), "A slice cannot lose more than itself. Cut its loss off at b - a.")
expect(not close(avg, (0.8 + 1 + 1.4 + 1) / 5, 1e-9) and not close(avg, 2.8 / 5, 1e-9), "Losses below a belong to the slices further down. Take off a first.")
expect(avg >= 0, "Pools with small losses give your slice a negative loss. Cut it off at 0.")
expect(close(avg, 0.28, 1e-9), f"The slice loses 0, 0, 0, 40% and 100%, on average 0.28. Yours is {avg:.4f}.")
expect(not close(hit, 0.6, 1e-9), "A pool that loses exactly a does not touch the slice yet.")
expect(not close(hit, 0.2, 1e-9), "Count every pool in which the slice loses something, not only those in which it is gone.")
expect(close(hit, 0.4, 1e-9), f"Two of the five pools reach the slice: 0.4. Yours is {hit:.4f}.")
avg, hit = [float(x) for x in slice_report([0.01, 0.5], 0.0, 1.0)]
expect(close(avg, 0.255, 1e-9) and close(hit, 1.0, 1e-9), "It fails for the slice from 0 to 1, which is the whole pool. Does it also work for a plain list?")`,
  solution: String.raw`import numpy as np

def slice_report(L, a, b):
    """L: losses of simulated pools, as shares of the pool.
    The slice carries the losses between a and b.
    Give back the average loss as a share of the slice, and the share
    of the pools in which the slice loses anything."""
    L = np.asarray(L)
    lost = np.clip(L - a, 0, b - a)              # never below 0 or above b - a
    return np.mean(lost) / (b - a), np.mean(L > a)


average, hit = slice_report([0.0, 0.02, 0.08, 0.30], 0.05, 0.15)
print(f"loses {average:.1%} on average, is hit in {hit:.0%} of the pools")`,
};

export const cells = { pool, check, sensitivity, again, fit, exercise };
