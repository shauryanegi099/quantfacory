import type { Cell } from "@/lib/python/types";

const payoffs: Cell = {
  id: "9.5/payoffs",
  title: "Payoffs, and what is left after the price",
  prints: ["The right to a room at 95 is worth 15.00", "The duty is worth 3.33", "call break-even 110.45"],
  code: String.raw`import numpy as np
import pandas as pd

def call_payoff(S, K):
    return np.maximum(S - K, 0)      # the larger of the two, for each price

def put_payoff(S, K):
    return np.maximum(K - S, 0)

# The hotel room: three equally likely prices on the day, booked at 95
rooms = np.array([60.0, 95.0, 140.0])
print(f"The right to a room at 95 is worth {call_payoff(rooms, 95).mean():.2f}")
print(f"The duty is worth {(rooms - 95).mean():.2f}")

# An option on a share. The prices paid for them come from the next cell
end = np.array([70, 90, 100, 105, 110, 130])
paid_call, paid_put = 10.45, 5.57
print(f"call break-even {100 + paid_call:.2f}, "
      f"put break-even {100 - paid_put:.2f}")
pd.DataFrame({"final price": end,
              "call pays": call_payoff(end, 100),
              "call profit": call_payoff(end, 100) - paid_call,
              "put pays": put_payoff(end, 100),
              "put profit": put_payoff(end, 100) - paid_put}).round(2)`,
};

const check: Cell = {
  id: "9.5/check",
  title: "The value today, and four checks",
  prints: ["Call 10.4506, put 5.5735", "Strike at the forward price: call 7.9656, put 7.9656"],
  code: String.raw`def price_by_averaging(payoff, S, T, sigma, r=0.05):
    """Average the payoff over all prices at expiry, under Q, and discount."""
    z = np.linspace(-8, 8, 4001)
    density = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
    S_T = S * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)
    return np.exp(-r * T) * np.trapezoid(payoff(S_T) * density, z)

def call(K, S=100, T=1.0, sigma=0.2, r=0.05):
    return price_by_averaging(lambda s: call_payoff(s, K), S, T, sigma, r)

def put(K, S=100, T=1.0, sigma=0.2, r=0.05):
    return price_by_averaging(lambda s: put_payoff(s, K), S, T, sigma, r)

# Check 1: the known values for this case are 10.4506 and 5.5735
print(f"Call {call(100):.4f}, put {put(100):.4f}")

# Check 2: with the strike at the forward price, call and put cost the same
F = 100 * np.exp(0.05)
print(f"Strike at the forward price: call {call(F):.4f}, put {put(F):.4f}")

# Check 3: with no uncertainty the right is worth what the duty is worth
print(f"No uncertainty: {call(100, sigma=1e-6):.4f}, "
      f"the duty {100 - 100 * np.exp(-0.05):.4f}")

# Check 4: the right to buy for nothing is the share itself
print(f"Strike 0: {call(0):.4f}")`,
};

const sensitivity: Cell = {
  id: "9.5/sensitivity",
  title: "What moves the value of a call?",
  prints: ["Base case 10.45", "volatility", "16.13"],
  code: String.raw`import matplotlib.pyplot as plt

base = dict(K=100, S=100, T=1.0, sigma=0.2, r=0.05)
print(f"Base case {call(**base):.2f}")
ranges = {"share price": ("S", 90, 110), "strike": ("K", 90, 110),
          "volatility": ("sigma", 0.1, 0.4), "years left": ("T", 0.25, 2.0),
          "interest rate": ("r", 0.02, 0.08)}
rows = [[name, low, high, call(**{**base, key: low}), call(**{**base, key: high})]
        for name, (key, low, high) in ranges.items()]

S = np.linspace(60, 140, 81)
fig, ax = plt.subplots()
for T, color in zip([1.0, 0.25, 0.02], ["C0", "C2", "C1"]):
    values = [call(100, S=s, T=T) for s in S]
    ax.plot(S, values, color=color, label=f"{T} years left")
ax.plot(S, call_payoff(S, 100), color="0.4", linestyle="--", label="payoff")
ax.set_xlabel("Price of the share")
ax.set_ylabel("Value of the call")
ax.legend()
plt.show()

columns = ["input", "low", "high", "value at low", "value at high"]
pd.DataFrame(rows, columns=columns).round(2)`,
};

