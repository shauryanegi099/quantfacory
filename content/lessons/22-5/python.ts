import type { Cell } from "@/lib/python/types";

const solver: Cell = {
  id: "22.5/solver",
  title: "The convertible on a grid",
  prints: ["Convertible", "Same bond, no exchange", "Share", "Delta"],
  code: String.raw`import numpy as np
from scipy.linalg import solve_banded

r, face, back, years = 0.04, 100.0, 0.4, 5.0    # back: share paid at default
S0, sigma, h0 = 80.0, 0.30, 0.03                # h0: defaults per year

x = np.linspace(np.log(2), np.log(1200), 501)   # grid in the log of the share
S, dx = np.exp(x), x[1] - x[0]

def grid_value(sigma=sigma, h0=h0, link=0.0, T=years, call=None, call_from=3.0,
               exchange=True, steps=400):
    """Values on the grid today. The default rate is h0 (80 / S)**link.
    One bond may be exchanged for one share at any time."""
    dt = T / steps
    h = np.minimum(h0 * (80 / S)**link, 3.0)
    a = sigma**2 / 2 / dx**2
    b = (r + h - sigma**2 / 2) / (2 * dx)
    low, mid, up = a - b, -2 * a - r - h, a + b
    bands = np.zeros((3, S.size))
    bands[0, 2:] = -dt * up[1:-1]
    bands[1] = 1 - dt * mid
    bands[2, :-2] = -dt * low[1:-1]
    bands[1, 0] = bands[1, -1] = 1.0
    V = np.maximum(face, S) if exchange else np.full(S.size, face)
    poor = h[0] * back * face / (r + h[0])               # value when S is tiny
    for k in range(1, steps + 1):
        left = k * dt                                    # years to the end
        known = V + dt * h * back * face
        fade = np.exp(-(r + h[0]) * left)
        known[0] = face * fade + poor * (1 - fade)
        known[-1] = S[-1] if exchange else V[-1] + dt * (
            h[-1] * back * face - (r + h[-1]) * V[-1])
        V = solve_banded((1, 1), bands, known)
        if call is not None and T - left >= call_from - 1e-9:
            V = np.minimum(V, np.maximum(call, S))       # the firm calls
        if exchange:
            V = np.maximum(V, S)                         # the holder converts
    return V

def at(V, s=S0):
    return np.interp(np.log(s), x, V)

def delta(V, s=S0):
    return (at(V, s * 1.01) - at(V, s / 1.01)) / (s * 1.01 - s / 1.01)

V, bond = grid_value(), grid_value(exchange=False)
print(f"Convertible, share at 80:  {at(V):6.2f}")
print(f"Same bond, no exchange:    {at(bond):6.2f}")
print(f"With a call at 120 after three years: {at(grid_value(call=120.0)):.2f}")
print("\nShare   convertible   plain bond   Delta")
for s in (20, 40, 60, 80, 100, 140):
    print(f"{s:5d}   {at(V, s):11.2f}   {at(bond, s):10.2f}   {delta(V, s):5.2f}")`,
};

const check: Cell = {
  id: "22.5/check",
  title: "Three tests",
  prints: ["Bond and option", "From the formula", "All passed: True"],
  code: String.raw`# Test 1: without defaults and calls, the convertible is a safe bond and the
# right to buy the share for 100. Value both by averaging over the ends.
z = np.linspace(-8, 8, 40_001)
weight = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi) * (z[1] - z[0])
end = S0 * np.exp((r - sigma**2 / 2) * years + sigma * np.sqrt(years) * z)
parts = np.exp(-r * years) * (face + np.sum(np.maximum(end - face, 0) * weight))
one = at(grid_value(h0=0.0))
print(f"No defaults: grid {one:.3f}. Bond and option: {parts:.3f}")

# Test 2: the plain bond with a constant default rate
total = r + h0
exact = face * (np.exp(-total * years)
                + back * h0 / total * (1 - np.exp(-total * years)))
print(f"Plain bond: grid {at(bond):.3f}. From the formula of lesson 17.1: "
      f"{exact:.3f}")

# Test 3: a grid with twice the steps must agree
fine = at(grid_value(steps=800))
print(f"Convertible: 400 steps {at(V):.3f}, 800 steps {fine:.3f}")
print("All passed:", bool(abs(one - parts) < 0.05 and abs(at(bond) - exact) < 0.05
                          and abs(fine - at(V)) < 0.03))`,
};

