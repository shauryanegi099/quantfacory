import type { Cell } from "@/lib/python/types";

const legs: Cell = {
  id: "17.2/legs",
  title: "The two legs, and a hazard curve from four quotes",
  prints: ["0 to 1      60 bp    1.00%", "3 to 5     140 bp    3.47%", "Fails within 5 years: 11.3%", "Fair fee for years 4 and 5 only: 208.9 bp"],
  code: String.raw`import numpy as np

ends = np.array([1.0, 3.0, 5.0, 7.0])             # years of the four quotes
quotes = np.array([60, 100, 140, 155]) / 10_000   # made up
R, r = 0.40, 0.03

def area(t, hazard):
    """Area from 0 to t under a hazard rate that is constant between ends."""
    starts = np.append(0, ends[:-1])
    lengths = np.append(np.diff(ends, prepend=0)[:-1], np.inf)
    return np.clip(np.subtract.outer(t, starts), 0, lengths) @ hazard

def legs(T, hazard, R=R, r=r):
    """Value today of 1 a year in premiums, and of the protection."""
    t = np.linspace(0, T, round(120 * T) + 1)     # 30 steps in a quarter
    mid = (t[1:] + t[:-1]) / 2
    D = np.exp(-r * mid)
    dies = -np.diff(np.exp(-area(t, hazard)))     # defaults in each step
    pay = np.arange(1, round(4 * T) + 1) / 4
    alive = np.exp(-area(pay, hazard))
    premium = np.sum(0.25 * np.exp(-r * pay) * alive)
    accrued = np.sum(mid % 0.25 * D * dies)       # time since last payment
    return premium + accrued, (1 - R) * np.sum(D * dies)

def par_spread(T, hazard, R=R, r=r):
    annuity, protection = legs(T, hazard, R, r)
    return protection / annuity

def hazard_from_quotes(quotes, R=R, r=r):
    """One quote after the other. Each fixes the next hazard rate."""
    hazard = np.zeros(len(ends))
    for k, T in enumerate(ends):
        def gap(h):
            hazard[k] = h
            annuity, protection = legs(T, hazard, R, r)
            return protection - quotes[k] * annuity
        old, new = 0.0, quotes[k] / (1 - R)
        for _ in range(6):                # line through the last two tries
            slope = (gap(new) - gap(old)) / (new - old)
            old, new = new, new - gap(new) / slope
            if abs(new - old) < 1e-12:
                break
        hazard[k] = new
    return hazard

hazard = hazard_from_quotes(quotes)
print("years      quote   hazard rate   quote / (1 - R)")
for a, b, q, h in zip(np.append(0, ends), ends, quotes, hazard):
    print(f"{a:.0f} to {b:.0f}{1e4 * q:8.0f} bp{h:9.2%}{q / (1 - R):14.2%}")
print(f"\nFails within 5 years: {1 - np.exp(-area(5.0, hazard)):.1%}")
A3, P3 = legs(3, hazard)
A5, P5 = legs(5, hazard)
print(f"Fair fee for years 4 and 5 only: {1e4 * (P5 - P3) / (A5 - A3):.1f} bp")`,
};

const check: Cell = {
  id: "17.2/check",
  title: "Reprice the quotes, and pay out 400,000 contracts",
  prints: ["All passed: True"],
  code: String.raw`ok = []
back = np.array([par_spread(T, hazard) for T in ends])
ok.append(np.max(np.abs(back - quotes)) < 1e-10)
print("Quotes from the curve:", (1e4 * back).round(4))

# With a zero interest rate the short rule must be exact
flat = np.full(4, 0.02)
s = par_spread(5, flat, r=0.0)
ok.append(abs(s - 0.012) < 1e-8)
print(f"2% hazard, no interest: {1e4 * s:.4f} bp, the rule says 120")

# Simulate default times, then add up what each side really pays
rng = np.random.default_rng(seed=1721)
n = 400_000
grid = np.linspace(0, 7, 7001)
tau = np.interp(rng.exponential(size=n), area(grid, hazard), grid,
                right=np.inf)
tau = np.where(tau < 7, tau, np.inf)
T, fee = 5, 0.0140
paid = np.zeros(n)
for t in np.arange(1, 4 * T + 1) / 4:
    paid += fee * 0.25 * np.exp(-r * t) * (tau > t)
hit = tau <= T
at = np.where(hit, tau, 0)
paid += np.where(hit, fee * (at % 0.25) * np.exp(-r * at), 0)
got = np.where(hit, (1 - R) * np.exp(-r * at), 0)
annuity, protection = legs(T, hazard)
for name, x, exact in (("premiums", paid, fee * annuity),
                       ("protection", got, protection)):
    se = x.std() / np.sqrt(n)
    ok.append(abs(x.mean() - exact) < 3.5 * se)
    print(f"{name:<11}{x.mean():.5f} ± {1.96 * se:.5f}   legs: {exact:.5f}")
print("All passed:", bool(np.all(ok)))`,
};

