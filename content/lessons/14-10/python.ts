import type { Cell } from "@/lib/python/types";

const strip: Cell = {
  id: "14.10/strip",
  title: "A price list, and the variance in it",
  prints: ["true expected variance  0.02304", "the strip finds         0.02306"],
  code: String.raw`import numpy as np

F, T, D = 25_000, 30 / 365, 0.9947
# A law that we choose, under Q: a calm month in 80% of the cases,
# a wild one in 20%. The volatility stays the same within a month.
weights, vols = [0.8, 0.2], [0.12, 0.24]
fair = sum(w * v**2 for w, v in zip(weights, vols))

z = np.linspace(-8, 8, 2001)
bell = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)

def average(payoff):
    """Average of payoff(price at expiry) over the law."""
    total = 0
    for w, v in zip(weights, vols):
        end = F * np.exp(-v**2 * T / 2 + v * np.sqrt(T) * z)
        total += w * np.trapezoid(payoff(end) * bell, z)
    return total

def quote(K):
    """The option that is out of the money: put below F, call above."""
    if K < F:
        return D * average(lambda end: np.maximum(K - end, 0))
    return D * average(lambda end: np.maximum(end - K, 0))

def strip(strikes, prices):
    """Variance per year from one price at each strike."""
    width = np.gradient(strikes)            # half the way to each neighbour
    cost = np.sum(width * prices / strikes**2)
    return 2 / (T * D) * cost

strikes = np.arange(20_000.0, 30_001.0, 100)
prices = np.array([quote(K) for K in strikes])
found = strip(strikes, prices)
print(f"true expected variance  {fair:.5f}   root {np.sqrt(fair):.2%}")
print(f"the strip finds         {found:.5f}   root {np.sqrt(found):.2%}")
print(f"average volatility {sum(w * v for w, v in zip(weights, vols)):.2%}")
print("\nstrike     price   how many, for 100 at the forward")
for K in (20_000, 22_500, 25_000, 27_500, 30_000):
    print(f"{K:6d}{quote(K):10.2f}{100 * (F / K)**2:14.0f}")`,
};

const check: Cell = {
  id: "14.10/check",
  title: "Path by path: does the hedge pay the squares?",
  prints: ["All passed: True"],
  code: String.raw`def months(n, seed, jump=0.0):
    """Daily forward prices for 30 days. One day may bring a jump."""
    rng = np.random.default_rng(seed=seed)
    vol = np.where(rng.random(n) < weights[1], vols[1], vols[0])
    dt = 1 / 365
    moves = vol * np.sqrt(dt) * rng.standard_normal((30, n)) - vol**2 * dt / 2
    moves[14] += np.log(1 + jump)
    return F * np.exp(np.vstack([np.zeros(n), np.cumsum(moves, axis=0)])), vol

def squares(P):
    return np.sum(np.diff(np.log(P), axis=0)**2, axis=0) / T

def hedge(P):
    """Futures worth 2 at each moment, less twice the log. Per year."""
    futures = np.sum(np.diff(P, axis=0) / P[:-1], axis=0)
    return 2 * (futures - np.log(P[-1] / P[0])) / T

passed = True
print("               squares    hedge   typical distance")
for name, jump in (("no jump", 0.0), ("fall of 20%", -0.2), ("rise of 20%", 0.2)):
    P, vol = months(20_000, 1410, jump)
    a, b = squares(P), hedge(P)
    apart = np.sqrt(np.mean((a - b)**2))
    print(f"{name:<13}{a.mean():9.4f}{b.mean():9.4f}{apart:15.4f}")
    if jump == 0:
        error = a.std() / np.sqrt(len(a))
        print(f"  true average {fair:.4f}, error of ours {error:.4f}")
        passed &= abs(a.mean() - fair) < 4 * error
        passed &= apart < 0.02 * fair

# The logarithm is itself a pile of options: compare the two payoffs
end = np.array([21_000.0, 24_030, 25_000, 26_470, 29_000])
K, w = strikes, 2 * np.gradient(strikes) / strikes**2
def pays(e):
    """Puts below F, calls above, and half of each at F itself."""
    one = np.where(K < F, np.maximum(K - e, 0), np.maximum(e - K, 0))
    one[K == F] = abs(e - F) / 2
    return np.sum(w * one)
pile = [pays(e) for e in end]
exact = 2 * (end / F - 1 - np.log(end / F))
print("\nend of month      ", "".join(f"{e:9.0f}" for e in end))
print("options at expiry ", "".join(f"{v:9.5f}" for v in pile))
print("curve             ", "".join(f"{v:9.5f}" for v in exact))
passed &= np.max(np.abs(np.array(pile) - exact)) < 1e-5
print("All passed:", bool(passed))`,
};

