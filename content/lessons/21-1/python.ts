import type { Cell } from "@/lib/python/types";

const trips: Cell = {
  id: "21.1/trips",
  title: "Count the trips",
  prints: ["along the rows      48", "down the columns   384", "8.0 times"],
  code: String.raw`import numpy as np
from collections import OrderedDict

def count_trips(places, line=8, room=4):
    """How often is a line of memory fetched, if the numbers at these places
    are read in this order? 'room' lines fit close to the processor."""
    near = OrderedDict()                  # lines close by, oldest use first
    trips = 0
    for place in places:
        tag = int(place) // line          # the line that holds this number
        if tag in near:
            near.move_to_end(tag)         # used just now, so it is the newest
        else:
            trips += 1
            near[tag] = True
            if len(near) > room:
                near.popitem(last=False)  # the oldest has to go
    return trips

def orders(rows, cols):
    """The places of a table in memory, in two reading orders."""
    place = np.arange(rows * cols).reshape(rows, cols)
    return place.ravel(), place.T.ravel()     # along the rows, down the columns

along, down = orders(16, 24)
k_along, k_down = count_trips(along), count_trips(down)
print(f"Numbers to read    {along.size:4}")
print(f"along the rows    {k_along:4} trips")
print(f"down the columns  {k_down:4} trips, {k_down / k_along:.1f} times as many")

a, b = 1.0, 10.0       # an example: 1 ns to add a number, 10 ns for a trip
for name, k in (("along the rows", k_along), ("down the columns", k_down)):
    print(f"{name:17} {a * along.size + b * k:6,.0f} ns")`,
};

const check: Cell = {
  id: "21.1/check",
  title: "Against the theorem, and against doing nothing clever",
  prints: ["All agree: True", "one place short"],
  code: String.raw`def by_theorem(rows, cols, line, room):
    """Trips along the rows and down the columns. cols is a multiple of line."""
    n = rows * cols
    return n // line, (n // line if rows <= room else n)

good = True
print(" rows cols line room    rows: counted theorem   columns: counted theorem")
for rows, cols, line, room in [(16, 24, 8, 4), (16, 24, 8, 16), (16, 24, 8, 15),
                               (50, 64, 16, 32), (7, 40, 4, 7), (1, 80, 8, 1)]:
    counted = [count_trips(p, line, room) for p in orders(rows, cols)]
    exact = by_theorem(rows, cols, line, room)
    good = good and tuple(counted) == exact
    print(f"{rows:5}{cols:5}{line:5}{room:5}{counted[0]:17}{exact[0]:8}"
          f"{counted[1]:19}{exact[1]:8}")
print("All agree:", good)
print("Rows two and three: one place short of 16, and everything is lost.")`,
};

