import type { Cell } from "@/lib/python/types";

const convergence: Cell = {
  id: "21.4/convergence",
  title: "Does the error shrink as it should?",
  prints: ["ratio"],
  code: String.raw`import numpy as np

# The slope of f(x) = exp(x) * sin(x) at x = 1, which we know exactly
f = lambda x: np.exp(x) * np.sin(x)
exact = np.exp(1) * (np.sin(1) + np.cos(1))

def slope(f, x, h):
    return (f(x + h) - f(x - h)) / (2 * h)

def slope_wrong(f, x, h):                      # one sign too few
    return (f(x + h) - f(x)) / h

print("   step h     error    ratio     error of the wrong one    ratio")
before = None
for h in 0.4 / 2.0**np.arange(6):
    now = abs(slope(f, 1, h) - exact), abs(slope_wrong(f, 1, h) - exact)
    ratio = ["", ""] if before is None else [f"{b / n:.2f}"
                                             for b, n in zip(before, now)]
    print(f"{h:9.4f}{now[0]:10.6f}{ratio[0]:>9}{now[1]:23.6f}{ratio[1]:>12}")
    before = now`,
};

const manifest: Cell = {
  id: "21.4/manifest",
  title: "A result that carries its papers",
  prints: ["data", "one digit changed", "another seed"],
  code: String.raw`import hashlib
import platform
import numpy as np

# SYNTHETIC file. The real one would lie outside git
FILE = """day,gain
1,0.4
2,-0.9
3,1.1
4,0.2
5,-0.3
6,0.8
"""

def fingerprint(text):
    return hashlib.sha256(text.encode()).hexdigest()[:12]

def analysis(text, seed):
    """Average gain, with a range from 5,000 drawings with replacement."""
    gains = np.array([float(line.split(",")[1])
                      for line in text.strip().split("\n")[1:]])
    rng = np.random.default_rng(seed)
    means = rng.choice(gains, size=(5000, len(gains))).mean(axis=1)
    low, high = np.quantile(means, [0.025, 0.975])
    return f"{gains.mean():.3f}, from {low:.3f} to {high:.3f}"

def report(name, text, seed):
    print(f"{name}\n  data {fingerprint(text)}  seed {seed}  "
          f"Python {platform.python_version()}  NumPy {np.__version__}\n"
          f"  result {analysis(text, seed)}")

report("first run", FILE, 7)
report("again", FILE, 7)
report("one digit changed", FILE.replace("1.1", "1.7"), 7)
report("another seed", FILE, 8)`,
};

const price: Cell = {
  id: "21.4/price",
  title: "A function worth testing",
  prints: ["reference case"],
  code: String.raw`import numpy as np
import pandas as pd

SOURCE = '''
def price(S, K, r, vol, T, points=4001, wide=8):
    """A call, as an average over a grid of bell-shaped outcomes."""
    z = np.linspace(-wide, wide, points)
    weight = np.exp(-z**2 / 2)
    weight /= weight.sum()
    drift = (r - vol**2 / 2) * T
    spread = vol * np.sqrt(T)
    end = S * np.exp(drift + spread * z)
    payoff = np.maximum(end - K, 0)
    mean = np.sum(weight * payoff)
    return np.exp(-r * T) * mean
'''

def build(source):
    """Turn a text into a function, so that we can plant mistakes in it."""
    room = {"np": np}
    exec(source, room)
    return room["price"]

price = build(SOURCE)
print(f"reference case: {price(100, 100, 0.05, 0.20, 1):.4f}")`,
};

const suite: Cell = {
  id: "21.4/suite",
  title: "Eight mistakes against six tests",
  prints: ["the right function passes", "mistakes found"],
  code: String.raw`def near(a, b, tolerance=0.01):
    return abs(a - b) < tolerance

# 10.4506 and 3.5999 come from a tree with 4,000 steps, a different method
TESTS = {
    "known value": lambda p: near(p(100, 100, 0.05, 0.20, 1), 10.4506),
    "strike 0": lambda p: near(p(100, 1e-9, 0.05, 0.20, 2), 100),
    "scale": lambda p: near(p(200, 220, 0.03, 0.35, 0.5),
                            2 * p(100, 110, 0.03, 0.35, 0.5)),
    "more vol": lambda p: (p(100, 110, 0.03, 0.40, 0.5)
                           > p(100, 110, 0.03, 0.30, 0.5) + 0.01),
    "no vol": lambda p: near(p(120, 100, 0.05, 1e-6, 2),
                             120 - 100 * np.exp(-0.10)),
    "second value": lambda p: near(p(100, 110, 0.03, 0.35, 0.25), 3.5999),
}

# Each mistake changes one piece of the text
MISTAKES = {
    "drift term forgotten": ("(r - vol**2 / 2) * T", "r * T"),
    "not discounted": ("np.exp(-r * T) * mean", "mean"),
    "put in place of call": ("end - K", "K - end"),
    "grid too narrow": ("-wide, wide", "-2.5, 2.5"),
    "T in place of its root": ("np.sqrt(T)", "T"),
    "discounted for one year": ("np.exp(-r * T)", "np.exp(-r)"),
    "volatility typed in": ('"""A call', 'vol = 0.20\n    """A call'),
    "S and K swapped": ("(S, K, r", "(K, S, r"),
}

print("the right function passes:", all(t(price) for t in TESTS.values()))
rows = {}
for name, (old, new) in MISTAKES.items():
    assert old in SOURCE                  # was a mistake really planted?
    broken = build(SOURCE.replace(old, new))
    rows[name] = ["" if test(broken) else "red" for test in TESTS.values()]
table = pd.DataFrame(rows, index=list(TESTS)).T
red = table == "red"
print("mistakes found by the first test:", int(red["known value"].sum()),
      " by all six:", int(red.any(axis=1).sum()))
table`,
};

