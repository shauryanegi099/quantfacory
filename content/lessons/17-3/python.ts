import type { Cell } from "@/lib/python/types";

const firm: Cell = {
  id: "17.3/firm",
  title: "Split a firm between its owners and its lenders",
  prints: ["Equity today:            43.96", "Debt today:              56.04", "Fails at year 5, under Q: 26.5%", "1.45% a year"],
  code: String.raw`import numpy as np

V0, F, T = 100.0, 70.0, 5.0       # value of the firm, debt due, years
sigma, r = 0.25, 0.03             # volatility of the firm, interest rate

z = np.linspace(-9, 9, 30001)     # outcomes of a standard normal number
weight = np.exp(-z**2 / 2)
weight /= weight.sum()            # their probabilities, adding up to 1

def firm_at(T, V=V0, sigma=sigma, drift=r):
    """Value of the firm after T years, for each outcome in z."""
    up = (drift - sigma**2 / 2) * T + sigma * np.sqrt(T) * z
    return np.multiply.outer(V, np.exp(up))

def split(V=V0, F=F, T=T, sigma=sigma):
    """Equity, debt, share of futures with a default, spread of the debt."""
    V_T = firm_at(T, V, sigma)
    today = np.exp(-r * T)
    equity = today * np.maximum(V_T - F, 0) @ weight
    debt = today * np.minimum(V_T, F) @ weight
    fails = (V_T < F) @ weight
    return equity, debt, fails, -np.log(debt / F) / T - r

equity, debt, fails, spread = split()
print(f"Equity today:          {equity:7.2f}")
print(f"Debt today:            {debt:7.2f}")
print(f"The same, if safe:     {F * np.exp(-r * T):7.2f}")
print(f"Fails at year {T:.0f}, under Q: {fails:.1%}")
print(f"Spread of the debt:       {spread:.2%} a year")`,
};

const check: Cell = {
  id: "17.3/check",
  title: "Five tests of the split",
  prints: ["All passed: True"],
  code: String.raw`ok = []
def test(name, value, known, tol):
    ok.append(abs(value - known) < tol)
    print(f"{name:<34}{value:10.4f}{known:10.4f}")

print("                                       here     known")
# 1. Owners and lenders together own the firm
test("equity + debt", equity + debt, V0, 1e-6)
# 2. Reference value, computed separately
test("equity", equity, 43.9556, 1e-3)
# 3. Without debt, the shares are the firm
test("equity without debt", split(F=1e-9)[0], V0, 1e-6)

# 4. Simulated futures instead of a grid
rng = np.random.default_rng(seed=173)
x = rng.standard_normal(200_000)
V_T = V0 * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * x)
pay = np.exp(-r * T) * np.minimum(V_T, F)
se = pay.std() / np.sqrt(len(pay))
test(f"debt, simulated (error {se:.3f})", pay.mean(), debt, 3.5 * se)

# 5. The volatility of the shares, from the rule and from small moves
h = 0.01
delta = (split(V0 + h)[0] - split(V0 - h)[0]) / (2 * h)
rule = V0 / equity * delta * sigma
dt = 1 / 252
near = np.linspace(85, 115, 121)
day = V0 * np.exp((r - sigma**2 / 2) * dt + sigma * np.sqrt(dt) * x)
new = np.interp(day, near, split(near)[0])
seen = np.std(np.log(new / equity)) / np.sqrt(dt)
test("volatility of the shares", seen, rule, 0.005)
print("All passed:", bool(np.all(ok)))`,
};

