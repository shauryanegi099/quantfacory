import type { Cell } from "@/lib/python/types";

const run: Cell = {
  id: "14.6/run",
  title: "One run, all strikes",
  prints: ["strike", "3 months", "12 months"],
  code: String.raw`import numpy as np

K = np.arange(0.0, 251.0)          # strikes, one apart


def place_vol(t, K):
    """Volatility at date t if the share stands at K. Made up."""
    far = np.log(np.maximum(K, 1e-9) / 100) / np.sqrt(t + 0.05)
    return 0.20 - 0.12 * np.tanh(1.2 * far)


def forward_run(vol, years, start=0.0, spot=100.0):
    """Calls for all strikes K that begin at the date start and last years."""
    c = np.maximum(spot - K, 0)
    steps = round(6000 * years)
    dt = years / steps
    for i in range(steps):
        v = vol(start + (i + 0.5) * dt, K[1:-1])
        bend = c[:-2] - 2 * c[1:-1] + c[2:]
        c[1:-1] += dt * 0.5 * v**2 * K[1:-1] ** 2 * bend
    return c


table = {m: forward_run(place_vol, m / 12) for m in (3, 6, 12)}
print("strike   volatility of the place        call price")
print("         today  in a year    3 months  6 months  12 months")
for k in (80, 90, 100, 110, 120):
    now, later = place_vol(0, k), place_vol(1, k)
    print(f"{k:>6}{now:>8.1%}{later:>11.1%}" + "".join(
        f"{table[m][k]:>{w}.3f}" for m, w in ((3, 12), (6, 10), (12, 11))))`,
};

const back: Cell = {
  id: "14.6/back",
  title: "Read the volatility back",
  prints: ["found", "20.0%"],
  code: String.raw`def dupire(early, middle, late, gap, years):
    """Volatility at the middle expiry, from calls with strikes gap apart.
    early and late lie years apart. nan: no volatility fits the quotes."""
    strike = K[::gap][1:-1]
    early, middle, late = early[::gap], middle[::gap], late[::gap]
    speed = (late - early)[1:-1] / years
    bend = (middle[:-2] - 2 * middle[1:-1] + middle[2:]) / gap**2
    ok = (bend > 1e-9) & (speed > 0)
    found = np.full(len(strike), np.nan)
    found[ok] = np.sqrt(2 * speed[ok] / (strike[ok] ** 2 * bend[ok]))
    return strike, found


quotes = [forward_run(place_vol, m / 12) for m in (5, 6, 7)]
strike, found = dupire(*quotes, gap=5, years=2 / 12)
print("strike    true   found")
for k in (80, 90, 100, 110, 120):
    print(f"{k:>6}{place_vol(0.5, k):>8.1%}{found[strike == k][0]:>8.1%}")`,
};

const check: Cell = {
  id: "14.6/check",
  title: "Paths must find the same prices",
  prints: ["7.57", "All passed: True"],
  code: String.raw`flat = forward_run(lambda t, K: 0.20 + 0 * K, 1.0)
known = np.exp(-0.05) * flat[100]
print(f"flat 20%, one year, 5% interest: {known:.4f}   reference 7.5771\n")

rng = np.random.default_rng(seed=146)
n, days = 60_000, 126
dt = 0.5 / days
S, F = np.full(n, 100.0), np.full(n, 100.0)       # F has 20% everywhere
hit_S, hit_F = np.zeros(n, bool), np.zeros(n, bool)
for i in range(days):
    z = np.sqrt(dt) * rng.standard_normal(n)
    v = place_vol((i + 0.5) * dt, S)
    S *= np.exp(v * z - v**2 * dt / 2)
    F *= np.exp(0.20 * z - 0.20**2 * dt / 2)
    hit_S |= S >= 120
    hit_F |= F >= 120

tests = [abs(known - 7.5771) < 0.005]
print("strike   forward run   paths (6 months)")
for k in (80, 90, 100, 110, 120):
    pay = np.maximum(S - k, 0)
    error = pay.std() / np.sqrt(n)
    tests.append(abs(pay.mean() - table[6][k]) < 4 * error)
    print(f"{k:>6}{table[6][k]:>12.3f}{pay.mean():>12.3f} ± {1.96 * error:.3f}")

print("\ncall with strike 100 that dies at a close of 120 or more")
for name, x, hit in (("volatility of the place", S, hit_S),
                     ("20% everywhere", F, hit_F)):
    pay = np.where(hit, 0, np.maximum(x - 100, 0))
    print(f"  {name:<24}{pay.mean():.2f} ± {1.96 * pay.std() / np.sqrt(n):.2f}")
print("All passed:", all(tests))`,
};

