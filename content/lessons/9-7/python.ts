import type { Cell } from "@/lib/python/types";

const quotes: Cell = {
  id: "9.7/quotes",
  title: "Prices of calls and puts, and what links them",
  prints: ["100   10.4506    5.5735      4.8771", "120    3.2475"],
  code: String.raw`import numpy as np

S, r, T, sigma = 100.0, 0.05, 1.0, 0.20
D = np.exp(-r * T)                          # value today of 1 paid at T

def price_by_averaging(payoff, S=S, T=T, sigma=sigma, r=r):
    """Average the payoff over all prices at expiry, under Q, and discount."""
    z = np.linspace(-8, 8, 40_001)
    density = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
    S_T = S * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)
    return np.exp(-r * T) * np.trapezoid(payoff(S_T) * density, z)

def call(K, **change):
    return price_by_averaging(lambda x: np.maximum(x - K, 0), **change)

def put(K, **change):
    return price_by_averaging(lambda x: np.maximum(K - x, 0), **change)

print("strike   call       put    call - put   S - K D   lowest call")
for K in range(80, 121, 10):
    c, p = call(K), put(K)
    share_minus_cash = S - K * D
    lowest = max(share_minus_cash, 0)       # the bound for a call
    print(f"{K:>4} {c:>9.4f} {p:>9.4f} {c - p:>11.4f} "
          f"{share_minus_cash:>10.4f} {lowest:>10.4f}")`,
};

const check: Cell = {
  id: "9.7/check",
  title: "Three very different worlds, one link",
  prints: ["Reference prices match: True", "calm", "wrong average", "3.0455"],
  code: String.raw`good = abs(call(100) - 10.4506) < 5e-5 and abs(put(100) - 5.5735) < 5e-5
print("Reference prices match:", bool(good))        # from the course's library

rng = np.random.default_rng(seed=97)
z = rng.standard_normal(200_000)
crash = rng.random(200_000) < 0.05                  # one year in twenty
worlds = {
    "calm": 100 * np.exp(0.10 * z),
    "wild": 100 * np.exp(0.45 * z),
    "crash": 100 * np.exp(0.12 * z) * np.where(crash, 0.55, 1.0),
}
strikes = np.arange(60, 151, 5.0)

print("world            call 100   put 100   largest gap in parity")
for name, final in worlds.items():
    final = final * (S / D) / final.mean()          # average = S grown at r
    C = np.array([D * np.maximum(final - K, 0).mean() for K in strikes])
    P = np.array([D * np.maximum(K - final, 0).mean() for K in strikes])
    gap = np.abs(C - P - (S - strikes * D)).max()
    print(f"{name:<14} {C[8]:>9.2f} {P[8]:>9.2f} {gap:>16.10f}")
    # the bounds, and the shape in the strike: falling, not too fast, bent up
    good &= gap < 1e-9
    good &= np.all(C >= np.maximum(S - strikes * D, 0)) and np.all(C <= S)
    good &= np.all(P >= np.maximum(strikes * D - S, 0))
    good &= np.all(P <= strikes * D)
    good &= np.all(np.diff(C) <= 0) and np.all(np.diff(C) >= -5 * D)
    good &= np.all(np.diff(C, 2) >= -1e-9)
print("Parity, bounds and shape hold in all three:", bool(good))

# A world whose average is NOT the share price grown at the interest rate
final = worlds["calm"] / worlds["calm"].mean() * S * np.exp(0.08)
C = D * np.maximum(final - 100, 0).mean()
P = D * np.maximum(100 - final, 0).mean()
print(f"wrong average  {C:>9.2f} {P:>9.2f} {C - P - (S - 100 * D):>11.4f}")`,
};