const short: Cell = {
  id: "17.3/short",
  title: "How likely is a default within a month?",
  prints: ["1 month", "5 years"],
  code: String.raw`def chances(T, blow=0.005):
    """Default by T: only at T, as soon as V touches F, and with blows."""
    V_T = firm_at(T)
    at_end = (V_T < F) @ weight
    # Lesson 6.6: chance that a path from V0 to V_T touches F on the way
    far = np.log(V0 / F) * np.log(np.maximum(V_T, F) / F)
    touch = np.exp(-2 * far / (sigma**2 * T)) @ weight
    either = 1 - (1 - at_end) * np.exp(-blow * T)
    return at_end, touch, either

print("due in      only at the end   on the way   end, or a blow")
for name, years in [("1 week", 1 / 52), ("1 month", 1 / 12),
                    ("3 months", 0.25), ("1 year", 1), ("5 years", 5)]:
    a, b, c = chances(years)
    print(f"{name:<10}{a:16.5%}{b:14.5%}{c:15.4%}")

print("\nThe same as a hazard rate per year, in bp")
for name, years in [("1 week", 1 / 52), ("1 month", 1 / 12),
                    ("3 months", 0.25), ("1 year", 1), ("5 years", 5)]:
    rates = [1e4 * -np.log(1 - p) / years + 0.0 for p in chances(years)]
    print(f"{name:<10}" + "".join(f"{x:14.2f}" for x in rates))`,
};

const sensitivity: Cell = {
  id: "17.3/sensitivity",
  title: "What moves the spread and the shares",
  prints: ["debt", "firm's vol"],
  code: String.raw`import matplotlib.pyplot as plt

ranges = {"debt": ("F", np.linspace(30, 90, 7)),
          "firm's vol": ("sigma", np.linspace(0.10, 0.40, 7)),
          "years": ("T", np.array([0.1, 0.5, 1, 2, 3, 5, 10]))}
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
print("              spread            equity")
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    out = [split(**{key: v}) for v in values]
    s = [100 * o[3] for o in out]
    ax.plot(values, s, marker="o", markersize=4)
    ax.axhline(100 * spread, linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    print(f"{name:<11}{s[0]:5.2f}% to {s[-1]:.2f}%"
          f"{out[0][0]:9.1f} to {out[-1][0]:.1f}")
axes[0].set_ylabel("Spread, % a year")
plt.tight_layout()
plt.show()

print("\nReal chance to fail within one year, growth 6% a year:")
for V in (100, 90, 80, 75):
    p = (firm_at(1.0, V, drift=0.06) < F) @ weight
    print(f"firm worth {V:3d}: {p:5.1%}   shares move {split(V)[0]:6.2f}"
          f" -> {split(0.9 * V)[0] / split(V)[0] - 1:+.0%} if it falls 10%")`,
};

const fit: Cell = {
  id: "17.3/fit",
  title: "A holding company whose value can be seen",
  prints: ["Volatility of the firm: 26.3%", "41.9%    42.7% ± 3.7%", "33.4%    30.8% ± 2.7%", "-7.6 standard deviations"],
  code: String.raw`# SYNTHETIC: a holding that owns listed shares worth V and owes 70.
# Two sudden blows of -12% are built in. The model does not know of them.
rng = np.random.default_rng(seed=1733)
days, dt = 1008, 1 / 252
step = (0.05 - 0.25**2 / 2) * dt + 0.25 * np.sqrt(dt) * rng.standard_normal(days)
step[[350, 800]] -= 0.12
V = 100 * np.exp(np.append(0, np.cumsum(step)))

# 1. The volatility of the firm, from its own returns
own = np.diff(np.log(V))
vol_V = own.std(ddof=1) / np.sqrt(dt)
print(f"SYNTHETIC. Volatility of the firm: {vol_V:.1%}"
      f" ± {1.96 * vol_V / np.sqrt(2 * days):.1%}")

# 2. The model turns it into a volatility of the shares, for every V
grid = np.linspace(30, 300, 136)
E_grid = split(grid, sigma=vol_V)[0]
vol_grid = grid / E_grid * np.gradient(E_grid, grid) * vol_V

# 3. Shares as traded: the model's value and a little noise
E = np.interp(V, grid, split(grid, sigma=0.25)[0])
E = E * np.exp(0.002 * rng.standard_normal(days + 1))
shares = np.diff(np.log(E))
order = np.argsort(V[:-1])
print("\nfirm worth    model   seen in the shares")
for part in np.array_split(order, 4):
    seen = shares[part].std(ddof=1) / np.sqrt(dt)
    model = np.interp(V[part], grid, vol_grid).mean()
    print(f"{V[part].min():4.0f} to {V[part].max():3.0f}{model:9.1%}"
          f"{seen:9.1%} ± {1.96 * seen / np.sqrt(2 * len(part)):.1%}")

big = own.min() / (vol_V * np.sqrt(dt))
print(f"\nLargest fall in one day: {own.min():.1%}, "
      f"{big:.1f} standard deviations")`,
};

