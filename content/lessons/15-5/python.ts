import type { Cell } from "@/lib/python/types";

const learn: Cell = {
  id: "15.5/learn",
  title: "Learn a rule from paths, then use it on new ones",
  prints: ["on the paths it was learned from", "on new paths", "5."],
  code: String.raw`import numpy as np

K, r, sigma, T = 100.0, 0.05, 0.20, 1.0


def futures(rng, n, dates, S0=100.0, r=r):
    """n paths under Q, one in each row, at the dates T/dates, ..., T."""
    dt = T / dates
    z = rng.standard_normal((n, dates))
    steps = (r - sigma**2 / 2) * dt + sigma * np.sqrt(dt) * z
    return S0 * np.exp(steps.cumsum(axis=1))


def powers(S, degree=3):
    """For date k: the columns 1, x, x^2, ... of x = S/K."""
    return lambda k: np.vander(S[:, k] / K, degree + 1, increasing=True)


def learn(pay, functions, D, in_money=True, carry="money"):
    """Work backward from the last date.
    pay: what using the option brings, one row per path, one column per date.
    functions(k): the columns of the regression at date k.
    D: discount factor from one date to the next.
    Gives the money of each path, seen from today, and a curve per date."""
    n, dates = pay.shape
    money = pay[:, -1]
    curves = [None] * dates
    for k in range(dates - 2, -1, -1):
        money = D * money                       # seen from date k
        now, A = pay[:, k], functions(k)
        ask = now > 0 if in_money else np.full(n, True)
        if ask.sum() < 2 * A.shape[1]:          # too few to learn from: wait
            continue
        curves[k] = np.linalg.lstsq(A[ask], money[ask], rcond=None)[0]
        wait = A @ curves[k]
        if carry == "money":                    # the curve only decides
            act = (now > 0) & (now >= wait)
            money = np.where(act, now, money)
        else:                                   # the curve is the value
            money = np.where(ask, np.maximum(now, wait), money)
    return D * money, curves


def follow(pay, functions, curves, D):
    """The money that the rule brings on paths it has never seen."""
    n, dates = pay.shape
    money, holds = np.zeros(n), np.full(n, True)
    for k in range(dates):
        now, act = pay[:, k], holds
        if k < dates - 1:
            if curves[k] is None:
                continue
            act = holds & (now > 0) & (now >= functions(k) @ curves[k])
        money[act] = D ** (k + 1) * now[act]
        holds = holds & ~act
    return money


def report(name, money):
    error = money.std(ddof=1) / np.sqrt(len(money))
    print(f"{name:34}{money.mean():7.3f} +- {1.96 * error:.3f}")


rng = np.random.default_rng(seed=155)
dates, n = 50, 50_000
D = np.exp(-r * T / dates)
S = futures(rng, n, dates)
pay = np.maximum(K - S, 0)
money, curves = learn(pay, powers(S), D)
report("on the paths it was learned from", money)

new = futures(rng, n, dates)
new_pay = np.maximum(K - new, 0)
fresh = follow(new_pay, powers(new), curves, D)
report("on new paths", fresh)
report("same new paths, used at the end", np.exp(-r * T) * new_pay[:, -1])`,
};

const check: Cell = {
  id: "15.5/check",
  title: "Against a tree, and both biases",
  prints: ["4.478", "6.078", "6.032", "All passed: True"],
  code: String.raw`def tree(dates, S0=100.0, r=r, per=40):
    """The same put on a tree with 40 steps between two dates."""
    N = dates * per
    dt = T / N
    u = np.exp(sigma * np.sqrt(dt))
    p = (np.exp(r * dt) - 1 / u) / (u - 1 / u)
    V = np.maximum(K0 - S0 * u ** (2.0 * np.arange(N + 1) - N), 0)
    for k in range(N - 1, -1, -1):
        V = np.exp(-r * dt) * (p * V[1:] + (1 - p) * V[:-1])
        if k > 0 and k % per == 0:
            V = np.maximum(V, K0 - S0 * u ** (2.0 * np.arange(k + 1) - k))
    return V[0]


rng = np.random.default_rng(seed=1551)
good = True
print("50 dates         tree   new paths   error  standard error")
for S0, K0, rate in ((36, 40, 0.06), (100, 100, 0.05)):
    d = np.exp(-rate * T / 50)
    X = futures(rng, 50_000, 50, S0, rate)
    rule = learn(np.maximum(K0 - X, 0), powers(X), d)[1]
    Y = futures(rng, 100_000, 50, S0, rate)
    got = follow(np.maximum(K0 - Y, 0), powers(Y), rule, d)
    se, exact = got.std() / 100_000**0.5, tree(50, S0, rate)
    print(f"share {S0:3}, strike {K0:3}{exact:6.3f}{got.mean():11.3f}"
          f"{got.mean() - exact:+9.3f}{se:13.3f}")
    good &= abs(got.mean() - exact) < 3 * se + 0.03

K0 = 100
exact = tree(10)
d = np.exp(-r * T / 10)
print(f"\n10 dates, tree {exact:.3f}. Many runs with few paths each:")
print("paths  runs   same paths   new paths")
for n in (50, 200, 800, 3200):
    runs, same, new = 25_600 // n, [], []
    X = futures(rng, n, 10)
    for _ in range(runs):
        money, rule = learn(np.maximum(K - X, 0), powers(X, 2), d)
        same.append(money.mean())
        X = futures(rng, n, 10)                 # new now, learned from next
        new.append(follow(np.maximum(K - X, 0), powers(X, 2), rule, d).mean())
    print(f"{n:5}{runs:6}{np.mean(same):13.2f}{np.mean(new):12.2f}")
    if n == 50:
        good &= np.mean(same) > exact + 0.5 and np.mean(new) < exact - 0.2
print("All passed:", bool(good))`,
};

