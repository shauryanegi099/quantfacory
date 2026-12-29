import type { Cell } from "@/lib/python/types";

const two: Cell = {
  id: "10.2/two-averages",
  title: "Two averages of the same payoffs",
  prints: ["q = 0.5042", "call at 100         12.37      9.59     9.59       35.5%"],
  code: String.raw`import numpy as np

S0, S_up, S_down = 100.0, 120.0, 90.0
r, T = 0.05, 1.0
D = np.exp(-r * T)                       # value today of 1 paid at T
p = 0.65                                 # real chance of a rise, under P

def risk_neutral(r=r, S_up=S_up, S_down=S_down):
    """The weight q on a rise that prices the share correctly."""
    return (S0 * np.exp(r * T) - S_down) / (S_up - S_down)

def average(payoff, weight):
    """Average of a payoff if a rise has this weight."""
    return weight * payoff(S_up) + (1 - weight) * payoff(S_down)

def cost_of_copy(payoff):
    """Lesson 10.1: shares and cash that end like the claim."""
    shares = (payoff(S_up) - payoff(S_down)) / (S_up - S_down)
    cash = D * (payoff(S_up) - shares * S_up)
    return shares * S0 + cash

claims = {
    "call at 100": lambda S: max(S - 100, 0),
    "put at 100": lambda S: max(100 - S, 0),
    "the share": lambda S: S,
    "the bank": lambda S: 100.0,
}

q = risk_neutral()
print(f"q = {q:.4f}, p = {p}")
print("claim            D x mean P  D x mean Q   copy   return under P")
for name, payoff in claims.items():
    under_P = D * average(payoff, p)
    under_Q = D * average(payoff, q)
    cost = cost_of_copy(payoff)
    earns = average(payoff, p) / cost - 1        # average return, real world
    print(f"{name:<14} {under_P:>10.2f} {under_Q:>9.2f} {cost:>8.2f} "
          f"{earns:>11.1%}")`,
};

const check: Cell = {
  id: "10.2/check",
  title: "Three routes to one price",
  prints: ["All passed: True", "average weight"],
  code: String.raw`good = True
rng = np.random.default_rng(seed=102)

# 1. For random claims, the average under Q is the cost of the copy
for V_up, V_down in rng.uniform(-50, 50, size=(500, 2)):
    claim = lambda S: V_up if S == S_up else V_down
    good &= abs(D * average(claim, q) - cost_of_copy(claim)) < 1e-9

# 2. Real chances with corrected weights give it too, whatever p is
call = claims["call at 100"]
for real in (0.2, 0.5, 0.65, 0.9):
    L_up, L_down = q / real, (1 - q) / (1 - real)
    mean_L = real * L_up + (1 - real) * L_down
    price = D * (real * L_up * call(S_up) + (1 - real) * L_down * call(S_down))
    print(f"p = {real:.2f}: weights {L_up:.3f} and {L_down:.3f}, "
          f"average weight {mean_L:.3f}, price {price:.3f}")
    good &= abs(mean_L - 1) < 1e-12 and abs(price - cost_of_copy(call)) < 1e-9

# 3. The same by drawing years from the real world
rises = rng.random(200_000) < p
L = np.where(rises, q / p, (1 - q) / (1 - p))
sample = D * L * np.where(rises, call(S_up), call(S_down))
error = 1.96 * sample.std() / np.sqrt(len(sample))
print(f"From real-world draws: {sample.mean():.3f} ± {error:.3f}, "
      f"copy {cost_of_copy(call):.3f}")
good &= abs(sample.mean() - cost_of_copy(call)) < 2 * error
print("All passed:", bool(good))`,
};

