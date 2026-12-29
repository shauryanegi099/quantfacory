import type { Cell } from "@/lib/python/types";

const measures: Cell = {
  id: "16.3/measures",
  title: "Duration, convexity and DV01 of three bonds",
  prints: ["8.41", "84,079", "178,219"],
  code: String.raw`import numpy as np

def bond(years, coupon=np.expm1(0.04)):
    """Payment dates and payments of a bond with face value 1, paid yearly."""
    t = np.arange(1, years + 1.0)
    pay = np.full(years, coupon)
    pay[-1] += 1
    return t, pay

def measures(t, pay, z):
    """Value, duration and convexity for the zero rates z."""
    worth = pay * np.exp(-z * t)             # value today of each payment
    V = worth.sum()
    return V, (t * worth).sum() / V, (t**2 * worth).sum() / V

z = 0.04                                     # one rate for all dates, continuous
face = 100_000_000
DV01 = {}
print("years    value  duration  convexity      DV01")
for n in (2, 10, 30):
    t, pay = bond(n)
    V, D, C = measures(t, pay, z)
    DV01[n] = face * V * D * 0.0001          # money lost for one basis point
    print(f"{n:5d}{100 * V:9.3f}{D:10.2f}{C:11.1f}{DV01[n]:10,.0f}")

# How many 2-year bonds have the same DV01 as 100 million of 10-year bonds?
print(f"\nHedge: sell {face * DV01[10] / DV01[2] / 1e6:.1f} million "
      "of the 2-year bond")`,
};

const check: Cell = {
  id: "16.3/check",
  title: "Straight line, parabola and the true price",
  prints: ["-8.0276", "-8.4079", "8.0783"],
  code: String.raw`t, pay = bond(10)
V, D, C = measures(t, pay, z)

print("Ten-year bond, change of value in percent")
print(f"{'shift':>7s}{'exact':>10s}{'line':>10s}{'parabola':>10s}"
      f"{'line off by':>13s}{'parabola off by':>17s}")
for h in (0.0001, 0.005, 0.01, 0.02, -0.02):
    exact = measures(t, pay, z + h)[0] / V - 1
    line = -D * h
    curve = line + C * h**2 / 2
    print(f"{100 * h:7.2f}{100 * exact:10.4f}{100 * line:10.4f}"
          f"{100 * curve:10.4f}{100 * (line - exact):13.4f}"
          f"{100 * (curve - exact):17.4f}")

# The same bond with a yield that is paid once a year
def price(y):
    return (pay / (1 + y) ** t).sum()

y = np.expm1(z)
slope = (price(y + 1e-6) - price(y - 1e-6)) / 2e-6
print(f"\nMacaulay duration:                {D:.4f} years")
print(f"Macaulay / (1 + y):               {D / (1 + y):.4f}")
print(f"-P'/P, measured on the yearly yield: {-slope / price(y):.4f}")
print(f"Convexity {C:.3f} = duration squared {D**2:.3f} "
      f"+ spread {C - D**2:.3f}")`,
};

const sensitivity: Cell = {
  id: "16.3/sensitivity",
  title: "A DV01 of zero, and four kinds of days",
  prints: ["short rates up less", "-614", "-178"],
  code: String.raw`import pandas as pd

def gain(n, move):
    """Gain on 100 million of the n-year bond. 'move' holds the changes of the
    2-, 10- and 30-year zero rates in basis points, straight lines between."""
    t, pay = bond(n)
    shift = np.interp(t, [2, 10, 30], move) / 10_000
    return face * (pay @ np.exp(-(z + shift) * t) - pay @ np.exp(-z * t))

# Short positions, in units of 100 million. Each book has a DV01 of zero.
a, b = DV01[10] / DV01[2], DV01[10] / DV01[30]
books = {
    "no hedge": (0, 0),
    "2-year": (a, 0),
    "30-year": (0, b),
    "half and half": (a / 2, b / 2),
}
days = {
    "all rates up 10": (10, 10, 10),
    "short rates up less": (2, 10, 14),
    "short rates up more": (16, 10, 6),
    "only the middle up": (4, 10, 4),
}
table = pd.DataFrame({
    book: {day: gain(10, move) - s * gain(2, move) - l * gain(30, move)
           for day, move in days.items()}
    for book, (s, l) in books.items()
})
print("Owner of 100 million of 10-year bonds. Gain in thousands,")
print("by the bonds sold as a hedge")
print((table / 1000).round(0).astype(int).to_string())`,
};

