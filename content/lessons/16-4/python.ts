import type { Cell } from "@/lib/python/types";

const curves: Cell = {
  id: "16.4/curves",
  title: "Two sets of quotes, two curves, one swap",
  prints: ["[2.3 3.3 4.3 5.3]", "3.7512%", "3.4512%"],
  code: String.raw`import numpy as np

# Made-up quotes: fair fixed rates for 1, 2, 3 and 4 years, paid once a year
S_overnight = np.array([2.0000, 2.4926, 2.9771, 3.4512]) / 100
S_term = np.array([2.3000, 2.7926, 3.2771, 3.7512]) / 100

def discount_curve(S):
    """Discount factors from overnight swaps (lesson 16.2, no gaps)."""
    D = []
    for s in S:
        D.append((1 - s * sum(D)) / (1 + s))
    return np.array(D)

def forecast_curve(K, D):
    """Forward rates of the term rate, given the discount factors D."""
    L = np.zeros(len(K))
    for n in range(len(K)):
        fixed = K[n] * D[:n + 1].sum()          # value of the fixed side
        L[n] = (fixed - L[:n] @ D[:n]) / D[n]   # what the last payment adds
    return L

def forwards(D):
    """Forward rates that belong to the discount factors themselves."""
    return np.r_[1, D[:-1]] / D - 1

D = discount_curve(S_overnight)
L = forecast_curve(S_term, D)
A = D.sum()
print("Discount factors          ", D.round(4))
print("Overnight forward rates, %", (100 * forwards(D)).round(2))
print("Term forward rates, %     ", (100 * L).round(2))
print(f"\nFair rate, two curves:     {L @ D / A:.4%}")
print(f"Short cut (1 - D4) / A:    {(1 - D[-1]) / A:.4%}")

def value(K, L, D, N=100_000_000):
    """Value to the payer of the fixed rate K."""
    return N * ((L - K) @ D)

print(f"\nPay 3.60%, two curves:     {value(0.036, L, D):12,.0f}")
print(f"Pay 3.60%, overnight only: {value(0.036, forwards(D), D):12,.0f}")`,
};

const check: Cell = {
  id: "16.4/check",
  title: "Which quotes does each method give back?",
  prints: ["two curves          0.0e+00  0.0e+00", "Without an extra, both formulas agree: True"],
  code: String.raw`def fair(L, D):
    """Fair fixed rates for 1, 2, ... years."""
    return np.cumsum(L * D) / np.cumsum(D)

D_single = discount_curve(S_term)            # term swaps, treated as overnight
print("Largest error in the overnight and in the term quotes")
methods = {
    "two curves": (D, L),
    "overnight curve": (D, forwards(D)),
    "one term curve": (D_single, forwards(D_single)),
}
for name, (d, l) in methods.items():
    overnight = np.abs(fair(forwards(d), d) - S_overnight).max()
    term = np.abs(fair(l, d) - S_term).max()
    print(f"{name:18s}{overnight.round(12):9.1e}{term.round(12):9.1e}")

# With floating rates that belong to D itself, the sum must collapse
F = forwards(D)
short_cut = (1 - D) / np.cumsum(D)
print("Without an extra, both formulas agree:",
      np.allclose(fair(F, D), short_cut, atol=1e-12))

# The term forward rates of the single curve are close, but not the same
print("Term forward rates, two curves:", (100 * L).round(3))
print("Term forward rates, one curve: ", (100 * forwards(D_single)).round(3))`,
};

const sensitivity: Cell = {
  id: "16.4/sensitivity",
  title: "Where each method goes wrong",
  prints: ["-1,115,7", "-73,"],
  code: String.raw`print("Error on 100 million, to the payer, against two curves")
print(f"{'fixed rate':>10s}{'two curves':>14s}{'overnight only':>16s}"
      f"{'one term curve':>16s}")
for K in (0.01, 0.03, S_term[-1], 0.06):
    right = value(K, L, D)
    e1 = value(K, forwards(D), D) - right
    e2 = value(K, forwards(D_single), D_single) - right
    print(f"{100 * K:10.2f}{right:14,.0f}{e1:16,.0f}{e2:16,.0f}")

# Two kinds of risk: raise one set of quotes by a basis point, leave the other
print("\nGain of the payer for one basis point on one set of quotes")
print(f"{'fixed rate':>10s}{'term quotes':>14s}{'overnight quotes':>18s}")
for K in (0.01, S_term[-1], 0.06):
    now = value(K, L, D)
    up_term = value(K, forecast_curve(S_term + 1e-4, D), D)
    D_up = discount_curve(S_overnight + 1e-4)
    up_night = value(K, forecast_curve(S_term, D_up), D_up)
    print(f"{100 * K:10.2f}{up_term - now:14,.0f}{up_night - now:18,.0f}")`,
};