const sensitivity: Cell = {
  id: "22.5/sensitivity",
  title: "Two markets in one price",
  prints: ["Volatility", "Default rate", "link"],
  code: String.raw`import matplotlib.pyplot as plt

base = at(V)
print(f"Value now: {base:.2f}. It changes by")
for name, new in (("Volatility 30% -> 35%", dict(sigma=0.35)),
                  ("Volatility 30% -> 25%", dict(sigma=0.25)),
                  ("Default rate 3% -> 5%", dict(h0=0.05)),
                  ("Default rate 3% -> 1%", dict(h0=0.01))):
    print(f"  {name}: {at(grid_value(**new)) - base:+.2f}")

fig, ax = plt.subplots()
show = (S > 8) & (S < 150)
for link, color in ((0.0, "C0"), (0.7, "C4"), (1.4, "C1")):
    v = grid_value(link=link)
    ax.plot(S[show], v[show], color=color, label=f"link {link}")
    print(f"link {link}: share at 30 gives {at(v, 30):.1f}, "
          f"delta {delta(v, 30):.2f}")
ax.plot(S[show], S[show], color="C2", linestyle="--", label="The share")
ax.set_xlabel("Share price")
ax.set_ylabel("Value of the convertible")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "22.5/fit",
  title: "Learn the link, then hedge",
  prints: ["SYNTHETIC", "Measured link", "Weekly risk"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC firm: 240 weeks of its share price and of the default rate that
# its credit default swaps show. Built in: a link of 1.2, and noise.
maker = np.random.default_rng(seed=225)
week = 1 / 52
moves = 0.30 * np.sqrt(week) * maker.standard_normal((40, 240))
share = 80 * np.exp(np.cumsum(moves - 0.045 * week, axis=1))     # 40 firms alike
rate = 0.03 * (80 / share)**1.2 * np.exp(0.10 * maker.standard_normal((40, 240)))

# Learn from the weekly changes of the first firm
y, u = np.diff(np.log(rate[0])), np.diff(np.log(share[0]))
slope = (u * y).sum() / (u * u).sum()
error = np.sqrt(((y - slope * u)**2).mean() / (u * u).sum())
level = np.polyfit(np.log(share[0] / 80), np.log(rate[0]), 1)
print("SYNTHETIC firm, 240 weeks")
print(f"Measured link from changes: {-slope:.2f} ± {1.96 * error:.2f}")
print(f"Measured link from levels:  {-level[0]:.2f}   (built in: 1.20)")

# Hedge a new convertible for one week, from many share prices
true = grid_value(link=1.2)
later = grid_value(link=1.2, T=years - week)
s = share[1:, ::4].ravel()
s = s[(s > 15) & (s < 200)]
new = s * np.exp(0.30 * np.sqrt(week) * maker.standard_normal(s.size))
gain = at(later, new) - at(true, s)
print("Weekly risk of 100 of bonds, by price of the share:")
print("  share       no hedge   no link   with the measured link")
flat, linked = grid_value(link=0.0), grid_value(link=-level[0])
for lo, hi in ((15, 40), (40, 70), (70, 200)):
    w = (s >= lo) & (s < hi)
    left = [(gain - d * (new - s))[w].std()
            for d in (0, delta(flat, s), delta(linked, s))]
    print(f"  {lo:3d} to {hi:3d}   {left[0]:8.2f}   {left[1]:7.2f}   "
          f"{left[2]:12.2f}")

fig, ax = plt.subplots()
ax.plot(share[0], 100 * rate[0], ".", color="C1", label="Weeks")
g = np.linspace(share[0].min(), share[0].max(), 100)
ax.plot(g, 100 * np.exp(level[1]) * (g / 80)**level[0], color="C0",
        label="Fitted")
ax.set_xlabel("Share price")
ax.set_ylabel("Default rate, % a year")
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "22.5/exercise",
  title: "Your turn: a tree with two players",
  code: String.raw`import numpy as np

def convertible(S, sigma, r, T, call=None, n=400, face=100.0):
    """A bond without coupons and without defaults. At any time
    the holder may take one share instead. If call is given, the
    firm may at any time pay back that amount; the holder can
    then still take the share. Use a tree with n steps."""
    raise NotImplementedError


print(round(convertible(80, 0.3, 0.04, 5), 2))
print(round(convertible(80, 0.3, 0.04, 5, call=120), 2))`,
  check: String.raw`import numpy as np

def right(S, sigma, r, T, call=None, n=400, face=100.0):
    dt = T / n
    u = np.exp(sigma * np.sqrt(dt))
    p = (np.exp(r * dt) - 1 / u) / (u - 1 / u)
    V = np.maximum(face, S * u ** np.arange(-n, n + 1, 2.0))
    for i in range(n - 1, -1, -1):
        s = S * u ** np.arange(-i, i + 1, 2.0)
        V = np.exp(-r * dt) * (p * V[1:] + (1 - p) * V[:-1])
        if call is not None:
            V = np.minimum(V, np.maximum(call, s))
        V = np.maximum(V, s)
    return V[0]

out = convertible(80, 0.3, 0.04, 5)
expect(out is not None, "convertible gives nothing back. Does it end with a return line?")
want = right(80, 0.3, 0.04, 5)
expect(not close(out, want - 100 * np.exp(-0.2), 0.3), "That is only the option. The holder also has the bond: the last payment is the larger of 100 and the share.")
expect(close(out, want, 0.15), f"Without a call the value is about {want:.2f}. Yours is {float(out):.2f}.")
two = convertible(80, 0.3, 0.04, 5, call=120)
wrong = right(80, 0.3, 0.04, 5)
expect(not close(two, wrong, 0.05), "The call changes nothing in your tree. At each node the firm pays the smaller of going on and calling.")
expect(close(two, right(80, 0.3, 0.04, 5, 120), 0.15), f"With a call at 120 the value is about {right(80, 0.3, 0.04, 5, 120):.2f}. Yours is {float(two):.2f}. If the firm calls, the holder takes the larger of 120 and the share.")
expect(close(convertible(200, 0.3, 0.04, 5, call=120), 200, 1e-6), "With the share at 200 and a call at 120, the firm calls at once and the holder takes the share: 200.")`,
  solution: String.raw`import numpy as np

def convertible(S, sigma, r, T, call=None, n=400, face=100.0):
    """A bond without coupons and without defaults. At any time
    the holder may take one share instead. If call is given, the
    firm may at any time pay back that amount; the holder can
    then still take the share. Use a tree with n steps."""
    dt = T / n
    u = np.exp(sigma * np.sqrt(dt))
    p = (np.exp(r * dt) - 1 / u) / (u - 1 / u)
    V = np.maximum(face, S * u**np.arange(-n, n + 1, 2.0))
    for i in range(n - 1, -1, -1):
        s = S * u**np.arange(-i, i + 1, 2.0)
        V = np.exp(-r * dt) * (p * V[1:] + (1 - p) * V[:-1])
        if call is not None:
            V = np.minimum(V, np.maximum(call, s))
        V = np.maximum(V, s)
    return V[0]


print(round(convertible(80, 0.3, 0.04, 5), 2))
print(round(convertible(80, 0.3, 0.04, 5, call=120), 2))`,
};

export const cells = { solver, check, sensitivity, fit, exercise };