const fit: Cell = {
  id: "16.3/fit",
  title: "How much of a year does the hedge remove?",
  prints: ["SYNTHETIC", "no hedge", "from the first year"],
  code: String.raw`# SYNTHETIC days, not a real market: three kinds of moves of the curve
rng = np.random.default_rng(seed=163)
n = 500
level = 5.0 * rng.standard_normal(n)             # basis points a day
slope = 2.5 * rng.standard_normal(n)
hump = 1.0 * rng.standard_normal(n)
moves = (np.outer(level, [1, 1, 1]) + np.outer(slope, [-1, 0.2, 1])
         + np.outer(hump, [-0.5, 1, -0.5]) + 0.3 * rng.standard_normal((n, 3)))
G = np.array([[gain(k, m) for k in (2, 10, 30)] for m in moves]) / 1000

past, new = G[:250], G[250:]                     # two years of 250 days
pair, *_ = np.linalg.lstsq(past[:, [0, 2]], past[:, 1], rcond=None)
hedges = {
    "no hedge": (0, 0),
    "2-year, equal DV01": (a, 0),
    "30-year, equal DV01": (0, b),
    "half and half": (a / 2, b / 2),
    "from the first year": tuple(pair),
}
print("SYNTHETIC: gain of a day in the second year, thousands")
print(f"{'':22s}{'std. dev.':>10s}{'+/-':>6s}{'worst day':>11s}")
for name, (s, l) in hedges.items():
    left = new[:, 1] - s * new[:, 0] - l * new[:, 2]
    sd = left.std(ddof=1)
    print(f"{name:22s}{sd:10.0f}{sd / np.sqrt(2 * 249):6.0f}{left.min():11.0f}")
print("\nSold per 100 million, from the first year: "
      f"{100 * pair[0]:.0f} million 2-year, {100 * pair[1]:.0f} million 30-year")
print(f"Half and half:                              "
      f"{50 * a:.0f} million 2-year, {50 * b:.0f} million 30-year")`,
};

const exercise: Cell = {
  id: "16.3/exercise",
  title: "Your turn: dv01_by_date",
  code: String.raw`import numpy as np

def dv01_by_date(t, pay, z, face):
    """Money lost when the zero rate for one date rises by one basis point,
    one number for each payment date. t, pay and z are arrays, pay is per 1
    of face value, z is continuous."""
    raise NotImplementedError


t = np.array([1.0, 2.0, 10.0])
pay = np.array([0.05, 0.05, 1.05])
z = np.array([0.030, 0.032, 0.040])
print(dv01_by_date(t, pay, z, 1_000_000).round(1))`,
  check: String.raw`import numpy as np
t = np.array([0.5, 2.0, 5.0])
pay = np.array([0.02, 0.03, 1.03])
z = np.array([0.02, 0.03, 0.05])
want = 1e6 * 1e-4 * t * pay * np.exp(-z * t)
out = dv01_by_date(t, pay, z, 1_000_000)
expect(out is not None, "dv01_by_date gives nothing back. Does it end with a return line?")
expect(np.size(out) != 1, "One number for each date is asked for. You have added them up.")
expect(np.shape(out) == (3,), f"Three payment dates give three numbers. Yours has the shape {np.shape(out)}.")
out = np.asarray(out, dtype=float)
near = lambda x: np.allclose(out, x, rtol=2e-3)
expect(not near(-want), "The sizes are right, the sign is not. In this course the DV01 is positive for the owner of a bond: money lost when rates rise.")
expect(not near(want * 1e4), "This is the loss for a rise of 1.00, that is 100 points. One basis point is 0.0001.")
expect(not near(want * 100), "This is the loss for a rise of one point. One basis point is 0.0001.")
expect(not near(want / 1e6), "This is per 1 of face value. Multiply by the face value.")
expect(not near(1e2 * t * pay), "The payments are not discounted yet. Multiply each one by exp(-z t).")
expect(not near(1e2 * pay * np.exp(-z * t)), "The time is missing: a payment after t years loses t times as much per basis point.")
expect(near(want), f"For t = 0.5, 2, 5 the answer is {want.round(2)}. Yours is {out.round(2)}.")`,
  solution: String.raw`import numpy as np

def dv01_by_date(t, pay, z, face):
    """Money lost when the zero rate for one date rises by one basis point,
    one number for each payment date. t, pay and z are arrays, pay is per 1
    of face value, z is continuous."""
    worth = face * pay * np.exp(-z * t)      # value today of each payment
    return 0.0001 * t * worth                # d/dz exp(-z t) = -t exp(-z t)


t = np.array([1.0, 2.0, 10.0])
pay = np.array([0.05, 0.05, 1.05])
z = np.array([0.030, 0.032, 0.040])
print(dv01_by_date(t, pay, z, 1_000_000).round(1))`,
};

export const cells = { measures, check, sensitivity, fit, exercise };