const sensitivity: Cell = {
  id: "21.4/sensitivity",
  title: "How far may a simulated value lie away?",
  prints: ["limit", "nights with a false alarm"],
  code: String.raw`import numpy as np

import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=6)
nights, tests = 4000, 85
z = rng.standard_normal((nights, tests))           # nothing is wrong here
wrong = 5.0                                        # one mistake, in errors
limits = np.arange(1.5, 6.01, 0.25)

false_alarm = [np.mean((np.abs(z) > c).any(axis=1)) for c in limits]
found = [np.mean(np.abs(z[:, 0] + wrong) > c) for c in limits]

print("85 tests. One real mistake would move its result by 5 errors")
print(" limit   nights with a false alarm   nights that find the mistake")
for c, a, b in zip(limits, false_alarm, found):
    if c in (2, 3, 4, 5):
        print(f"{c:6.1f}{a:22.1%}{b:30.1%}")

fig, ax = plt.subplots()
ax.plot(limits, 100 * np.array(false_alarm), color="C1", label="false alarm")
ax.plot(limits, 100 * np.array(found), color="C0", label="mistake found")
ax.set(xlabel="Limit, in standard errors", ylabel="Nights, %")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "21.4/fit",
  title: "How many mistakes has nobody seen?",
  prints: ["SYNTHETIC", "estimate", "really there"],
  code: String.raw`import numpy as np

rng = np.random.default_rng(seed=17)

def two_readers(rng, ease_a, ease_b):
    """Which mistakes does each reader find? One chance for each mistake."""
    return rng.random(len(ease_a)) < ease_a, rng.random(len(ease_b)) < ease_b

def estimate(a, b):
    """B finds the share both / a of A's mistakes, so B finds that of all."""
    both = np.sum(a & b)
    return np.sum(a) * np.sum(b) / both if both else np.inf

# SYNTHETIC review of a program with 40 mistakes. 25 are easy to see (70%),
# and 15 are hard to see (10%), for both readers
ease = np.r_[np.full(25, 0.7), np.full(15, 0.1)]
a, b = two_readers(rng, ease, ease)
total = estimate(a, b)
seen = np.sum(a | b)
print(f"SYNTHETIC: reader A finds {a.sum()}, reader B {b.sum()}, "
      f"both find {np.sum(a & b)}")

# How sure is that? Repeat the review with the numbers that we have fitted
size = int(round(total))
rate_a, rate_b = a.sum() / size, b.sum() / size
again = [estimate(*two_readers(rng, np.full(size, rate_a), np.full(size, rate_b)))
         for _ in range(4000)]
low, high = np.quantile(again, [0.025, 0.975])
print(f"estimate: {total:.1f} mistakes, "
      f"95% of repeats from {low:.0f} to {high:.0f}")
print(f"so about {total - seen:.0f} would be left after the {seen} seen ones")
print(f"really there: {len(ease)}, so {len(ease) - seen} are left")`,
};

const halving: Cell = {
  id: "21.4/halving",
  title: "Your turn: find the evening",
  code: String.raw`def first_bad(is_bad, n):
    """Versions 1 to n. Version n is bad. Once bad, always bad.
    Return the first bad version. Ask is_bad(k) rarely."""
    raise NotImplementedError

looks = []

def is_bad(k):
    looks.append(k)
    return k >= 41         # the stitch went wrong on evening 41

print("first bad version:", first_bad(is_bad, 60))
print("looked at:", looks)`,
  check: String.raw`import math as _m
expect(first_bad(lambda k: k >= 2, 3) is not None, "first_bad gives nothing back. Does it end with a return line?")
for _n in (1, 2, 3, 7, 60, 64, 1000):
    for _bad in sorted({1, 2, _n // 2, _n // 2 + 1, _n - 1, _n}):
        if not 1 <= _bad <= _n:
            continue
        _asked = []
        def _is(k):
            _asked.append(k)
            assert 1 <= k <= _n, "There is no version with that number."
            assert len(_asked) <= 5000, "Too many looks. Does the range really get smaller each time?"
            return k >= _bad
        _got = first_bad(_is, _n)
        expect(_got == _bad, f"With {_n} versions and the first bad one at {_bad}, you return {_got}.")
        expect(len(_asked) <= _m.ceil(_m.log2(_n)) if _n > 1 else len(_asked) == 0,
               f"With {_n} versions you looked {len(_asked)} times. Halving needs at most {_m.ceil(_m.log2(_n))}.")`,
  solution: String.raw`def first_bad(is_bad, n):
    low, high = 1, n         # the first bad one is in low..high
    while low < high:
        middle = (low + high) // 2
        if is_bad(middle):
            high = middle    # it is this one or an earlier one
        else:
            low = middle + 1          # it comes later
    return low

looks = []

def is_bad(k):
    looks.append(k)
    return k >= 41

print("first bad version:", first_bad(is_bad, 60))
print("looked at:", looks)`,
};

export const cells = { convergence, manifest, price, suite, sensitivity, fit, halving };