const sensitivity: Cell = {
  id: "9.7/sensitivity",
  title: "How large a gap does each fault leave?",
  prints: ["one month left", "one year left", "call one point old"],
  code: String.raw`import matplotlib.pyplot as plt

K = np.arange(80, 121, 5.0)

def gaps(T):
    """Gap in parity by strike, for four faults of ordinary size."""
    D = np.exp(-r * T)
    old = np.array([call(k, S=99.0, T=T) - call(k, T=T) for k in K])
    return {
        "call one point old": old,                       # share was at 99
        "dividend of 1 forgotten": np.full(len(K), -D),
        "rate 1 point too high": K * (np.exp(-(r + 0.01) * T) - D),
        "last trade at bid or ask": np.full(len(K), 0.10),   # half of 0.20
    }

fig, axes = plt.subplots(1, 2, figsize=(9.5, 3.8), sharey=True)
for ax, (T_now, name) in zip(axes, ((1 / 12, "one month"), (1.0, "one year"))):
    print(f"Gap with {name} left        K = 80   K = 100   K = 120")
    for i, (fault, g) in enumerate(gaps(T_now).items()):
        print(f"  {fault:<26} {g[0]:>7.2f} {g[4]:>9.2f} {g[8]:>9.2f}")
        ax.plot(K, g, marker="o", markersize=3, color=f"C{i}", label=fault)
    ax.set_title(f"{name} left")
    ax.set_xlabel("Strike")
axes[0].set_ylabel("Gap in parity")
axes[0].legend(fontsize=8)
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "9.7/fit",
  title: "Three bad quotes. How many can you find?",
  prints: ["SYNTHETIC", "Flagged strikes: [ 90. 104.]", "below its bound", "dearer than the average of its neighbours"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC quote sheet, not a real market. One month left, share at 100.
maker = np.random.default_rng(seed=12)
T1, half = 1 / 12, 0.06                          # half a spread of 0.06
D1 = np.exp(-r * T1)
K = np.arange(88, 113, 2.0)
C = np.array([call(k, T=T1) for k in K])
P = np.array([put(k, T=T1) for k in K])
C = C + maker.uniform(-half, half, len(K))       # somewhere in the spread
P = P + maker.uniform(-half, half, len(K))
C[K == 90] = call(90, S=99.0, T=T1)              # an old trade, share at 99
C[K == 98] = call(98, S=99.9, T=T1)              # a slightly old trade
P[K == 104] += 0.90                              # 4.5 typed as 5.4

gap = C - P - (S - K * D1)
bad = np.abs(gap) > 2 * half                     # more than two half spreads
print("SYNTHETIC sheet with 13 strikes, 3 of them with a bad quote")
print("Flagged strikes:", K[bad])

# How wide are the ordinary gaps, and does that fit the spread we assumed?
rest = gap[~bad]
width = np.sqrt(1.5 * np.mean(rest**2))          # half spread behind them
error = 1.96 * width / np.sqrt(2 * len(rest))
print(f"Half spread from the other gaps: {width:.3f} ± {error:.3f} "
      f"(the truth is {half:.3f})")

# Parity sees only the pair. Which side is the bad one?
for i in np.flatnonzero(bad):
    print(f"Strike {K[i]:.0f}: gap {gap[i]:+.2f}")
    for name, q, low in (("call", C, S - K[i] * D1), ("put", P, K[i] * D1 - S)):
        note = "possible"
        if q[i] < max(low, 0):
            note = f"below its bound of {low:.2f}"
        elif q[i] > (q[i - 1] + q[i + 1]) / 2:
            note = "dearer than the average of its neighbours"
        print(f"   {name:<4} {q[i]:>6.2f}  {note}")

fig, ax = plt.subplots(figsize=(7.5, 3.4))
ax.axhspan(-2 * half, 2 * half, color="C2", alpha=0.2)
ax.bar(K, gap, width=1.2, color=["C1" if b else "C0" for b in bad])
ax.set_xlabel("Strike")
ax.set_ylabel("Gap in parity")
plt.show()`,
};

const problem: Cell = {
  id: "9.7/problem",
  title: "Your turn: quote_problem",
  code: String.raw`import numpy as np

def quote_problem(kind, price, S, K, D):
    """Is this quote possible for a European option on a share without
    dividends? kind is "call" or "put", D the discount factor to expiry.

    Give back "too low", "too high" or "ok". A price exactly on a bound is ok.
    """
    raise NotImplementedError


D = np.exp(-0.05)
print(quote_problem("call", 13.50, 100, 90, D))
print(quote_problem("put", 5.57, 100, 100, D))`,
  check: String.raw`import numpy as np
f, D = quote_problem, float(np.exp(-0.05))
out = f("call", 10.45, 100, 100, D)
expect(out is not None, "quote_problem gives nothing back. Does it end with a return line?")
expect(out in ("ok", "too low", "too high"), f'Give back "ok", "too low" or "too high". Yours gives {out!r}.')
expect(out == "ok", "A call at 10.45 with share and strike at 100 is possible. Yours says it is not.")
expect(f("call", 13.50, 100, 90, D) == "too low", "The 90 call at 13.50 is too low. You receive the share for 90 in a year, and 90 in a year is worth less than 90 today. Did you discount the strike?")
expect(f("call", 0.50, 100, 120, D) == "ok", "The 120 call at 0.50 is possible. S - K D is negative there, and a price only has to be above 0.")
expect(f("call", -0.10, 100, 120, D) == "too low", "Nobody pays you to take an option. A negative price is too low.")
expect(f("call", 101, 100, 90, D) == "too high", "A call gives you at most the share. It cannot cost more than the share itself.")
expect(f("call", 97, 100, 90, D) == "ok", "The largest value of a call is S and not K D. A call at 97 is odd but breaks no bound.")
expect(f("put", 5.57, 100, 100, D) == "ok", "The put at 5.57 is possible. Yours says it is not. Look at the put's own bounds.")
expect(f("put", 13.00, 100, 120, D) == "too low", "The 120 put at 13.00 is too low: K D - S is 14.15. For a put, strike and share change places.")
expect(f("put", -0.10, 100, 50, D) == "too low", "Nobody pays you to take a put either. Its lowest price is never below 0.")
expect(f("put", 14.50, 100, 120, D) == "ok", "The 120 put at 14.50 is possible, although it is below 20. A European put pays only at the end, so its strike is discounted.")
expect(f("put", 97, 100, 100, D) == "too high", "A put pays at most the strike, and only at the end. It cannot cost more than K D, here 95.12.")
expect(f("put", 94, 100, 100, D) == "ok", "A put at 94 is below K D = 95.12, so it breaks no bound.")
expect(f("put", 0.0, 100, 50, D) == "ok" and f("call", 100, 100, 50, D) == "ok", "A price exactly on a bound counts as ok. Use < and > for the two errors.")`,
  solution: String.raw`import numpy as np

def quote_problem(kind, price, S, K, D):
    """Is this quote possible for a European option on a share without
    dividends? kind is "call" or "put", D the discount factor to expiry."""
    if kind == "call":
        low, high = max(S - K * D, 0), S
    else:
        low, high = max(K * D - S, 0), K * D
    if price < low:
        return "too low"
    if price > high:
        return "too high"
    return "ok"


D = np.exp(-0.05)
print(quote_problem("call", 13.50, 100, 90, D))
print(quote_problem("put", 5.57, 100, 100, D))`,
};

export const cells = { quotes, check, sensitivity, fit, problem };