const fit: Cell = {
  id: "9.5/fit",
  title: "How far is far?",
  prints: ["SYNTHETIC", "Fitted volatility", "strike  90%"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC weekly returns, not a real market: 5,000 weeks with a volatility
# of 20% a year. Large moves are more frequent than the bell curve says.
rng = np.random.default_rng(seed=12)
weeks = 5000
raw = rng.standard_t(5, size=weeks) / np.sqrt(5 / 3)      # spread 1, fat tails
moves = 0.20 / np.sqrt(52) * raw
print(f"SYNTHETIC: {weeks} weeks")

sigma = moves.std(ddof=1) * np.sqrt(52)                   # the bell curve's fit
error = 1.96 * sigma * np.sqrt((np.mean(raw**4) - 1) / (4 * weeks))
print(f"Fitted volatility: {sigma:.1%} ± {error:.1%}")

# One-week puts on a forward price of 100: the model against what happened
end = 100 * np.exp(moves - np.log(np.mean(np.exp(moves))))   # average is 100
rows = []
for K in [100, 97, 94, 92, 90]:
    model = put(K, T=1 / 52, sigma=sigma, r=0.0)
    paid = put_payoff(end, K)
    far = np.log(K / 100) / (sigma / np.sqrt(52))
    rows.append([K, far, model, paid.mean(), 1.96 * paid.std() / np.sqrt(weeks)])
    print(f"strike {K:3d}%: {far:5.1f} moves away, model {model:.5f}, "
          f"paid on average {paid.mean():.5f}")

table = np.array(rows)
fig, ax = plt.subplots()
ax.errorbar(table[:, 1], table[:, 3], yerr=table[:, 4], fmt="o", color="C1",
            label="Paid on average")
ax.plot(table[:, 1], table[:, 2], "--", color="C2", label="Bell curve")
ax.set_yscale("log")
ax.set_ylim(1e-5, 3)
ax.set_xlabel("Distance of the strike, in typical moves")
ax.set_ylabel("Value of the put")
ax.legend()
plt.show()`,
};

const cash: Cell = {
  id: "9.5/cash",
  title: "Your turn: cash_at_expiry",
  code: String.raw`import numpy as np

def cash_at_expiry(positions, settlement, size):
    """Cash paid on the last day for a list of index options.

    Each position is (kind, strike, number). kind is "call" or "put". number is
    positive for options you own and negative for options you have sold.
    settlement is the official final level, size the money for one point.
    Return one number, positive if you receive money.
    """
    raise NotImplementedError


book = [("call", 2000, 3), ("put", 1950, -2), ("call", 2100, -3)]
print(f"{cash_at_expiry(book, settlement=2034.6, size=50):,.2f}")`,
  check: String.raw`import numpy as np
book = [("call", 2000, 3), ("put", 1950, -2), ("call", 2100, -3)]
out = cash_at_expiry(book, 2034.6, 50)
expect(out is not None, "cash_at_expiry gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number. Yours has {np.size(out)}.")
expect(not close(out, 103.8, 1e-6), "That is the number of points. Multiply by the size to get money.")
raw = 50 * (3 * 34.6 - 2 * (1950 - 2034.6) - 3 * (2034.6 - 2100))
expect(not close(out, raw, 1e-6), "You let options pay negative amounts. The owner of an option never has to pay: use the larger of the difference and 0.")
expect(close(out, 5190, 1e-6), f"Only the call with strike 2,000 pays: 34.6 points, times 3, times 50. That is 5,190, and yours is {float(out):,.2f}.")
low = cash_at_expiry(book, 1900.0, 50)
expect(not close(low, 5000, 1e-6), "At 1,900 the puts pay 50 points each, and you have sold them. That money goes out, so the sign is negative.")
expect(close(low, -5000, 1e-6), "At a final level of 1,900 only the two puts you sold pay, 50 points each: that is -5,000.")
expect(close(cash_at_expiry(book, 2150.0, 50), 50 * (3 * 150 - 3 * 50), 1e-6), "At 2,150 both calls pay. You own three and have sold three.")
expect(close(cash_at_expiry([], 2000.0, 50), 0, 1e-9), "With no positions there is no cash. Start the total at zero.")`,
  solution: String.raw`import numpy as np

def cash_at_expiry(positions, settlement, size):
    """Cash paid on the last day for a list of index options.

    Return one number, positive if you receive money.
    """
    total = 0.0
    for kind, strike, number in positions:
        if kind == "call":
            points = max(settlement - strike, 0)
        else:
            points = max(strike - settlement, 0)
        total = total + number * points * size
    return total


book = [("call", 2000, 3), ("put", 1950, -2), ("call", 2100, -3)]
print(f"{cash_at_expiry(book, settlement=2034.6, size=50):,.2f}")`,
};

export const cells = { payoffs, check, sensitivity, fit, cash };