const sensitivity: Cell = {
  id: "17.2/sensitivity",
  title: "Which answers depend on the recovery rate?",
  prints: ["0.0      6.9%            207.2 bp          180.1 bp", "0.4      11.3%            208.9 bp          176.9 bp", "0.7      21.6%            213.5 bp"],
  code: String.raw`import matplotlib.pyplot as plt

def answers(R, r=0.03, coupon=0.01):
    hz = hazard_from_quotes(quotes, R, r)
    A3, P3 = legs(3, hz, R, r)
    A5, P5 = legs(5, hz, R, r)
    fails = 1 - np.exp(-area(5.0, hz))
    return fails, 1e4 * (P5 - P3) / (A5 - A3), 1e4 * (P5 - coupon * A5)

print("recovery  fails in 5 years  fee years 4-5   upfront at 100 bp")
Rs = np.arange(0, 0.71, 0.1)
table = np.array([answers(x) for x in Rs])
for x, (f, s, u) in zip(Rs, table):
    print(f"{x:<9.1f}{f:.1%}{s:17.1f} bp{u:15.1f} bp")
print("interest rate")
for x in (0.0, 0.03, 0.06):
    f, s, u = answers(0.4, r=x)
    print(f"{x:<9.0%}{f:.1%}{s:17.1f} bp{u:15.1f} bp")

fig, axes = plt.subplots(1, 2, figsize=(9, 3.2))
axes[0].plot(Rs, 100 * table[:, 0], marker="o", markersize=4)
axes[0].set_ylabel("Fails within 5 years, %")
axes[0].set_ylim(0, 25)
axes[1].plot(Rs, table[:, 1], marker="o", markersize=4)
axes[1].set_ylabel("Fair fee, years 4 and 5, bp")
axes[1].set_ylim(0, 250)
for ax in axes:
    ax.set_xlabel("Assumed recovery rate")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "17.2/fit",
  title: "Noisy quotes, and a recovery rate that hides",
  prints: ["correlation -0.53", "R = 0.60: largest misfit 0.0000 bp, hazard in years 4-5 4.82%", "contract: 0.24, true 0.25"],
  code: String.raw`# SYNTHETIC quotes: true hazard rates, true recovery 25%, noise of 2 bp
true_h = np.array([0.010, 0.015, 0.025, 0.030])
true_R = 0.25
clean = np.array([par_spread(T, true_h, true_R) for T in ends])
rng = np.random.default_rng(seed=1723)
sets = clean + 0.0002 * rng.standard_normal((60, 4))
fits = np.array([hazard_from_quotes(q, true_R) for q in sets])
print("SYNTHETIC quotes, 60 sets. Recovery known:")
print("years          0-1    1-3    3-5    5-7")
print("true hazard ", "".join(f"{100 * h:6.2f}%" for h in true_h))
print("average fit ", "".join(f"{100 * h:6.2f}%" for h in fits.mean(0)))
print("spread (SD) ", "".join(f"{100 * h:6.2f}%" for h in fits.std(0)))
link = np.corrcoef(fits[:, 2], fits[:, 3])[0, 1]
print(f"Errors of the last two are linked: correlation {link:.2f}")

print("\nRecovery unknown. One set of quotes, four guesses:")
q = sets[0]
for x in (0.0, 0.25, 0.40, 0.60):
    h = hazard_from_quotes(q, x)
    worst = max(abs(par_spread(T, h, x) - s) for T, s in zip(ends, q))
    print(f"R = {x:.2f}: largest misfit {1e4 * worst:.4f} bp, "
          f"hazard in years 4-5 {h[2]:.2%}")

# A second contract on the same firm that pays the full amount
full = par_spread(5, true_h, 0.0) + 0.0002 * rng.standard_normal()
print(f"\nFitted recovery with the second contract: "
      f"{1 - q[2] / full:.2f}, true 0.25")`,
};

const exercise: Cell = {
  id: "17.2/exercise",
  title: "Your turn: fair_fee",
  code: String.raw`import numpy as np

def fair_fee(alive, D, R, step):
    """alive: probability to be alive at 0, step, 2 step, ...
    D: value today of a sure 1 at the same dates (D[0] = 1).
    A default counts at the end of its period: then 1 - R is paid.
    The fee for a period is paid at its end if the firm is alive then.
    Give back the fair fee per year."""
    raise NotImplementedError


t = np.arange(0, 6)
print(f"{1e4 * fair_fee(np.exp(-0.02 * t), np.exp(-0.03 * t), 0.4, 1):.1f} bp")`,
  check: String.raw`import numpy as np
t = np.arange(0, 21) / 4
G, D = np.exp(-0.05 * t), np.exp(-0.03 * t)
out = fair_fee(G, D, 0.4, 0.25)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
expect(np.size(out) == 1, "Give back one number.")
got = float(out)
dies = G[:-1] - G[1:]
prot = np.sum(D[1:] * dies)
ann = 0.25 * np.sum(D[1:] * G[1:])
want = 0.6 * prot / ann
expect(not close(got, prot / ann, 1e-9), "After a default the share R comes back. Only 1 - R has to be insured.")
expect(not close(got, 0.4 * prot / ann, 1e-9), "You insured the part that comes back. The loss is 1 - R.")
expect(not close(got, want / 4, 1e-9) and not close(got, want * 0.25, 1e-9), "That is the fee per period. Multiply each payment by the length of its period, and you get the fee per year.")
expect(not close(got, 0.6 * np.sum(D[1:] * (1 - G[1:])) / ann, 1e-9), "1 - alive counts every default again in all later periods. The defaults of one period are the fall of the survival curve in it.")
expect(not close(got, 0.6 * prot / (0.25 * np.sum(D[1:])), 1e-9), "Fees are paid only while the firm is alive. Weight them with the survival probability.")
expect(not close(got, 0.6 * prot / (0.25 * np.sum(D[:-1] * G[:-1])), 1e-9), "The fees are paid at the end of each period, not at its start. Leave out date 0.")
expect(close(got, want, 1e-9), f"Four payments a year, hazard rate 5%: the fee is {want:.5f}. Yours is {got:.5f}.")
G2 = np.array([1, 0.99, 0.95, 0.94])
D2 = np.array([1, 0.98, 0.95, 0.91])
w2 = 0.8 * (D2[1:] @ (G2[:-1] - G2[1:])) / (D2[1:] @ G2[1:])
g2 = float(fair_fee(G2, D2, 0.2, 1.0))
expect(not close(g2, 0.8 * (G2[0] - G2[-1]) / np.sum(G2[1:]), 1e-9), "Both sides are values today. Multiply with the discount factors. With a constant hazard rate this does not show, here it does.")
expect(close(g2, w2, 1e-12), "It fails for a survival curve with uneven steps. Do not use a formula for a constant hazard rate.")`,
  solution: String.raw`import numpy as np

def fair_fee(alive, D, R, step):
    """alive: probability to be alive at 0, step, 2 step, ...
    D: value today of a sure 1 at the same dates (D[0] = 1).
    A default counts at the end of its period: then 1 - R is paid.
    The fee for a period is paid at its end if the firm is alive then.
    Give back the fair fee per year."""
    dies = alive[:-1] - alive[1:]                 # defaults in each period
    protection = (1 - R) * np.sum(D[1:] * dies)
    fees = np.sum(step * D[1:] * alive[1:])       # for a fee of 1 a year
    return protection / fees


t = np.arange(0, 6)
print(f"{1e4 * fair_fee(np.exp(-0.02 * t), np.exp(-0.03 * t), 0.4, 1):.1f} bp")`,
};

export const cells = { legs, check, sensitivity, fit, exercise };