const sensitivity: Cell = {
  id: "10.2/sensitivity",
  title: "What moves q, and what moves the real return",
  prints: ["rate  0%: q = 33.3%", "rate 10%: q = 68.4%"],
  code: String.raw`import matplotlib.pyplot as plt

for rate in (0.00, 0.05, 0.10):
    print(f"rate {rate:>3.0%}: q = {risk_neutral(r=rate):.1%}")
for up, down in ((115, 85), (130, 90), (120, 80)):
    weight = risk_neutral(S_up=up, S_down=down)
    print(f"outcomes {up} and {down}: q = {weight:.1%}")

chances = np.linspace(0.3, 0.8, 51)
fig, ax = plt.subplots(figsize=(7.5, 3.8))
for i, name in enumerate(("call at 100", "put at 100", "the share")):
    payoff = claims[name]
    earns = [average(payoff, c) / cost_of_copy(payoff) - 1 for c in chances]
    ax.plot(chances, 100 * np.array(earns), color=f"C{i}", label=name)
ax.axhline(100 * (1 / D - 1), color="C7", linestyle="--", label="the bank")
ax.axvline(q, color="C7", linewidth=1)
ax.set_xlabel("Real chance of a rise, p")
ax.set_ylabel("Average return in the real world, %")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "10.2/fit",
  title: "One of the two numbers can be measured from history",
  prints: ["SYNTHETIC", "q from today's prices: 0.504"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC history of 80 years, not a real share
maker = np.random.default_rng(seed=3)
rises = maker.random(80) < p
n = np.arange(1, 81)
seen = np.cumsum(rises) / n
error = 1.96 * np.sqrt(np.maximum(seen * (1 - seen), 1e-9) / n)

print("SYNTHETIC share. What does history say about a rise?")
for years in (10, 20, 80):
    print(f"after {years:>2} years: p = {seen[years - 1]:.2f} "
          f"± {error[years - 1]:.2f}")
print(f"q from today's prices: {q:.3f}, without any history")

needed = 1.96**2 * p * (1 - p) / (p - q) ** 2
print(f"Years needed to tell p = {p} from q: about {needed:.0f}")

fig, ax = plt.subplots(figsize=(7.5, 3.8))
ax.fill_between(n[4:], (seen - error)[4:], (seen + error)[4:],
                color="C0", alpha=0.2)
ax.plot(n[4:], seen[4:], color="C0", label="rises so far, with 95% band")
ax.axhline(p, color="C1", linestyle="--", label="p, the truth")
ax.axhline(q, color="C2", label="q, from prices")
ax.set_ylim(0.3, 1.0)
ax.set_xlabel("Years of history")
ax.set_ylabel("Chance of a rise")
ax.legend()
plt.show()`,
};

const reweigh: Cell = {
  id: "10.2/reweigh",
  title: "Your turn: price_from_real_years",
  code: String.raw`import numpy as np

def price_from_real_years(rises, V_up, V_down, p, q, D):
    """Price a claim from years drawn in the real world.

    rises   array of True and False, one for each year
    p, q    chance of a rise under P, and its weight under Q
    Give back the average over the years of discounted, reweighted payoffs.
    """
    raise NotImplementedError


rng = np.random.default_rng(seed=0)
rises = rng.random(100_000) < 0.65
D = np.exp(-0.05)
print(price_from_real_years(rises, 20, 0, 0.65, 0.504237, D))`,
  check: String.raw`import numpy as np
D = float(np.exp(-0.05))
q = (100 / D - 90) / 30
years = np.array([True] * 65 + [False] * 35)     # exactly 65% rises
got = price_from_real_years(years, 20, 0, 0.65, q, D)
expect(got is not None, "price_from_real_years gives nothing back. Does it end with a return line?")
expect(np.ndim(got) == 0, "Give back one number, the average over all years.")
expect(abs(got - 12.36598) > 1e-3, "This is the plain average under P, 12.37. Multiply each year by its weight first.")
expect(abs(got - 9.592901 / D) > 1e-3, "The average is right but not discounted. Multiply by D.")
expect(abs(got - D * 20 * 0.65 * 0.65 / q) > 1e-3, "The weight is upside down. A rise is too common in the real world, so it must count less: q / p.")
expect(abs(got - 9.592901) < 1e-4, f"With exactly 65 rises in 100 years the call must cost 9.593. Yours gives {got:.3f}.")
put = price_from_real_years(years, 0, 10, 0.65, q, D)
expect(abs(put - 4.715844) < 1e-4, f"The call is right, but the put costs 4.716 and yours gives {put:.3f}. A year with a fall needs its own weight: (1 - q) / (1 - p).")
bond = price_from_real_years(years, 1, 1, 0.65, q, D)
expect(abs(bond - D) < 1e-9, "A claim that always pays 1 must cost D.")
few = price_from_real_years(np.array([True, False]), 20, 0, 0.65, q, D)
expect(abs(few - D * 20 * (q / 0.65) / (q / 0.65 + (1 - q) / 0.35)) > 1e-9, "You divide by the sum of the weights. Divide by the number of years.")
expect(abs(few - D * 20 * q / 0.65 / 2) < 1e-9, "With two years, one rise and one fall, the average must be over these two years. Use p only inside the weights.")`,
  solution: String.raw`import numpy as np

def price_from_real_years(rises, V_up, V_down, p, q, D):
    """Price a claim from years drawn in the real world."""
    weight = np.where(rises, q / p, (1 - q) / (1 - p))
    payoff = np.where(rises, V_up, V_down)
    return D * np.mean(weight * payoff)


rng = np.random.default_rng(seed=0)
rises = rng.random(100_000) < 0.65
D = np.exp(-0.05)
print(price_from_real_years(rises, 20, 0, 0.65, 0.504237, D))`,
};

export const cells = { two, check, sensitivity, fit, reweigh };
