import type { Cell } from "@/lib/python/types";

const copy: Cell = {
  id: "10.1/copy",
  title: "Build the copy",
  prints: ["call at 100            0.6667   -57.07    9.593", "put at 100            -0.3333    38.05    4.716"],
  code: String.raw`import numpy as np

S0, S_up, S_down = 100.0, 120.0, 90.0
r, T = 0.05, 1.0
D = np.exp(-r * T)                       # value today of 1 paid at T

def replicate(V_up, V_down, S_up=S_up, S_down=S_down, D=D):
    """Shares and cash that end as V_up and V_down, and what they cost."""
    shares = (V_up - V_down) / (S_up - S_down)
    cash = D * (V_up - shares * S_up)
    return shares, cash, shares * S0 + cash

claims = {
    "call at 100": lambda S: max(S - 100, 0),
    "put at 100": lambda S: max(100 - S, 0),
    "pays 10 if up": lambda S: 10.0 * (S > 100),
    "the share itself": lambda S: S,
}

print("claim                  shares     cash    price    at 120    at 90")
for name, payoff in claims.items():
    shares, cash, price = replicate(payoff(S_up), payoff(S_down))
    end_up = shares * S_up + cash / D
    end_down = shares * S_down + cash / D
    print(f"{name:<20} {shares:>8.4f} {cash:>8.2f} {price:>8.3f} "
          f"{end_up:>9.2f} {end_down:>8.2f}")`,
};

const check: Cell = {
  id: "10.1/check",
  title: "Hold it against what we know",
  prints: ["All passed: True"],
  code: String.raw`good = True

# 1. A thousand random claims: the copy must end right in both outcomes
rng = np.random.default_rng(seed=101)
V = rng.uniform(-50, 50, size=(1000, 2))
shares, cash, price = replicate(V[:, 0], V[:, 1])
miss_up = np.abs(shares * S_up + cash / D - V[:, 0]).max()
miss_down = np.abs(shares * S_down + cash / D - V[:, 1]).max()
print(f"Largest miss: {miss_up:.1e} up, {miss_down:.1e} down")
good &= max(miss_up, miss_down) < 1e-9

# 2. Another route: let numpy solve the two equations
ends = np.array([[S_up, 1 / D], [S_down, 1 / D]])
other = np.linalg.solve(ends, V.T)            # row 0 shares, row 1 cash
good &= np.allclose(other[0], shares) and np.allclose(other[1], cash)

# 3. Put-call parity from lesson 9.7 must come out by itself
c = replicate(20, 0)[2]
p = replicate(0, 10)[2]
print(f"call - put = {c - p:.4f}, share - discounted strike = "
      f"{S0 - 100 * D:.4f}")
good &= abs(c - p - (S0 - 100 * D)) < 1e-9
print("All passed:", bool(good))`,
};

const sensitivity: Cell = {
  id: "10.1/sensitivity",
  title: "What moves the price, and what does not",
  prints: ["outcomes 130 and 80", "14.34"],
  code: String.raw`import matplotlib.pyplot as plt

base = replicate(20, 0)[2]
print(f"base case                {base:>6.2f}")
for up, down in ((115, 95), (125, 85), (130, 80)):
    price = replicate(max(up - 100, 0), 0, up, down)[2]
    print(f"outcomes {up} and {down:<3}     {price:>6.2f}")
for rate in (0.00, 0.08):
    price = replicate(20, 0, D=np.exp(-rate * T))[2]
    print(f"interest rate {rate:.0%}         {price:>6.2f}")

# The real chance of a rise, under P: does it matter?
rng = np.random.default_rng(seed=1)
chances = np.linspace(0.05, 0.95, 19)
u = rng.random(20_000)
average, spread = [], []
for chance in chances:
    final = np.where(u < chance, S_up, S_down)
    payoff = np.maximum(final - 100, 0)
    average.append(D * payoff.mean())
    shares, cash, price = replicate(20, 0)
    spread.append(np.ptp(shares * final + cash / D - payoff))
print(f"Largest hedging error at any chance: {max(spread):.1e}")

fig, ax = plt.subplots(figsize=(7.5, 3.8))
ax.plot(chances, average, color="C1", label="discounted average payoff")
ax.axhline(base, color="C2", label="cost of the copy")
ax.set_xlabel("Real chance of a rise")
ax.set_ylabel("Value today")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "10.1/fit",
  title: "Two outcomes against a real shape",
  prints: ["SYNTHETIC", "Without the copy", "With the copy"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC monthly log returns, not a real share. Five years of them.
maker = np.random.default_rng(seed=5)
sd_true, months = 0.20 / np.sqrt(12), 60
seen = 0.005 + sd_true * maker.standard_normal(months)

# Fit the two outcomes: one standard deviation up, one down
sd = seen.std(ddof=1)
error = 1.96 * sd / np.sqrt(2 * (months - 1))
up, down = S0 * np.exp(sd), S0 * np.exp(-sd)
D_month = np.exp(-r / 12)
shares, cash, price = replicate(up - 100, 0, up, down, D_month)
print(f"SYNTHETIC share, {months} months")
print(f"Monthly swing {sd:.4f} ± {error:.4f}  (the truth is {sd_true:.4f})")
print(f"Outcomes {up:.2f} and {down:.2f}: hold {shares:.3f} shares, "
      f"price {price:.2f}")

# Now sell the call and let 100,000 new months happen. They do not stop
# at two outcomes.
final = S0 * np.exp(0.005 + sd_true * maker.standard_normal(100_000))
owed = np.maximum(final - 100, 0)
bare = price / D_month - owed
hedged = shares * final + cash / D_month - owed
for name, result in (("Without the copy", bare), ("With the copy", hedged)):
    print(f"{name:<17} average {result.mean():>5.2f}  spread "
          f"{result.std():>5.2f}  worst 1% below "
          f"{np.quantile(result, 0.01):>7.2f}")

order = np.argsort(final)[::200]
fig, ax = plt.subplots(figsize=(7.5, 3.8))
ax.plot(final[order], bare[order], color="C1", label="without the copy")
ax.plot(final[order], hedged[order], color="C2", label="with the copy")
ax.axhline(0, color="C7", linewidth=1)
ax.plot([down, up], [0, 0], "o", color="C0", label="the two outcomes")
ax.set_xlabel("Share price after a month")
ax.set_ylabel("Profit of the seller")
ax.legend()
plt.show()`,
};