const sensitivity: Cell = {
  id: "21.1/sensitivity",
  title: "Where is the cliff?",
  prints: ["rows in the table", "lines that fit", "numbers in a line"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

base = {"rows": 64, "cols": 64, "line": 8, "room": 32}
ranges = {
    "rows in the table": ("rows", [8, 16, 24, 32, 33, 40, 64, 96]),
    "lines that fit": ("room", [8, 16, 32, 48, 63, 64, 80, 96]),
    "numbers in a line": ("line", [1, 2, 4, 8, 16, 32]),
}

def trips_per_number(**change):
    s = base | change
    return [count_trips(p, s["line"], s["room"]) / (s["rows"] * s["cols"])
            for p in orders(s["rows"], s["cols"])]

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    y = np.array([trips_per_number(**{key: v}) for v in values])
    ax.plot(values, y[:, 0], "C0o-", markersize=4, label="along the rows")
    ax.plot(values, y[:, 1], "C1o-", markersize=4, label="down the columns")
    ax.set_xlabel(name)
    low, high = y.min(axis=0), y.max(axis=0)
    rows.append([name, low[0], high[0], low[1], high[1]])
axes[0].set_ylabel("Trips for each number read")
axes[0].legend(fontsize=8)
plt.tight_layout()
plt.show()

columns = ["input", "rows: least", "most", "columns: least", "most "]
pd.DataFrame(rows, columns=columns).round(3)`,
};

const fit: Cell = {
  id: "21.1/fit",
  title: "Measure the price of a trip",
  prints: ["SYNTHETIC", "a trip", "shuffled"],
  code: String.raw`maker = np.random.default_rng(seed=211)

# SYNTHETIC timings of 60 loops, not a real computer. The truth: 1 ns for each
# number, 6 ns for a trip, but 14 ns if the next line cannot be foreseen.
runs = []
for i in range(60):
    rows, cols = int(maker.integers(20, 90)), 8 * int(maker.integers(3, 10))
    along, down = orders(rows, cols)
    kind = ("rows", "columns", "shuffled")[i % 3]
    places = {"rows": along, "columns": down,
              "shuffled": maker.permutation(along)}[kind]
    k = count_trips(places, room=16)
    time = 1.0 * along.size + (14.0 if kind == "shuffled" else 6.0) * k
    runs.append((kind, along.size, k, time * maker.normal(1, 0.03)))
print("SYNTHETIC: 60 timed loops, 20 in each reading order")

kind = np.array([r[0] for r in runs])
reads, k, time = np.array([r[1:] for r in runs], dtype=float).T

def measure(use):
    """Least squares for time = a * reads + b * trips, on the chosen runs."""
    X = np.column_stack([reads, k])[use]
    (a, b), *_ = np.linalg.lstsq(X, time[use], rcond=None)
    miss = time[use] - X @ (a, b)
    cov = miss @ miss / (use.sum() - 2) * np.linalg.inv(X.T @ X)
    return a, b, 1.96 * np.sqrt(np.diag(cov))

everything = np.ones(len(runs), bool)
a, b, half = measure(everything)
print(f"All runs:  a number {a:5.2f} ± {half[0]:.2f} ns,  "
      f"a trip {b:5.2f} ± {half[1]:.2f} ns")
for name in ("rows", "columns", "shuffled"):
    gap = (time / (a * reads + b * k) - 1)[kind == name].mean()
    print(f"   {name:9} measured time against the fitted time {gap:+7.1%}")

a, b, half = measure(kind != "shuffled")
print(f"In order:  a number {a:5.2f} ± {half[0]:.2f} ns,  "
      f"a trip {b:5.2f} ± {half[1]:.2f} ns")`,
};

const stored: Cell = {
  id: "21.1/stored",
  title: "Your turn: stored",
  code: String.raw`import numpy as np

def stored(value, bits=32):
    """What a signed whole-number type with so many bits
    keeps of 'value'."""
    raise NotImplementedError


for lots in (1_145, 1_146, 3_000):
    print(f"{lots:5,} lots: {stored(lots * 75 * 25_000):>14,}")`,
  check: String.raw`cases = [0, 5, -5, 2**31 - 1, 2**31, -2**31, -2**31 - 1, 2_250_000_000, 5_625_000_000, 2**32]
truth = [0, 5, -5, 2**31 - 1, -2**31, -2**31, 2**31 - 1, -2_044_967_296, 1_330_032_704, 0]
out = stored(5)
expect(out is not None, "stored gives nothing back. Does it end with a return line?")
expect(stored(5) == 5, f"5 fits into 32 bits, so it should come back as 5. Yours gives {stored(5)}.")
expect(stored(-5) == -5, f"-5 fits too. Yours gives {stored(-5)}. A negative number that fits must stay as it is.")
expect(stored(2**31) != 2**31, "2,147,483,648 does not fit. The largest number is one less.")
expect(stored(2**31) != 0, "With a sign, the dial does not start again at 0. The largest number is followed by the smallest one.")
expect(stored(2**31) == -2**31, f"One more than the largest number is the smallest one, -2,147,483,648. Yours gives {stored(2**31)}.")
for x, y in zip(cases, truth):
    expect(stored(x) == y, f"For {x:,} the dial shows {y:,}. Yours gives {stored(x):,}.")
expect(stored(200, bits=8) == -56, f"With 8 bits the dial has 256 places, and 200 is kept as -56. Yours gives {stored(200, bits=8)}. Does your function use 'bits'?")`,
  solution: String.raw`import numpy as np

def stored(value, bits=32):
    """What a signed whole-number type with so many bits
    keeps of 'value'."""
    places = 2**bits                      # places on the dial
    half = places // 2
    return (value + half) % places - half


for lots in (1_145, 1_146, 3_000):
    print(f"{lots:5,} lots: {stored(lots * 75 * 25_000):>14,}")

# NumPy's 32-bit numbers are the same dial
x = np.array([1_146, 3_000], dtype=np.int32)
x = x * np.int32(75 * 25_000)
print("NumPy keeps:", x)`,
};

export const cells = { trips, check, sensitivity, fit, stored };
