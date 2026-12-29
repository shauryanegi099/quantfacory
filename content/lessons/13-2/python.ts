import type { Cell } from "@/lib/python/types";

const looks: Cell = {
  id: "13.2/looks",
  title: "Carry the value back from look to look",
  prints: ["      1       10.451", "     12        9.572", "    252        8.911", "Watched all the time: 8.666"],
  code: String.raw`import numpy as np

S0, K, H, r, sigma, T = 100.0, 100.0, 90.0, 0.05, 0.20, 1.0


def watched(H, looks, side=1, sigma=sigma):
    """A call that dies if a look finds the share at H or beyond.
    side = 1: it lives above H. side = -1: it lives below H.
    The last look is at expiry. All averages are under Q."""
    dt = T / looks
    drift, spread = (r - sigma**2 / 2) * dt, sigma * np.sqrt(dt)
    dx = min(spread / 5, 0.004)
    h = np.log(H / S0)
    # Log prices at which the call is alive. The grid begins on the barrier.
    x = h + side * dx * np.arange(int((7 * sigma + abs(h)) / dx))
    area = np.full(len(x), dx)
    area[0] = dx / 2                       # only one side of this point is alive

    def chances(start):
        z = (x - np.reshape(start, (-1, 1)) - drift) / spread
        return np.exp(-z**2 / 2) / np.sqrt(2 * np.pi) / spread * area

    value = np.maximum(S0 * np.exp(x) - K, 0)              # at expiry
    onward = np.exp(-r * dt) * chances(x)
    for _ in range(looks - 1):
        value = onward @ value             # average over the next look
    return (np.exp(-r * dt) * chances(0.0) @ value).item()


print("  looks   price of the call that dies at 90")
for n in (1, 4, 12, 52, 252):
    print(f"{n:>7} {watched(H, n):>12.3f}")
print("Watched all the time: 8.666 (reference value of this site)")`,
};

const check: Cell = {
  id: "13.2/check",
  title: "The same contract, path by path",
  prints: ["10.442  0.117   10.451", "Touched 90 at some time: 54.8%", "All passed: True"],
  code: String.raw`rng = np.random.default_rng(seed=1320)
n, days = 60_000, 252
dt = T / days
step = sigma * np.sqrt(dt)
gap = np.full(n, np.log(S0 / H))           # log distance to the barrier
seen = np.zeros(n, bool)                   # a daily look found it below 90
unseen = np.ones(n)                        # chance of no touch at any moment
for _ in range(days):
    after = gap + (r - sigma**2 / 2) * dt + step * rng.standard_normal(n)
    both = (gap > 0) & (after > 0)
    # Lesson 6.6: a touch between two looks, when both are above the barrier
    hit = np.where(both, np.exp(-2 * gap * after / step**2), 1.0)
    unseen *= 1 - np.minimum(hit, 1)
    seen |= after <= 0
    gap = after

pay = np.exp(-r * T) * np.maximum(H * np.exp(gap) - K, 0)
rows = {
    "ordinary call": (pay, 10.4506),
    "out, watched all the time": (pay * unseen, 8.6655),
    "out, one look a day": (pay * ~seen, watched(H, days)),
    "in, watched all the time": (pay * (1 - unseen), 10.4506 - 8.6655),
}
good = True
print("contract                      simulated   ±      known   in SE")
for name, (x, known) in rows.items():
    se = x.std(ddof=1) / np.sqrt(n)
    z = (x.mean() - known) / se
    good &= abs(z) < 3
    print(f"{name:<28} {x.mean():>9.3f} {1.96 * se:>6.3f} {known:>8.3f} "
          f"{z:>+6.1f}")

print(f"Touched 90 at some time: {1 - unseen.mean():.1%} (55.1% by formula)")
print(f"Found below 90 by a daily look: {seen.mean():.1%}")
print("All passed:", bool(good))`,
};