const statePrices: Cell = {
  id: "10.1/state-prices",
  title: "Your turn: state_prices",
  code: String.raw`import numpy as np

def state_prices(S0, S_up, S_down, r, T):
    """Cost today of 1 paid only in the up outcome, and of 1 paid only
    in the down outcome. Give back (price_up, price_down).

    If the market itself allows an arbitrage, raise ValueError.
    """
    raise NotImplementedError


price_up, price_down = state_prices(100, 120, 90, 0.05, 1.0)
print(price_up, price_down)
print("a call paying 20 or 0:", 20 * price_up + 0 * price_down)`,
  check: String.raw`import numpy as np
out = state_prices(100, 120, 90, 0.05, 1.0)
expect(out is not None, "state_prices gives nothing back. Does it end with a return line?")
expect(isinstance(out, (tuple, list, np.ndarray)) and len(out) == 2, "Give back two numbers: price_up and price_down.")
pu, pd = float(out[0]), float(out[1])
D = float(np.exp(-0.05))
expect(not abs(pu - 0.5) < 1e-9, "0.5 is a chance, not a price. Build a copy of the claim that pays 1 at the top and 0 at the bottom.")
expect(abs(pu + pd - D) < 1e-6, f"Holding both claims pays 1 for certain, so together they must cost {D:.4f}. Yours cost {pu + pd:.4f}. Did you discount?")
expect(abs(pu * 120 + pd * 90 - 100) < 1e-6, f"120 of the first and 90 of the second are the share, so they must cost 100. Yours cost {pu * 120 + pd * 90:.2f}. Are up and down swapped?")
expect(abs(pu - 0.479645) < 1e-5, f"price_up should be 0.4796 here. Yours is {pu:.4f}.")
a, b = state_prices(50, 60, 45, 0.04, 0.5)
d = float(np.exp(-0.02))
expect(abs(a + b - d) < 1e-9 and abs(60 * a + 45 * b - 50) < 1e-9, "It works for the example but not for S0 = 50, outcomes 60 and 45, r = 0.04, T = 0.5. Do you use T in the discount factor?")
for args, why in (((100, 110, 106, 0.05, 1.0), "Both outcomes, 110 and 106, beat the bank, so the market has an arbitrage. Raise ValueError there."),
                  ((100, 104, 90, 0.05, 1.0), "Even the better outcome, 104, is below 105.13 from the bank, so the market has an arbitrage. Raise ValueError there."),
                  ((100, 120, 100, 0.0, 1.0), "At a rate of 0 the lower outcome, 100, equals the bank. The share is then never worse and sometimes better, so this is an arbitrage too. Use < and not <=.")):
    try:
        state_prices(*args)
        caught = False
    except ValueError:
        caught = True
    expect(caught, why)`,
  solution: String.raw`import numpy as np

def state_prices(S0, S_up, S_down, r, T):
    """Cost today of 1 paid only in the up outcome, and of 1 paid only
    in the down outcome. Give back (price_up, price_down)."""
    D = np.exp(-r * T)
    if not S_down < S0 / D < S_up:
        raise ValueError("this market allows an arbitrage")

    shares = 1 / (S_up - S_down)              # copy of "1 if up"
    cash = -D * shares * S_down
    price_up = shares * S0 + cash
    return price_up, D - price_up             # both together pay 1


price_up, price_down = state_prices(100, 120, 90, 0.05, 1.0)
print(price_up, price_down)
print("a call paying 20 or 0:", 20 * price_up + 0 * price_down)`,
};

export const cells = { copy, check, sensitivity, fit, statePrices };