const sensitivity: Cell = {
  id: "14.10/sensitivity",
  title: "What a short list of strikes does",
  prints: ["reach", "gap"],
  code: String.raw`import matplotlib.pyplot as plt

def index(reach, gap):
    """Root of the strip, from strikes up to 'reach' away from F."""
    k = int(F * reach / gap + 1e-9)
    K = F + gap * np.arange(-k, k + 1.0)
    return 100 * np.sqrt(strip(K, np.array([quote(x) for x in K])))

true = 100 * np.sqrt(fair)
print(f"true {true:.2f}. Error of the index in points:")
gaps = (100, 250, 500, 1000)
print("reach   " + "".join(f"gap {g:<6d}" for g in gaps))
for reach in (0.04, 0.06, 0.08, 0.10, 0.15, 0.20):
    row = "".join(f"{index(reach, g) - true:+8.2f}  " for g in gaps)
    print(f"{reach:5.0%} {row}")
rule = [100 * np.sqrt(fair + g**2 / (6 * F**2 * T)) - true for g in gaps]
print("rule  " + "".join(f"{e:+8.2f}  " for e in rule) + " for the gap alone")

reaches = np.linspace(0.02, 0.2, 19)
fig, ax = plt.subplots()
ax.plot(100 * reaches, [index(x, 100) for x in reaches], color="C1",
        label="strikes 100 apart")
ax.plot(100 * reaches[2:], [index(x, 1000) for x in reaches[2:]], color="C0",
        drawstyle="steps-post", label="strikes 1,000 apart")
ax.axhline(true, color="C2", ls="--",
           label="root of the expected variance")
ax.set_xlabel("Furthest strike, % from the forward")
ax.set_ylabel("Index")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "14.10/fit",
  title: "Five years of months: what came, and what was paid",
  prints: ["SYNTHETIC", "average gap"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC: 60 months. Prices contain wild months with 20%.
# In the world that produces the paths they come with 10%.
real = 0.10
truth = fair - ((1 - real) * vols[0]**2 + real * vols[1]**2)

rng = np.random.default_rng(seed=60)
vol = np.where(rng.random(60) < real, vols[1], vols[0])
moves = vol * np.sqrt(1 / 252) * rng.standard_normal((21, 60))
came = 12 * np.sum(moves**2, axis=0)              # realised, per year
paid = found                                      # the strip, each month

gap = paid - came
error = gap.std(ddof=1) / np.sqrt(60)
print("SYNTHETIC months, variance per year")
print(f"paid {paid:.4f}, came {came.mean():.4f} on average")
print(f"average gap {gap.mean():.4f}, standard error {error:.4f}, "
      f"true {truth:.4f}")
print(f"months in which the seller lost: {np.sum(gap < 0)} of 60")
worst = np.sort(gap)[:3]
print(f"three worst months together {worst.sum():.3f}, "
      f"all others {gap.sum() - worst.sum():+.3f}")
needed = (2 * gap.std(ddof=1) / truth)**2
print(f"months until the true gap is two standard errors: about {needed:.0f}")

fig, ax = plt.subplots()
ax.bar(np.arange(1, 61), gap, color=np.where(gap > 0, "C0", "C1"))
ax.axhline(truth, color="C2", ls="--", label="true average")
ax.set_xlabel("Month")
ax.set_ylabel("Paid less came, variance per year")
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "14.10/exercise",
  title: "Your turn: an index from quotes",
  code: String.raw`import numpy as np

def index_from_quotes(strikes, quotes, F, D, T):
    """Volatility index, in percent.

    strikes: rising, not always the same distance apart
    quotes:  price of the out-of-the-money option at each strike,
             nan if nobody quotes it
    F, D, T: forward, discount factor and years to expiry
    """
    raise NotImplementedError


K = [23_000, 24_000, 24_500, 25_000, 25_500, 26_000, 27_000]
Q = [19.6, 95.0, 212.8, 409.5, 217.3, 102.9, 26.6]
print(index_from_quotes(K, Q, 25_000, 0.9947, 30 / 365))`,
  check: String.raw`import numpy as np
K = np.array([80., 90., 95., 100., 105., 115., 130.]); Q = np.array([0.4, 1.5, 2.7, 4.6, 2.9, 1.0, 0.2]); D = 0.98; T = 0.25
def ref(K, Q, D, T):
    w = np.empty(len(K)); w[1:-1] = (K[2:] - K[:-2]) / 2; w[0] = K[1] - K[0]; w[-1] = K[-1] - K[-2]
    return float(np.sum(w * Q / K**2)), w
s, w = ref(K, Q, D, T); true = 100 * (2 * s / (T * D))**0.5
out = index_from_quotes(list(K), list(Q), 100.0, D, T)
expect(out is not None, "index_from_quotes gives nothing back. Does it end with a return line?")
expect(np.size(out) == 1, "Give back one number.")
out = float(np.ravel(out)[0])
expect(np.isfinite(out), "The result is not a number, although every quote is there.")
expect(not close(out, true / 100, 1e-6), "Right, but not in percent. Multiply by 100 at the end.")
expect(not close(out, true**2 / 100, 1e-4) and not close(out, (true / 100)**2, 1e-8), "That is the variance. The index is its root, in percent.")
expect(not close(out, true / 2**0.5, 1e-4), "There is a factor 2 in front of the sum.")
expect(not close(out, true * D**0.5, 1e-4), "The quotes are prices of today. Divide by D to bring them to expiry.")
expect(not close(out, true * T**0.5, 1e-4), "Per year, please: divide by T before you take the root.")
expect(close(out, true, 0.12), f"In the test the index is {true:.2f}. Yours is {out:.2f}. Look at the widths: half the way from the strike before to the strike after.")
Q2 = Q.copy(); Q2[1] = np.nan; keep = np.isfinite(Q2)
s2, _ = ref(K[keep], Q2[keep], D, T); true2 = 100 * (2 * s2 / (T * D))**0.5
out2 = float(np.ravel(index_from_quotes(list(K), list(Q2), 100.0, D, T))[0])
expect(np.isfinite(out2), "One missing quote turns your index into nan. Drop that strike first, then measure the widths.")
expect(close(out2, true2, 0.12), f"With a quote missing at 90 the index is {true2:.2f}. Yours is {out2:.2f}. Its neighbours get wider when a strike drops out.")
true3 = 100 * (2 * s / (T * D) - (103 / 100 - 1)**2 / T)**0.5
out3 = float(np.ravel(index_from_quotes(list(K), list(Q), 103.0, D, T))[0])
expect(close(out3, true3, 0.12), f"With the forward at 103, between two strikes, the index is {true3:.2f}. Yours is {out3:.2f}. Take off (F / K0 - 1)**2 / T, where K0 is the last strike up to F.")`,
  solution: String.raw`import numpy as np

def index_from_quotes(strikes, quotes, F, D, T):
    """Volatility index, in percent."""
    K, Q = np.asarray(strikes, float), np.asarray(quotes, float)
    K, Q = K[np.isfinite(Q)], Q[np.isfinite(Q)]      # drop the empty places
    width = np.empty(len(K))
    width[1:-1] = (K[2:] - K[:-2]) / 2
    width[0], width[-1] = K[1] - K[0], K[-1] - K[-2]
    variance = 2 / (T * D) * np.sum(width * Q / K**2)
    K0 = K[K <= F].max()                             # last strike up to F
    variance -= (F / K0 - 1)**2 / T
    return 100 * np.sqrt(variance)


K = [23_000, 24_000, 24_500, 25_000, 25_500, 26_000, 27_000]
Q = [19.6, 95.0, 212.8, 409.5, 217.3, 102.9, 26.6]
print(index_from_quotes(K, Q, 25_000, 0.9947, 30 / 365))`,
};

export const cells = { strip, check, sensitivity, fit, exercise };