const sensitivity: Cell = {
  id: "13.2/sensitivity",
  title: "Three calls, and what moves them",
  prints: ["volatility", "barrier 5 further away"],
  code: String.raw`import matplotlib.pyplot as plt


def plain(sigma=sigma):
    return watched(1.0, 1, sigma=sigma)       # a barrier at 1 never matters


def three(shift=0, looks=252, sigma=sigma):
    """Ordinary call, out at 90, out at 130. 'shift' moves both barriers
    away from the share."""
    return (plain(sigma), watched(90 - shift, looks, 1, sigma),
            watched(130 + shift, looks, -1, sigma))


print(f"{'change':<28}{'ordinary':>10}{'out at 90':>11}{'out at 130':>12}")
print(f"{'none':<28}{three()[0]:>10.2f}{three()[1]:>11.2f}{three()[2]:>12.2f}")
for name, change in (("volatility 15%", dict(sigma=0.15)),
                     ("volatility 25%", dict(sigma=0.25)),
                     ("barrier 5 further away", dict(shift=5)),
                     ("12 looks in place of 252", dict(looks=12))):
    a, b, c = three(**change)
    print(f"{name:<28}{a:>10.2f}{b:>11.2f}{c:>12.2f}")

fig, (left, right) = plt.subplots(1, 2, figsize=(9.5, 3.6))
vols = np.linspace(0.08, 0.40, 9)
prices = np.array([three(looks=26, sigma=v) for v in vols])
names = ("ordinary", "out at 90", "out at 130")
for y, name, color in zip(prices.T, names, ("C3", "C0", "C1")):
    left.plot(100 * vols, y, color=color, label=name)
left.set_xlabel("Volatility, %")
left.set_ylabel("Price (a look every two weeks)")
left.legend()

counts = np.array([1, 2, 4, 12, 52, 252])
for barrier, side, always, color in ((90, 1, 8.6655, "C0"),
                                     (130, -1, 3.3329, "C1")):
    right.plot(counts, [watched(barrier, m, side) for m in counts], "o-",
               color=color, label=f"out at {barrier}")
    right.axhline(always, color=color, linestyle="--")
right.set_xscale("log")
right.set_xlabel("Looks in the year (dashed: all the time)")
right.set_ylabel("Price")
right.legend()
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "13.2/fit",
  title: "From two years of closes to three prices",
  prints: ["SYNTHETIC", "volatility from closes"],
  code: String.raw`# SYNTHETIC closes, not a real market: 504 days. Quiet days with 17.5% a
# year, and now and then a sudden fall, about five a year.
maker = np.random.default_rng(seed=1329)


def daily_moves(shape, source):
    quiet = 0.175 / np.sqrt(252) * source.standard_normal(shape)
    fall = source.random(shape) < 5 / 252
    move = quiet + fall * (-0.03 + 0.03 * source.standard_normal(shape))
    return move + 0.03 * 5 / 252            # the falls are balanced on average


moves = daily_moves(504, maker)
measured = np.sqrt(252 * np.mean(moves**2))
kurtosis = np.mean(moves**4) / np.mean(moves**2)**2
error = 1.96 * measured * np.sqrt((kurtosis - 1) / 504) / 2     # lesson 14.1
low, high = measured - error, measured + error
print("SYNTHETIC closes of two years")
print(f"volatility from closes: {measured:.1%} ± {error:.1%}")
for name, price in (("ordinary call", plain),
                    ("out at 90", lambda v: watched(90, 252, 1, v)),
                    ("out at 130", lambda v: watched(130, 252, -1, v))):
    print(f"  {name:<14} {price(measured):>6.2f}   between {price(low):.2f} "
          f"and {price(high):.2f}")

# How far below 90 is the share when a close finds it there?
print("\nFirst close at 90 or lower   on average   worst 1 in 20 below")
for name, fake in (("one volatility", False), ("with sudden falls", True)):
    rng = np.random.default_rng(seed=1330)
    x = (daily_moves((20_000, 252), rng) if fake else
         measured / np.sqrt(252) * rng.standard_normal((20_000, 252)))
    x = np.cumsum(x - measured**2 / 504, axis=1) + np.log(S0)
    below = x <= np.log(H)
    first = below.argmax(axis=1)[below.any(axis=1)]
    price = np.exp(x[below.any(axis=1), first])
    print(f"{name:<28} {price.mean():>10.2f} {np.quantile(price, 0.05):>14.2f}")`,
};

const exercise: Cell = {
  id: "13.2/exercise",
  title: "Your turn: out_and_in",
  code: String.raw`import numpy as np


def out_and_in(paths, K, H, D):
    """paths holds one path per row. Its columns are today's price and then
    the prices at every look, the last one at expiry. H lies below today's
    price. D is the discount factor. Give back the prices of two calls with
    strike K: one dies if a look finds the share at H or lower, the other
    begins to live at such a look."""
    raise NotImplementedError


few = np.array([[100.0, 96.0, 104.0, 112.0],
                [100.0, 89.0, 97.0, 108.0],
                [100.0, 90.0, 95.0, 106.0],
                [100.0, 93.0, 88.0, 81.0]])
dies, begins = out_and_in(few, 100, 90, 0.95)
print(f"dies at 90: {dies:.3f}, begins at 90: {begins:.3f}")`,
  check: String.raw`import numpy as np
few = np.array([[100.0, 96.0, 104.0, 112.0], [100.0, 89.0, 97.0, 108.0], [100.0, 90.0, 95.0, 106.0], [100.0, 93.0, 88.0, 81.0]])
out = out_and_in(few, 100, 90, 0.95)
expect(out is not None, "out_and_in gives nothing back. Does it end with a return line?")
expect(np.size(out) == 2, "Give back two numbers: the price of the call that dies, and of the call that begins.")
a, b = [float(v) for v in out]
expect(not close(a, 0.95 * 26 / 4, 1e-9), "Paths 2 and 3 live here, and they were at 89 and at 90 on the way. Look at every price after today's, not only at the last one.")
expect(not close(a, 0.95 * 18 / 4, 1e-9), "The third path stands at exactly 90 at a look. That kills the call too.")
expect(not close(a, 3.0, 1e-9), "Discount the payments with D.")
expect(not close(a, 0.95 * 12, 1e-9), "Divide by the number of all paths, not only by those that are alive. A dead call pays 0, and that counts.")
expect(not (close(a, 3.325, 1e-9) and close(b, 2.85, 1e-9)), "The two prices are in the wrong order. The first one is for the call that dies.")
expect(close(a, 2.85, 1e-9), f"Only the first path pays: 12 / 4 x 0.95 = 2.85. Yours is {a:.4f}.")
expect(close(b, 3.325, 1e-9), f"Two paths were at 90 or lower and end above 100. They pay 8 and 6: 14 / 4 x 0.95 = 3.325. Yours is {b:.4f}.")
one = np.array([[100.0, 85.0, 130.0], [100.0, 101.0, 107.0], [100.0, 99.0, 98.0]])
a, b = [float(v) for v in out_and_in(one, 95, 88, 1.0)]
expect(close(a, 5.0, 1e-9), "Wrong with other numbers. Use K, H and D from the arguments, and count every look, also the first one after today.")
expect(close(b, 35 / 3, 1e-9), "The call that begins is wrong with other numbers. Out and in together must give the ordinary call.")`,
  solution: String.raw`import numpy as np


def out_and_in(paths, K, H, D):
    """Two calls with strike K: one dies at H, the other begins there."""
    pay = D * np.maximum(paths[:, -1] - K, 0)
    touched = (paths <= H).any(axis=1)          # at any look, also at H itself
    return np.mean(pay * ~touched), np.mean(pay * touched)


few = np.array([[100.0, 96.0, 104.0, 112.0],
                [100.0, 89.0, 97.0, 108.0],
                [100.0, 90.0, 95.0, 106.0],
                [100.0, 93.0, 88.0, 81.0]])
dies, begins = out_and_in(few, 100, 90, 0.95)
print(f"dies at 90: {dies:.3f}, begins at 90: {begins:.3f}")`,
};

export const cells = { looks, check, sensitivity, fit, exercise };
