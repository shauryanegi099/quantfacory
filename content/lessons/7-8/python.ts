import type { Cell } from "@/lib/python/types";

const weigh: Cell = {
  id: "7.8/weigh",
  title: "One set of real years, two sets of weights",
  prints: ["Average weight", "Realised variance", "Discounted share"],
  code: String.raw`import numpy as np

v0 = 0.04                                      # a volatility of 20%, squared

def real_years(n, nu=1.0, rho=-0.7, theta=0.35, steps=100, seed=78):
    """Simulate n years under P. The variance v is random, dv = nu v dW, and W
    has the correlation rho with the noise B of the share. The share earns
    theta per unit of volatility beyond the bank."""
    rng = np.random.default_rng(seed=seed)
    h = 1 / steps
    B, B2, log_S, V = (np.zeros(n) for _ in range(4))
    v = np.full(n, v0)
    for _ in range(steps):
        dB, dB2 = np.sqrt(h) * rng.standard_normal((2, n))
        log_S += np.sqrt(v) * (dB + theta * h) - v * h / 2
        V += v * h                             # realised variance so far
        dW = rho * dB + np.sqrt(1 - rho**2) * dB2
        v = v * np.exp(nu * dW - nu**2 * h / 2)
        B += dB
        B2 += dB2
    return B, B2, 100 * np.exp(log_S), V       # the share in today's money

def weights(B, B2, theta, lam):
    """dQ/dP for one year: theta leaves B, lam leaves B2."""
    return np.exp(-theta * B - lam * B2 - (theta**2 + lam**2) / 2)

n, theta, lam = 100_000, 0.35, -0.4
B, B2, S, V = real_years(n)
L = weights(B, B2, theta, lam)
print(f"Average weight   {L.mean():.3f}\n")
print("                       under P    under Q")
print(f"Discounted share    {S.mean():10.1f} {(L * S).mean():10.1f}")
print(f"Realised variance   {100 * V.mean():10.2f} {100 * (L * V).mean():10.2f}")
print(f"B plus theta        {(B + theta).mean():10.2f}"
      f" {(L * (B + theta)).mean():10.2f}")
print(f"Its variance        {B.var():10.2f}"
      f" {(L * (B + theta)**2).mean():10.2f}")`,
};

const check: Cell = {
  id: "7.8/check",
  title: "Exact values, and a drift that Novikov cannot judge",
  prints: ["All within 3 standard errors: True", "Largest weight"],
  code: String.raw`def compare(name, x, exact):
    se = x.std() / np.sqrt(len(x))
    z = (x.mean() - exact) / se
    print(f"{name:<38}{x.mean():8.4f} {exact:8.4f} {z:+5.1f}")
    return abs(z)

print(f"{'':<38}{'sample':>8} {'exact':>8}   SE")
z = [compare("average weight", L, 1),
     compare("share under Q, over 100", L * S / 100, 1),
     compare("B plus theta under Q", L * (B + theta), 0),
     compare("its square", L * (B + theta)**2, 1),
     compare("its fourth power, 3 for a bell", L * (B + theta)**4, 3)]

def expected_variance(nu, rho, theta, lam):
    push = -nu * (rho * theta + np.sqrt(1 - rho**2) * lam)
    return v0 * (np.expm1(push) / push if push else 1)

z.append(compare("variance under Q, times 100", 100 * L * V,
                 100 * expected_variance(1, -0.7, theta, lam)))

# A random drift: theta = B itself, for two years. Novikov's average is
# infinite here. The weights average 1 all the same
rng = np.random.default_rng(seed=7)
steps, T = 500, 2.0
B_, gain, clock = np.zeros((3, 40_000))
for dB in np.sqrt(T / steps) * rng.standard_normal((steps, 40_000)):
    gain += B_ * dB
    clock += B_**2 * T / steps
    B_ += dB
L_ = np.exp(-gain - clock / 2)
z.append(compare("theta = B: average weight", L_, 1))
z.append(compare("theta = B: B squared under Q", L_ * B_**2,
                 (1 - np.exp(-2 * T)) / 2))
print("\nAll within 3 standard errors:", max(z) < 3)
print(f"Largest weight {L_.max():.2f}. Without steps it is at most "
      f"e^(T/2) = {np.exp(T / 2):.2f}")`,
};

