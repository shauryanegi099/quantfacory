import type { Cell } from "@/lib/python/types";

const loan: Cell = {
  id: "3.13/loan",
  title: "What is the guarantee worth?",
  prints: ["no link         0.0100%", "normal link     0.1294%", "Student t link  0.2877%", "28,768"],
  code: String.raw`import numpy as np
from scipy import stats
from scipy.integrate import quad

amount = 10_000_000
p = 0.01                 # chance that one firm fails within the year
rho, nu = 0.5, 4         # correlation, degrees of freedom

def given_normal(u):
    """Chance that B is in its worst share u, if A is exactly at its edge."""
    x = stats.norm.ppf(u)
    return stats.norm.cdf(x * np.sqrt((1 - rho) / (1 + rho)))

def given_t(u):
    x = stats.t.ppf(u, nu)
    spread = np.sqrt((nu + x**2) / (nu + 1) * (1 - rho**2))
    return stats.t.cdf((x - rho * x) / spread, nu + 1)

def both(q, given):
    """C(q, q): the chance that both are in their worst share q."""
    return quad(lambda u: 2 * given(u), 0, q)[0]

links = {"no link": p * p,
         "normal link": both(p, given_normal),
         "Student t link": both(p, given_t)}
print(f"{'':16s}both fail  if A fails, B fails  expected loss")
for name, chance in links.items():
    print(f"{name:14s}{chance:9.4%}{chance / p:15.1%}{amount * chance:20,.0f}")`,
};

const check: Cell = {
  id: "3.13/check",
  title: "Two million years, counted",
  prints: ["normal link", "Student t link", "worst gap"],
  code: String.raw`# Draw both links directly and count. No integral, no conditional chance.
rng = np.random.default_rng(seed=313)
years = 2_000_000
Z1 = rng.standard_normal(years)
Z2 = rho * Z1 + np.sqrt(1 - rho**2) * rng.standard_normal(years)
W = rng.chisquare(nu, years) / nu           # one wildness for both firms

drawn = {"normal link": (Z1, Z2, stats.norm.ppf(p)),
         "Student t link": (Z1 / np.sqrt(W), Z2 / np.sqrt(W), stats.t.ppf(p, nu))}
worst = 0
for name, (X, Y, edge) in drawn.items():
    a, b = X < edge, Y < edge
    share, exact = np.mean(a & b), links[name]
    error = np.sqrt(exact * (1 - exact) / years)
    worst = max(worst, abs(share - exact) / error)
    print(f"{name:14s} A fails {a.mean():.3%}, B fails {b.mean():.3%}, "
          f"both {share:.4%} (formula {exact:.4%})")
print(f"worst gap: {worst:.1f} standard errors")`,
};

const sensitivity: Cell = {
  id: "3.13/sensitivity",
  title: "Correlation, wildness, and how rare the failure is",
  prints: ["1 in 10,000"],
  code: String.raw`import matplotlib.pyplot as plt

def limit(r, n):
    """Tail dependence of the Student t copula."""
    return 2 * stats.t.cdf(-np.sqrt((n + 1) * (1 - r) / (1 + r)), n + 1)

print("Chance that B fails, given that A fails. Correlation 0.5.")
print("one firm fails     no link   normal   Student t")
for q in (0.1, 0.01, 0.001, 0.0001):
    print(f"1 in {1 / q:<10,.0f}{q:11.2%}{both(q, given_normal) / q:9.1%}"
          f"{both(q, given_t) / q:12.1%}")
print(f"in the limit        0.00%     0.0%{limit(rho, nu):12.1%}")

r = np.linspace(-0.9, 0.99, 200)
fig, ax = plt.subplots()
for n, color in ((3, "C1"), (4, "C2"), (10, "C0"), (30, "C4")):
    ax.plot(r, limit(r, n), color=color, label=f"{n} degrees of freedom")
ax.axhline(0, color="C3", linewidth=0.8)
ax.set_xlabel("Correlation")
ax.set_ylabel("Tail dependence")
ax.legend()
plt.show()`,
};

const pool: Cell = {
  id: "3.13/pool",
  title: "A hundred loans and a safe slice",
  prints: ["no link", "normal link, correlation 0.1", "Student t link, correlation 0.1"],
  code: String.raw`# 100 loans. Each fails with chance 5%. The safe slice loses money only
# if more than 20 of them fail.
rng = np.random.default_rng(seed=2)
worlds, fail, loans = 400_000, 0.05, 100

def slice_hit(r, n=None):
    """Chance that more than 20 loans fail. n = degrees of freedom."""
    common = rng.standard_normal(worlds)            # hits all loans alike
    if n is None:
        edge = stats.norm.ppf(fail)
    else:
        edge = stats.t.ppf(fail, n) * np.sqrt(rng.chisquare(n, worlds) / n)
    chance = stats.norm.cdf((edge - np.sqrt(r) * common) / np.sqrt(1 - r))
    # given 'common', the loans fail independently: a binomial count
    return stats.binom.sf(20, loans, chance).mean()

print(f"no link                          {stats.binom.sf(20, loans, fail):.7%}")
for r in (0.1, 0.2, 0.3):
    print(f"normal link, correlation {r}      {slice_hit(r):.2%}")
print(f"Student t link, correlation 0.1   {slice_hit(0.1, 4):.2%}")`,
};