const later: Cell = {
  id: "14.6/later",
  title: "Three-month options that start later",
  prints: ["starts in", "0.890", "0.785"],
  code: String.raw`import matplotlib.pyplot as plt

print("starts in     put 90    call 110   put less call")
months = np.arange(0, 25, 3)
puts, calls = [], []
for m in months:
    c = forward_run(place_vol, 0.25, start=m / 12)
    puts.append(c[90] - 100 + 90)
    calls.append(c[110])
    if m in (0, 3, 6, 12, 24):
        print(f"{m:>2} months{puts[-1]:>11.3f}{calls[-1]:>12.3f}"
              f"{puts[-1] - calls[-1]:>16.3f}")

up, down = [forward_run(place_vol, 0.25, spot=s)[100] for s in (101, 99)]
print(f"\nshares that hedge the 100 call: {(up - down) / 2:.2f}")

fig, ax = plt.subplots(figsize=(6.5, 3.4))
ax.plot(months, puts, "o-", color="C0", label="put, strike 90")
ax.plot(months, calls, "o-", color="C1", label="call, strike 110")
ax.set_xlabel("Months until the option starts, with the share at 100")
ax.set_ylabel("Price")
ax.legend()
fig.tight_layout()
plt.show()`,
};

const coin: Cell = {
  id: "14.6/coin",
  title: "Two worlds with the same prices today",
  prints: ["largest gap", "calm", "wild"],
  code: String.raw`u = np.linspace(-8, 8, 4001)                     # outcomes of a normal number
bell = np.exp(-u**2 / 2) / np.exp(-u**2 / 2).sum()


def one_vol(s, years, k):
    """Call as an average of the payoff, with volatility s everywhere."""
    end = 100 * np.exp(s * np.sqrt(years) * u - s**2 * years / 2)
    return np.sum(bell * np.maximum(end - k, 0))


def place_of_coin(t, K):
    """Root of the average variance of all paths that stand at K at t."""
    far = [(np.log(K / 100) + s**2 * t / 2) / (s * np.sqrt(t))
           for s in (0.10, 0.30)]
    wild = 1 / (1 + 3 * np.exp((far[1] ** 2 - far[0] ** 2) / 2))
    return np.sqrt(0.10**2 * (1 - wild) + 0.30**2 * wild)


print("today       coin     place")
gaps = []
for years in (0.25, 0.5, 1.0):
    fitted = forward_run(place_of_coin, years)
    for k in (80, 90, 100, 110, 120):
        true = (one_vol(0.10, years, k) + one_vol(0.30, years, k)) / 2
        gaps.append(abs(true - fitted[k]))
        if k == 100:
            print(f"{12 * years:>2.0f} months{true:>8.3f}{fitted[k]:>10.3f}")
print(f"largest gap of all 15 options: {max(gaps):.3f}\n")

print("in a year, share at 100, call for 3 months with strike 100")
print(f"  place: {forward_run(place_of_coin, 0.25, start=1.0)[100]:.2f}")
print(f"  coin:  {one_vol(0.10, 0.25, 100):.2f} (calm) "
      f"or {one_vol(0.30, 0.25, 100):.2f} (wild)")`,
};