const sensitivity: Cell = {
  id: "15.5/sensitivity",
  title: "What does the price depend on?",
  prints: ["in the money", "all paths"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=1552)
S = futures(rng, 40_000, 50)
pay, D = np.maximum(K - S, 0), np.exp(-r * T / 50)
print("50 dates, tree 6.078      money carried back    curve carried back")
print("highest power            in the money  all paths    all paths")
for degree in (1, 2, 3, 5):
    row = [learn(pay, powers(S, degree), D, *how)[0].mean() for how in
           ((True, "money"), (False, "money"), (False, "curve"))]
    print(f"{degree:9}{row[0]:23.3f}{row[1]:13.3f}{row[2]:13.3f}")

print("\nPower 2, all paths. dates   money   curve")
count = [2, 5, 10, 25, 50]
lines = []
for m in count:
    X = futures(rng, 40_000, m)
    p, d = np.maximum(K - X, 0), np.exp(-r * T / m)
    lines.append([learn(p, powers(X, 2), d, False, c)[0].mean()
                  for c in ("money", "curve")])
    print(f"{m:25}{lines[-1][0]:8.2f}{lines[-1][1]:8.2f}")

fig, ax = plt.subplots()
money, curve = np.transpose(lines)
ax.plot(count, curve, "o-", color="C1", label="the curve is carried back")
ax.plot(count, money, "o-", color="C0", label="the money of the path")
ax.plot(count, [5.84, 5.98, 6.03, 6.07, 6.08], "--", color="C2", label="tree")
ax.set_xlabel("Dates on which the put can be used")
ax.set_ylabel("Price")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "15.5/fit",
  title: "The worse of two shares, from a history",
  prints: ["SYNTHETIC", "correlation"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC: two years of two shares, true volatilities 20% and 30%,
# true correlation 0.5
maker = np.random.default_rng(seed=1553)
z = maker.standard_normal((504, 2))
z[:, 1] = 0.5 * z[:, 0] + np.sqrt(0.75) * z[:, 1]
returns = 0.0003 + np.array([0.2, 0.3]) / np.sqrt(252) * z

vol = returns.std(axis=0, ddof=1) * np.sqrt(252)
rho = np.corrcoef(returns.T)[0, 1]
wide = np.array([*vol / np.sqrt(2 * 504), (1 - rho**2) / np.sqrt(504)])
print("SYNTHETIC shares")
for name, v, w in zip(("volatility 1", "volatility 2", "correlation"),
                      (*vol, rho), wide):
    print(f"  {name:14}{v:.3f} +- {1.96 * w:.3f}")

m, n = 12, 40_000
D = np.exp(-r * T / m)


def two(rng, a, b, rho):
    """Both shares at each month end, under Q."""
    x = rng.standard_normal((2, n, m))
    x[1] = rho * x[0] + np.sqrt(1 - rho**2) * x[1]
    dt = T / m
    return [100 * np.exp(((r - s**2 / 2) * dt + s * np.sqrt(dt) * e)
                         .cumsum(axis=1)) for s, e in zip((a, b), x)]


def price(a, b, rho):
    """Learn on one set of paths, price on another."""
    rng = np.random.default_rng(seed=1554)
    out = []
    for step in ("learn", "use"):
        A, B = two(rng, a, b, rho)
        pay = np.maximum(K - np.minimum(A, B), 0)

        def six(k):
            x, y = A[:, k] / K, B[:, k] / K
            return np.column_stack([x**0, x, y, x * x, x * y, y * y])
        if step == "learn":
            curves = learn(pay, six, D)[1]
    money = follow(pay, six, curves, D)
    return money.mean(), 1.96 * money.std() / n**0.5, A, B, six, curves, pay


mid, luck, A, B, six, curves, pay = price(*vol, rho)
print(f"\nPrice {mid:.2f}, luck of the paths +- {luck:.2f}")
total = 0
for i, name in enumerate(("volatility 1", "volatility 2", "correlation")):
    moved = [*vol, rho]
    moved[i] += 1.96 * wide[i]
    change = price(*moved)[0] - mid
    total += change**2
    print(f"  {name:14}at the upper end: {change:+.2f}")
print(f"All three together +- {total**0.5:.2f}")
print(f"With the true inputs {price(0.2, 0.3, 0.5)[0]:.2f}, tree 11.93")

k = 5
some = np.flatnonzero(pay[:, k] > 0)[:4000]
act = pay[some, k] >= six(k)[some] @ curves[k]
fig, ax = plt.subplots()
for on, color, name in ((~act, "C0", "wait"), (act, "C1", "use it")):
    ax.plot(A[some, k][on], B[some, k][on], ".", ms=3, color=color, label=name)
ax.set_xlabel("Share 1 after six months")
ax.set_ylabel("Share 2 after six months")
ax.legend(markerscale=4)
plt.show()`,
};

const first: Cell = {
  id: "15.5/first",
  title: "Your turn: cross_price",
  code: String.raw`import numpy as np


def cross_price(S, learn, follow):
    """S: paths, one in each row.
    learn(paths) gives a rule. follow(paths, rule) gives the money that the
    rule brings on each of these paths.
    Use every path twice, once to learn from and once to be paid on, but no
    path may be paid under a rule that it helped to make.
    Give back the average over all paths."""
    raise NotImplementedError


# a tiny example: two dates, strike 100, no interest
def learn(paths):
    """Use the put at date 1 below which price? Try some, keep the best."""
    levels = np.arange(60, 101, 2.0)
    return levels[np.argmax([follow(paths, x).mean() for x in levels])]


def follow(paths, level):
    now, end = np.maximum(100 - paths, 0).T
    return np.where(paths[:, 0] < level, now, end)


rng = np.random.default_rng(seed=1555)
results = []
for _ in range(2000):
    S = 100 * np.exp(np.cumsum(0.2 * rng.standard_normal((20, 2)) - 0.02, axis=1))
    results.append([follow(S, learn(S)).mean(), cross_price(S, learn, follow)])
same, crossed = np.mean(results, axis=0)
print(f"20 paths, 2,000 times: same paths {same:.2f}, crossed {crossed:.2f}")
print("Exact price, since waiting never costs anything here: 11.25")`,
  check: String.raw`import numpy as np
seen = []
def spy_learn(p):
    p = np.asarray(p)
    seen.append(("learn", set(p[:, 0].tolist())))
    return len(seen) - 1
def spy_follow(p, rule):
    p = np.asarray(p)
    seen.append(("follow", set(p[:, 0].tolist()), rule))
    return p[:, 1] * 1.0
S = np.column_stack([np.arange(10.0), np.arange(10.0) ** 2])
out = cross_price(S, spy_learn, spy_follow)
expect(out is not None, "The function gives back nothing.")
expect(np.size(out) == 1, "Give back one number, the average over all paths.")
paid = [x for x in seen if x[0] == "follow"]
expect(len(paid) > 0, "Nobody was paid. Use follow(paths, rule).")
for _, rows, rule in paid:
    expect(isinstance(rule, (int, np.integer)), "The second argument of follow must be a rule that came from learn.")
    expect(not (rows & seen[rule][1]), "Some paths are paid under a rule that they helped to make. Learn on one half and pay on the other.")
all_paid = set().union(*[x[1] for x in paid])
expect(len(all_paid) == 10, "Not every path is paid. When the first half has taught the second, change the roles.")
expect(close(float(out), 28.5, 1e-9), f"The rules are right, the average is not. For this test it is 28.5, yours is {float(out):.3f}. Is each path counted once?")
seen.clear()
odd = np.column_stack([np.arange(7.0), np.arange(7.0) ** 2])
out = cross_price(odd, spy_learn, spy_follow)
expect(close(float(out), 13, 1e-9), "Wrong for 7 paths. The halves then have different sizes, so average over the paths and not over the two halves.")`,
  solution: String.raw`import numpy as np


def cross_price(S, learn, follow):
    """Each half is paid under the rule of the other half."""
    half = len(S) // 2
    a, b = S[:half], S[half:]
    money = np.concatenate([follow(b, learn(a)), follow(a, learn(b))])
    return money.mean()


# a tiny example: two dates, strike 100, no interest
def learn(paths):
    """Use the put at date 1 below which price? Try some, keep the best."""
    levels = np.arange(60, 101, 2.0)
    return levels[np.argmax([follow(paths, x).mean() for x in levels])]


def follow(paths, level):
    now, end = np.maximum(100 - paths, 0).T
    return np.where(paths[:, 0] < level, now, end)


rng = np.random.default_rng(seed=1555)
results = []
for _ in range(2000):
    S = 100 * np.exp(np.cumsum(0.2 * rng.standard_normal((20, 2)) - 0.02, axis=1))
    results.append([follow(S, learn(S)).mean(), cross_price(S, learn, follow)])
same, crossed = np.mean(results, axis=0)
print(f"20 paths, 2,000 times: same paths {same:.2f}, crossed {crossed:.2f}")
print("Exact price, since waiting never costs anything here: 11.25")`,
};

export const cells = { learn, check, sensitivity, fit, first };