const fit: Cell = {
  id: "16.4/fit",
  title: "A calm year chooses the hedge, a wild year tests it",
  prints: ["SYNTHETIC", "calm year", "wild year"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC days, not a real market. Overnight rates move in parallel. The
# extra of the term rate is quiet for 250 days and restless for 250 more.
rng = np.random.default_rng(seed=164)
night = 4.0 * rng.standard_normal(500)                    # basis points a day
extra = np.where(np.arange(500) < 250, 0.4, 4.0) * rng.standard_normal(500)

pay_01 = 100_000_000 * A / 10_000              # gain per basis point, fair swap
term_swap = -pay_01 * (night + extra) / 1000   # receives fixed, thousands a day
night_swap = pay_01 * night / 1000             # pays fixed

calm, wild = slice(0, 250), slice(250, 500)
x, y = night_swap[calm], term_swap[calm]
ratio = -(x @ y) / (x @ x)                     # how much of the hedge to hold
rest = y + ratio * x
error = np.sqrt(rest @ rest / 249 / (x @ x))
print("SYNTHETIC: a term swap, hedged with overnight swaps")
print(f"Hedge ratio from the calm year: {ratio:.3f} +/- {error:.3f}")
print(f"{'':10s}{'no hedge':>10s}{'hedged':>9s}{'+/-':>6s}{'removed':>9s}")
for name, part in (("calm year", calm), ("wild year", wild)):
    plain = term_swap[part].std(ddof=1)
    left = (term_swap + ratio * night_swap)[part].std(ddof=1)
    print(f"{name:10s}{plain:10.0f}{left:9.0f}{left / np.sqrt(2 * 249):6.1f}"
          f"{1 - left**2 / plain**2:9.1%}")

fig, ax = plt.subplots()
total = np.cumsum(term_swap + ratio * night_swap) / 1000
ax.plot(np.cumsum(term_swap) / 1000, color="C4", label="Term swap alone")
ax.plot(total, color="C1", label="With the overnight hedge")
ax.axvline(250, color="C3", linestyle="--", linewidth=1)
ax.set_xlabel("Day")
ax.set_ylabel("Result, millions (synthetic)")
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "16.4/exercise",
  title: "Your turn: swap_value",
  code: String.raw`import numpy as np

def swap_value(K, L, D, tau, N):
    """Value of a swap to the side that PAYS the fixed rate K.
    L: forward rates of the floating rate, D: discount factors, tau: lengths
    of the periods in years. Arrays with one entry for each payment date."""
    raise NotImplementedError


L = np.array([0.034, 0.046])
D = np.array([0.97, 0.93])
tau = np.array([1.0, 1.0])
print(round(swap_value(0.035, L, D, tau, 1_000_000)))`,
  check: String.raw`import numpy as np
L = np.array([0.030, 0.034, 0.041, 0.043])
D = np.array([0.986, 0.971, 0.955, 0.938])
tau = np.array([0.5, 0.5, 0.5, 0.5])
N, K = 2_000_000, 0.025
want = N * np.sum(tau * (L - K) * D)
out = swap_value(K, L, D, tau, N)
expect(out is not None, "swap_value gives nothing back. Does it end with a return line?")
expect(np.size(out) == 1, "One number is asked for: the sum over all payment dates.")
out = float(np.squeeze(out))
F = (np.r_[1, D[:-1]] / D - 1) / tau
expect(not close(out, -want, 1e-6), "The size is right, the sign is not. This is the value to the side that receives the fixed rate.")
expect(not close(out, N * np.sum((L - K) * D), 1e-6), "The lengths of the periods are missing. A rate per year times half a year is half the money.")
expect(not close(out, N * (1 - D[-1] - K * np.sum(tau * D)), 1e-6), "You used 1 - D[-1] for the floating side. That holds only if the floating rate belongs to the discounting curve. Use L.")
expect(not close(out, N * np.sum(tau * (L - K)), 1e-6), "The payments are not discounted yet. Multiply each one by its D.")
expect(not close(out, want / N, 1e-9), "This is the value for a notional of 1. Multiply by N.")
expect(close(out, want, 1e-6), f"For four half-years and a fixed rate of 2.5% the value is {want:,.2f}. Yours is {out:,.2f}.")
s = np.sum(tau * L * D) / np.sum(tau * D)
expect(close(float(np.squeeze(swap_value(s, L, D, tau, N))), 0, 1e-6), "At the fair fixed rate the value must be zero.")`,
  solution: String.raw`import numpy as np

def swap_value(K, L, D, tau, N):
    """Value of a swap to the side that PAYS the fixed rate K.
    L: forward rates of the floating rate, D: discount factors, tau: lengths
    of the periods in years. Arrays with one entry for each payment date."""
    return N * np.sum(tau * (L - K) * D)


L = np.array([0.034, 0.046])
D = np.array([0.97, 0.93])
tau = np.array([1.0, 1.0])
print(round(swap_value(0.035, L, D, tau, 1_000_000)))`,
};

export const cells = { curves, check, sensitivity, fit, exercise };