const fit: Cell = {
  id: "14.6/fit",
  title: "Quotes with a tick",
  prints: ["no volatility", "22 of 41", "0 of 9"],
  code: String.raw`# SYNTHETIC quotes: the exact prices of the model, rounded to a tick.
def rounded(tick):
    return [np.round(c / tick) * tick for c in quotes]


print("tick   strikes   no volatility   typical error   noise / butterfly")
for tick in (0.01, 0.05):
    for gap in (1, 2, 5, 10):
        strike, found = dupire(*rounded(tick), gap, years=2 / 12)
        near = (strike >= 80) & (strike <= 120)
        strike, found = strike[near], found[near]
        lost = np.isnan(found)
        miss = (found - place_vol(0.5, strike))[~lost]
        c = quotes[1]
        butterfly = c[100 - gap] - 2 * c[100] + c[100 + gap]
        noise = np.sqrt(6) * tick / np.sqrt(12)
        count = f"{lost.sum()} of {len(strike)}"
        print(f"{tick:<6}{gap:>8}{count:>16}"
              f"{100 * np.sqrt(np.mean(miss**2)):>9.1f} points"
              f"{noise / butterfly:>20.1%}")`,
};

const exercise: Cell = {
  id: "14.6/exercise",
  title: "Your turn: place_from_quotes",
  code: String.raw`import numpy as np


def place_from_quotes(k, quote):
    """k are log-strikes log(K/F) in rising order, quote the volatilities
    quoted there for options that expire very soon. The quote at k is the
    harmonic average of the place volatility from 0 to k. Give back the
    volatility of each place."""
    raise NotImplementedError


k = np.array([-0.20, -0.15, -0.10, -0.05, 0.0, 0.05, 0.10])
quote = np.array([0.247, 0.236, 0.224, 0.212, 0.200, 0.187, 0.174])
print("quote", np.round(quote, 3))
print("place", np.round(place_from_quotes(k, quote), 3))`,
  check: String.raw`k = np.linspace(-0.2, 0.2, 81)
out = place_from_quotes(k, np.full(81, 0.25))
expect(out is not None, "place_from_quotes gives nothing back. Does it end with a return line?")
out = np.asarray(out, float)
expect(out.shape == k.shape, "Give back one volatility for each entry of k.")
expect(np.allclose(out, 0.25, atol=1e-9), "If every quote is 25%, every place has 25%. Yours does not say so.")
true = 0.2 - 0.5 * k
quote = np.full(81, 0.2)
far = np.abs(k) > 1e-9
quote[far] = -0.5 * k[far] / np.log(1 - 2.5 * k[far])
out = np.asarray(place_from_quotes(k, quote), float)
expect(not np.allclose(out, quote, atol=1e-3), "You gave back the quotes. The quote is an average, and the place at its end is something else.")
expect(not np.allclose(out * true, 1, atol=0.02), "This is one divided by the volatility. Turn it over at the end.")
inner = slice(2, -2)
expect(np.allclose(out[inner], true[inner], atol=1e-3), f"With quotes made from 0.20 - 0.5 k, the place at k = -0.10 has 25.0%. Yours is {out[20]:.1%}. The harmonic average says k / quote = sum of dy / volatility. Take the slope of the left side in k.")
expect(np.allclose(out, true, atol=5e-3), "The two ends are off. np.gradient takes care of them.")`,
  solution: String.raw`import numpy as np


def place_from_quotes(k, quote):
    """The slope of k / quote is one over the volatility of the place."""
    return 1 / np.gradient(k / quote, k)


k = np.array([-0.20, -0.15, -0.10, -0.05, 0.0, 0.05, 0.10])
quote = np.array([0.247, 0.236, 0.224, 0.212, 0.200, 0.187, 0.174])
print("quote", np.round(quote, 3))
print("place", np.round(place_from_quotes(k, quote), 3))`,
};

export const cells = { run, back, check, later, coin, fit, exercise };
