import type { Cell } from "@/lib/python/types";

const quotes: Cell = {
  id: "22.3/quotes",
  title: "From three quotes to three strikes",
  prints: ["8.85%", "1.0741", "1.1064", "7.65%", "1.1352"],
  code: String.raw`import numpy as np
from scipy.stats import norm

spot = 1.10                  # dollars for one euro
usd, eur = 0.04, 0.02        # interest rates, continuous
T = 0.25
F = spot * np.exp((usd - eur) * T)

middle, reversal, butterfly = 0.0800, -0.0120, 0.0025     # the quotes

def strikes_and_vols(middle, reversal, butterfly):
    call = middle + butterfly + reversal / 2
    put = middle + butterfly - reversal / 2
    away = norm.ppf(0.75) * np.sqrt(T)       # 0.67 typical moves
    K = np.array([F * np.exp(-away * put + put**2 * T / 2),
                  F * np.exp(middle**2 * T / 2),
                  F * np.exp(away * call + call**2 * T / 2)])
    return K, np.array([put, middle, call])

K3, vol3 = strikes_and_vols(middle, reversal, butterfly)
print(f"Forward: {F:.4f} dollars for a euro")
for name, k, v in zip(("25-delta put", "middle", "25-delta call"), K3, vol3):
    print(f"{name:14s} volatility {v:.2%}   strike {k:.4f}")`,
};

const smile: Cell = {
  id: "22.3/smile",
  title: "A fourth option from the other three",
  prints: ["1.31", "-1.12", "0.52", "116,904", "274,6"],
  code: String.raw`z = np.linspace(-9, 9, 40_001)
weight = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi) * (z[1] - z[0])

def value(K, vol, F=F, kind="call"):
    """Average payoff over all possible ends, in dollars of today."""
    end = F * np.exp(vol * np.sqrt(T) * z - vol**2 * T / 2)
    sign = 1 if kind == "call" else -1
    return np.exp(-usd * T) * np.sum(np.maximum(sign * (end - K), 0) * weight)

def three_slopes(K, vol, h=0.001, dF=0.002):
    """Vega, vanna and volga by moving the inputs a little."""
    v = lambda a, b: value(K, vol + a * h, F + b * dF)
    vega = (v(1, 0) - v(-1, 0)) / (2 * h)
    vanna = (v(1, 1) - v(1, -1) - v(-1, 1) + v(-1, -1)) / (4 * h * dF)
    volga = (v(1, 0) - 2 * v(0, 0) + v(-1, 0)) / h**2
    return np.array([vega, vanna, volga])

def vanna_volga(K, kind="call", K3=K3, vol3=vol3):
    base = vol3[1]                                  # one volatility for all
    table = np.column_stack([three_slopes(k, base) for k in K3])
    x = np.linalg.solve(table, three_slopes(K, base))
    extra = [value(k, v) - value(k, base) for k, v in zip(K3, vol3)]
    return value(K, base, kind=kind) + x @ np.array(extra), x

price, x = vanna_volga(1.04, "put")
N = 100e6                                           # euros
print("Options that stand behind it: "
      + ", ".join(f"{a:.2f}" for a in x) + "  (put, middle, call)")
print(f"Put on 100 million euros at 1.04, one volatility: "
      f"{N * value(1.04, middle, kind='put'):,.0f} dollars")
print(f"The same put, with the smile: {N * price:,.0f} dollars")`,
};

const check: Cell = {
  id: "22.3/check",
  title: "Does the mix move like the option?",
  prints: ["Euro moves", "All passed: True"],
  code: String.raw`# We sold the put. We hold the three options from above and enough euros to be
# neutral to small moves of the rate. Then rate and volatility jump together.
def book(vol, f, amounts, euros):
    held = sum(a * value(k, vol, f) for a, k in zip(amounts, K3))
    return held - value(1.04, vol, f, "put") + euros * np.exp(-usd * T) * f

def neutral(amounts, h=0.0005):
    up, down = book(middle, F + h, amounts, 0), book(middle, F - h, amounts, 0)
    return -(up - down) / (2 * h) / np.exp(-usd * T)

plain, full = np.zeros(3), x
e0, e1 = neutral(plain), neutral(full)
start0, start1 = book(middle, F, plain, e0), book(middle, F, full, e1)
print("Result in thousand dollars on 100 million euros")
print("Euro moves   Volatility   Only euros held   With the three options")
passed = True
for move in (-0.01, 0, 0.01):
    for dv in (-0.01, 0.01, 0.02):
        a = book(middle + dv, F * (1 + move), plain, e0) - start0
        b = book(middle + dv, F * (1 + move), full, e1) - start1
        print(f"{move:+8.0%}   {100 * dv:+6.0f} points   {N * a / 1e3:12,.0f}"
              f"   {N * b / 1e3:18,.0f}")
        passed &= abs(b) < 0.35 * abs(a)
print("All passed:", bool(passed))`,
};