const sensitivity: Cell = {
  id: "7.8/sensitivity",
  title: "What opens the gap between the two averages?",
  prints: ["rho", "Useful paths"],
  code: String.raw`import matplotlib.pyplot as plt

def expected_variance(nu, rho, theta, lam):
    push = -nu * (rho * theta + np.sqrt(1 - rho**2) * lam)
    return v0 * (np.expm1(push) / push if push else 1)

nus = np.linspace(0, 1.5, 50)
cases = [("no link, share risk only", 0.0, 0.0, "C4"),
         ("link -0.7, share risk only", -0.7, 0.0, "C1"),
         ("no link, volatility risk too", 0.0, -0.4, "C0"),
         ("link -0.7, both risks", -0.7, -0.4, "C2")]
fig, axes = plt.subplots(1, 2, figsize=(9.5, 3.6))
for name, rho, lam, color in cases:
    axes[0].plot(nus, [100 * expected_variance(x, rho, 0.35, lam)
                       for x in nus], color=color, label=name)
axes[0].set(xlabel="How random volatility is (nu)",
            ylabel="Expected variance under Q, times 100", ylim=(3.6, 7))
axes[0].legend(fontsize=8)
years = np.linspace(0, 30, 100)
for th, color in [(0.2, "C2"), (0.35, "C1"), (0.6, "C0")]:
    axes[1].plot(years, 10_000 * np.exp(-th**2 * years), color=color,
                 label=f"theta = {th}")
axes[1].set(xlabel="Years", ylabel="Useful paths, out of 10,000")
axes[1].legend(fontsize=8)
plt.tight_layout()
plt.show()

print("Expected variance under Q, times 100. Under P it is 4.00")
print("  rho   lam = 0    -0.2    -0.4")
for rho in [0.3, 0.0, -0.3, -0.7]:
    row = [100 * expected_variance(1, rho, 0.35, l) for l in [0, -0.2, -0.4]]
    print(f"{rho:5.1f} " + "".join(f"{x:8.2f}" for x in row))
print("\nUseful paths out of 10,000, for theta = 0.35")
for T in [1, 10, 30]:
    print(f"{T:3} years {10_000 * np.exp(-0.35**2 * T):8.0f}")`,
};

const fit: Cell = {
  id: "7.8/fit",
  title: "Measure the gap from twenty years",
  prints: ["SYNTHETIC", "Price over realised", "Without the worst"],
  code: String.raw`import numpy as np

# SYNTHETIC, not real prices: 240 months. At the start of a month a contract
# on its realised variance costs 1.30 times the average expected under P.
rng = np.random.default_rng(seed=12)
months, level, price, realised = 240, 0.0, [], []
for shock, storm in zip(rng.standard_normal(240), rng.random(240)):
    level = 0.85 * level + 0.35 * shock         # calm and nervous times
    expected = 3.3 * np.exp(level)              # under P, this month
    jumpy = 5.0 if storm < 0.03 else 0.876      # few stormy months, mean 1
    noise = np.exp(0.35 * rng.standard_normal() - 0.35**2 / 2)
    price.append(1.30 * expected)
    realised.append(expected * jumpy * noise)
price, realised = np.array(price), np.array(realised)
print("SYNTHETIC: 240 months, true ratio 1.30")
print(f"Average price {price.mean():.2f}, average realised variance "
      f"{realised.mean():.2f}")

def ratio(p, r):
    return p.mean() / r.mean()

pick = rng.integers(0, months, size=(5000, months))
draws = price[pick].mean(axis=1) / realised[pick].mean(axis=1)
low, high = np.quantile(draws, [0.025, 0.975])
print(f"Price over realised  {ratio(price, realised):.2f}, "
      f"95% range {low:.2f} to {high:.2f}")

keep = np.argsort(realised)[:-5]
storms = realised.sum() - realised[keep].sum()
print(f"The 5 worst months hold {storms / realised.sum():.0%}"
      " of all realised variance")
print(f"Without the worst 5 months  {ratio(price[keep], realised[keep]):.2f}")
print(f"Months with a price above what came: {(price > realised).mean():.0%}")
print(f"Average of price/realised, month by month: "
      f"{(price / realised).mean():.2f}")`,
};