const fit: Cell = {
  id: "3.13/fit",
  title: "Can data show the link?",
  prints: ["SYNTHETIC", "Correlation of the link", "Best degrees of freedom", "Worst 1%"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC returns, not a real market: six years of days for two shares.
# The link is a Student t copula with correlation 0.5 and 4 degrees of
# freedom. The two shares have different distributions of their own.
maker = np.random.default_rng(seed=40)
days = 1500
z = maker.multivariate_normal([0, 0], [[1, 0.5], [0.5, 1]], days)
t_pair = z / np.sqrt(maker.chisquare(4, days) / 4)[:, None]
true_u = stats.t.cdf(t_pair, 4)
A = 0.010 * stats.norm.ppf(true_u[:, 0])            # A alone: normal
B = 0.012 * stats.t.ppf(true_u[:, 1], 3)            # B alone: heavy tails

# 1. Throw the margins away: only ranks are left, squeezed into (0, 1)
u = stats.rankdata(A) / (days + 1)
v = stats.rankdata(B) / (days + 1)

# 2. The correlation of the link, from pairs that move the same way
tau = stats.kendalltau(A, B).statistic
r = np.sin(np.pi * tau / 2)

# 3. Log-likelihood of the link alone, for each number of degrees of freedom
def loglik(n):
    if n is None:
        x, y = stats.norm.ppf(u), stats.norm.ppf(v)
        joint = stats.multivariate_normal([0, 0], [[1, r], [r, 1]])
        own = stats.norm.logpdf(x) + stats.norm.logpdf(y)
    else:
        x, y = stats.t.ppf(u, n), stats.t.ppf(v, n)
        joint = stats.multivariate_t([0, 0], [[1, r], [r, 1]], df=n)
        own = stats.t.logpdf(x, n) + stats.t.logpdf(y, n)
    return np.sum(joint.logpdf(np.column_stack([x, y])) - own)

grid = np.arange(2, 31)
values = np.array([loglik(n) for n in grid])
best, normal = grid[values.argmax()], loglik(None)
inside = grid[values > values.max() - 1.92]
print("SYNTHETIC: 1,500 days, two shares")
print(f"Correlation of the link: {r:.2f}   (built in: 0.50)")
print(f"Best degrees of freedom: {best}   (built in: 4)")
print(f"95% range: {inside.min()} to {inside.max()}")
print(f"Log-likelihood above the normal link: {values.max() - normal:.1f}")
for q in (0.05, 0.01):
    bad = u <= q
    print(f"Worst {q:.0%} of A: {bad.sum()} days, "
          f"B also in its worst {q:.0%}: {np.sum(bad & (v <= q))}")

fig, ax = plt.subplots()
ax.plot(grid, values, color="C0", label="Student t link")
ax.axhline(normal, color="C1", label="Normal link")
ax.set_xlabel("Degrees of freedom")
ax.set_ylabel("Log-likelihood of the link")
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "3.13/exercise",
  title: "Your turn: tail_dependence",
  code: String.raw`import numpy as np
from scipy import stats

def tail_dependence(rho, nu):
    """Limit of P(B in its worst share q | A in its worst share q) as q
    goes to 0, for the Student t copula. rho and nu are numbers."""
    raise NotImplementedError


for rho in (0, 0.5, 0.9):
    print(rho, round(tail_dependence(rho, 4), 3))`,
  check: String.raw`import numpy as np
from scipy import stats
want = lambda r, n: 2 * stats.t.cdf(-np.sqrt((n + 1) * (1 - r) / (1 + r)), n + 1)
out = tail_dependence(0.5, 4)
expect(out is not None, "tail_dependence gives nothing back. Does it end with a return line?")
expect(not close(out, want(0.5, 4) / 2, 1e-9), "Yours is half of the right answer. The factor 2 is missing: A can be the one at the edge, or B.")
expect(not close(out, 2 * stats.t.cdf(-np.sqrt(5 * 0.5 / 1.5), 4), 1e-9), "The distribution at the end has one degree of freedom more than the copula: nu + 1.")
expect(not close(out, 2 * stats.t.cdf(np.sqrt(5 * 0.5 / 1.5), 5), 1e-9), "Yours is above 1, so it cannot be a chance. Look at the sign inside the brackets.")
expect(close(out, want(0.5, 4), 1e-9), f"For a correlation of 0.5 and 4 degrees of freedom the answer is {want(0.5, 4):.4f}. Yours is {float(out):.4f}.")
expect(close(tail_dependence(0.0, 3), want(0, 3), 1e-9), "It fails for a correlation of 0. The answer is not 0 there.")
expect(tail_dependence(0.5, 200) < 1e-6, "With many degrees of freedom the link becomes the normal one, so the answer must go to 0.")`,
  solution: String.raw`import numpy as np
from scipy import stats

def tail_dependence(rho, nu):
    """Limit of P(B in its worst share q | A in its worst share q) as q
    goes to 0, for the Student t copula. rho and nu are numbers."""
    edge = np.sqrt((nu + 1) * (1 - rho) / (1 + rho))
    return 2 * stats.t.cdf(-edge, nu + 1)


for rho in (0, 0.5, 0.9):
    print(rho, round(tail_dependence(rho, 4), 3))`,
};

export const cells = { loan, check, sensitivity, pool, fit, exercise };