const sensitivity: Cell = {
  id: "22.3/sensitivity",
  title: "Which quote matters for this put?",
  prints: ["Middle", "Risk reversal", "Butterfly"],
  code: String.raw`import matplotlib.pyplot as plt

def put_price(m, r, b, K=1.04):
    k3, v3 = strikes_and_vols(m, r, b)
    return N * vanna_volga(K, "put", k3, v3)[0]

base = put_price(middle, reversal, butterfly)
q = 0.0025                                          # a quarter of a point
print(f"Put at 1.04 now: {base:,.0f} dollars. A quarter of a point more on")
for name, new in (("Middle", (middle + q, reversal, butterfly)),
                  ("Risk reversal", (middle, reversal - q, butterfly)),
                  ("Butterfly", (middle, reversal, butterfly + q))):
    print(f"  {name:14s} {put_price(*new) - base:+9,.0f} dollars")

grid = np.linspace(1.02, 1.12, 21)
fig, ax = plt.subplots()
flat = np.array([N * value(k, middle, kind="put") for k in grid])
for r, color in ((0.0, "C4"), (-0.012, "C0"), (-0.024, "C1")):
    k3, v3 = strikes_and_vols(middle, r, butterfly)
    p = np.array([N * vanna_volga(k, "put", k3, v3)[0] for k in grid])
    ax.plot(grid, p / flat, color=color, label=f"Risk reversal {100 * r:.1f}")
ax.axhline(1, color="C2", linestyle="--", label="One volatility")
ax.set_xlabel("Strike of the put, dollars for a euro")
ax.set_ylabel("Price against one volatility, times")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "22.3/fit",
  title: "Three prices known, eight to be filled in",
  prints: ["SYNTHETIC", "Typical error"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC market, not real quotes. In the hidden truth a quiet world (6.5%
# volatility) has a chance of 75% and a wild one (11.5%, weaker euro) 25%.
def truth(K, kind):
    quiet = value(K, 0.065, F * 1.006, kind)
    wild = value(K, 0.115, F * (1 - 0.75 * 1.006) / 0.25, kind)
    return 0.75 * quiet + 0.25 * wild

maker = np.random.default_rng(seed=223)
known = np.array([1.074, 1.106, 1.136])
seen = np.array([truth(k, "call") for k in known])
base = 0.08                       # only a helper, it need not fit anything
table = np.column_stack([three_slopes(k, base) for k in known])
gaps = seen - np.array([value(k, base) for k in known])

rows = []
for K in (1.02, 1.04, 1.06, 1.09, 1.12, 1.15, 1.17, 1.19):
    kind = "put" if K < F else "call"
    quote = truth(K, kind) + 0.00003 * maker.standard_normal()
    x_k = np.linalg.solve(table, three_slopes(K, base))
    filled = value(K, base, kind=kind) + x_k @ gaps
    rows.append((K, 1e4 * quote, 1e4 * value(K, base, kind=kind), 1e4 * filled))
rows = np.array(rows)
print("SYNTHETIC prices, in 1/10,000 dollar for one euro")
print("Strike    quoted   one volatility   vanna-volga")
for K, a, b, c in rows:
    print(f" {K:.2f}    {a:6.1f}       {b:6.1f}         {c:6.1f}")
error = lambda c: np.sqrt(np.mean((rows[:, c] - rows[:, 1])**2))
print(f"Typical error: one volatility {error(2):.1f}, vanna-volga {error(3):.1f}")

fig, ax = plt.subplots()
for c, color, name in ((2, "C4", "One volatility"), (3, "C0", "Vanna-volga")):
    ax.plot(rows[:, 0], rows[:, c] - rows[:, 1], "o-", color=color, label=name)
ax.axhline(0, color="C2", linestyle="--")
ax.plot(known, 0 * known, "s", color="C1", label="Prices that were given")
ax.set_xlabel("Strike, dollars for a euro")
ax.set_ylabel("Error of the price, 1/10,000 dollar")
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "22.3/exercise",
  title: "Your turn: three shares",
  code: String.raw`import numpy as np

def shares(K, K1, K2, K3):
    """Three numbers a1, a2, a3 so that for every quadratic q
    a1 q(ln K1) + a2 q(ln K2) + a3 q(ln K3) = q(ln K)."""
    raise NotImplementedError


print(np.round(shares(1.10, 1.07, 1.10, 1.14), 3))
print(np.round(shares(1.04, 1.07, 1.10, 1.14), 3))`,
  check: String.raw`import numpy as np
pts = (1.07, 1.10, 1.14)
out = shares(1.04, *pts)
expect(out is not None, "shares gives nothing back. Does it end with a return line?")
out = np.array(out, float)
expect(out.shape == (3,), "Give back three numbers.")
k = np.log(np.array(pts))
expect(close(out.sum(), 1, 1e-9), f"With q = 1 the three numbers must add up to 1. Yours add up to {out.sum():.4f}.")
plain = np.array(pts)
expect(not close(out @ plain, 1.04, 1e-12), "This works for quadratics in the strike. The distances d1 and d2 are straight in the log of the strike, so use logs.")
expect(close(out @ k, np.log(1.04), 1e-9), "With q(y) = y the mix must give ln K. Check which point goes with which number.")
expect(close(out @ k**2, np.log(1.04) ** 2, 1e-9), "It works for straight lines and not for q(y) = y². You need three points in each number, two of them in the products.")
for i, p in enumerate(pts):
    want = np.eye(3)[i]
    expect(np.allclose(shares(p, *pts), want), f"At the strike {p} the answer must be {want.tolist()}: the option itself and nothing else.")`,
  solution: String.raw`import numpy as np

def shares(K, K1, K2, K3):
    """Three numbers a1, a2, a3 so that for every quadratic q
    a1 q(ln K1) + a2 q(ln K2) + a3 q(ln K3) = q(ln K)."""
    y, a, b, c = np.log([K, K1, K2, K3])
    return np.array([(b - y) * (c - y) / ((b - a) * (c - a)),
                     (y - a) * (c - y) / ((b - a) * (c - b)),
                     (y - a) * (y - b) / ((c - a) * (c - b))])


print(np.round(shares(1.10, 1.07, 1.10, 1.14), 3))
print(np.round(shares(1.04, 1.07, 1.10, 1.14), 3))`,
};

export const cells = { quotes, smile, check, sensitivity, fit, exercise };