const density: Cell = {
  id: "7.8/density",
  title: "Your turn: girsanov_weights",
  code: String.raw`import numpy as np

def girsanov_weights(dB, theta, h):
    """The weight dQ/dP of each path, for which B plus the sum of
    theta * h is a Brownian motion under Q.

    dB has one row for each path and one column for each step of length h.
    theta has the same shape: theta[:, i] is known at the start of step i.
    Give back one weight for each path."""
    raise NotImplementedError


dB = np.array([[0.1, -0.2], [0.3, 0.1]])
theta = np.array([[0.5, 0.5], [0.5, 1.0]])
print(girsanov_weights(dB, theta, h=0.04))`,
  check: String.raw`import numpy as np
dB = np.array([[0.1, -0.2], [0.3, 0.1], [0.0, 0.0]])
theta = np.array([[0.5, 0.5], [0.5, 1.0], [2.0, -1.0]])
h = 0.04
got = girsanov_weights(dB, theta, h)
expect(got is not None, "girsanov_weights gives nothing back. Does it end with a return line?")
got = np.asarray(got, dtype=float)
expect(got.shape != dB.shape, "You give one number for each step. The weight of a path is one number: add up over the steps, along axis 1, before you take the exponential.")
expect(got.shape == (3,), f"There are 3 paths, so there should be 3 weights. The shape of your answer is {got.shape}.")
gain = (theta * dB).sum(axis=1)
clock = (theta**2).sum(axis=1) * h
right = np.exp(-gain - clock / 2)
expect(not np.allclose(got, np.exp(gain - clock / 2)), "This is the weight that adds a drift of theta to B. Here a drift is taken away, so the first sign is a minus.")
expect(not np.allclose(got, np.exp(-gain - clock)), "The second term needs the factor one half. Without it the weights average less than 1.")
expect(not np.allclose(got, np.exp(-gain + clock / 2)), "The second term is subtracted too. With a plus the weights average more than 1.")
expect(not np.allclose(got, np.exp(-gain)), "The term with theta squared is missing. It is what makes the weights average 1.")
expect(not np.allclose(got, np.exp(-gain - (theta**2).sum(axis=1) / 2)), "Multiply theta squared by the length h of a step before you add up.")
expect(not np.allclose(got, right / right.mean()), "Do not divide by the average. The formula gives weights that average 1 in the long run, and with few paths the average may differ.")
expect(np.allclose(got, right), f"For the first path the weight is exp(-(0.05 - 0.1) - 0.5 * 0.02) = {right[0]:.4f}. Yours is {got[0]:.4f}.")`,
  solution: String.raw`import numpy as np

def girsanov_weights(dB, theta, h):
    """The weight dQ/dP of each path, for which B plus the sum of
    theta * h is a Brownian motion under Q.

    dB has one row for each path and one column for each step of length h.
    theta has the same shape: theta[:, i] is known at the start of step i.
    Give back one weight for each path."""
    gain = (theta * dB).sum(axis=1)            # the Itô sum of theta dB
    clock = (theta**2).sum(axis=1) * h
    return np.exp(-gain - clock / 2)


dB = np.array([[0.1, -0.2], [0.3, 0.1]])
theta = np.array([[0.5, 0.5], [0.5, 1.0]])
print(girsanov_weights(dB, theta, h=0.04))`,
};

export const cells = { weigh, check, sensitivity, fit, density };