const exercise: Cell = {
  id: "17.3/exercise",
  title: "Your turn: loan_report",
  code: String.raw`import numpy as np

def loan_report(V_T, F, r, T):
    """V_T: simulated values of the firm at T, all equally likely, under Q.
    The firm owes F at T. If it is worth less, the lenders get the firm.
    Give back three numbers: the share of futures with a default, the
    average share of F recovered in those futures, and the spread."""
    raise NotImplementedError


rng = np.random.default_rng(seed=3)
V_T = 100 * np.exp(-0.00625 + 0.5590 * rng.standard_normal(100_000))
fails, back, spread = loan_report(V_T, 70, 0.03, 5)
print(f"default {fails:.1%}, recovered {back:.0%}, spread {spread:.2%}")`,
  check: String.raw`import numpy as np
V = np.array([40.0, 60.0, 80.0, 100.0, 150.0])
out = loan_report(V, 80.0, 0.0, 1.0)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
expect(np.size(out) == 3, "Give back three numbers.")
p, back, s = [float(x) for x in out]
expect(not close(p, 0.6, 1e-9), "A firm that is worth exactly F can pay. Only V_T below F is a default.")
expect(close(p, 0.4, 1e-9), f"Two of the five futures end below 80, so 0.4. Yours is {p:.4f}.")
expect(not close(back, 50.0, 1e-9), "That is an amount of money. Divide it by F to get a share.")
expect(not close(back, (0.5 + 0.75 + 3) / 5, 1e-9), "That is the average over all futures. Average only over those with a default.")
expect(close(back, 0.625, 1e-9), f"The lenders get 40 and 60 out of 80, on average 0.625. Yours is {back:.4f}.")
want = -np.log(np.mean(np.minimum(V, 80.0)) / 80.0)
expect(close(s, want, 1e-9), f"The lenders get 40, 60, 80, 80, 80, on average 68 out of 80. Without interest the spread is {want:.4f}. Yours is {s:.4f}.")
q = [float(x) for x in loan_report(V, 80.0, 0.05, 2.0)]
expect(not close(q[2], want / 2 - 0.05, 1e-9), "You took off r, but did not discount the payment. Either discount and take off r, or do neither.")
expect(not close(q[2], want, 1e-9), "The spread is per year. Divide the logarithm by T.")
expect(close(q[2], want / 2, 1e-9), "It fails for r = 5% and T = 2. The price is the discounted average payment, and the spread is its yield minus r.")`,
  solution: String.raw`import numpy as np

def loan_report(V_T, F, r, T):
    """V_T: simulated values of the firm at T, all equally likely, under Q.
    The firm owes F at T. If it is worth less, the lenders get the firm.
    Give back three numbers: the share of futures with a default, the
    average share of F recovered in those futures, and the spread."""
    bad = V_T < F
    back = np.mean(V_T[bad]) / F                 # only where it fails
    price = np.exp(-r * T) * np.mean(np.minimum(V_T, F))
    return np.mean(bad), back, -np.log(price / F) / T - r


rng = np.random.default_rng(seed=3)
V_T = 100 * np.exp(-0.00625 + 0.5590 * rng.standard_normal(100_000))
fails, back, spread = loan_report(V_T, 70, 0.03, 5)
print(f"default {fails:.1%}, recovered {back:.0%}, spread {spread:.2%}")`,
};

export const cells = { firm, check, short, sensitivity, fit, exercise };
