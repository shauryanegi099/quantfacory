import type { Project } from "./types";

const data = String.raw`import numpy as np
from scipy.optimize import least_squares

NAMES = ["1 month", "3 months", "6 months", "1 year"]
TIMES = np.array([1 / 12, 1 / 4, 1 / 2, 1.0])
STRIKES = np.array([70, 75, 80, 85, 90, 95, 97.5, 100, 102.5,
                    105, 110, 115, 120, 125])
no = np.nan                                    # nobody quotes this one
QUOTES = np.array([
    [no, no, 29.1, 26.8, 24.0, 21.9, 20.5,
     19.2, 18.0, 16.9, 15.2, 14.4, 14.2, no],
    [29.9, 27.9, 26.2, 24.8, 23.0, 21.5, 20.6,
     19.6, 19.0, 18.2, 16.8, 15.7, 15.0, 14.6],
    [28.2, 26.7, 25.5, 23.9, 22.7, 24.1, 20.6,
     20.0, 19.6, 19.0, 17.9, 17.0, 16.2, 15.7],
    [26.9, 25.8, 24.8, 23.6, 22.7, 21.5, 21.1,
     20.6, 20.3, 19.8, 19.0, 18.2, 17.7, 17.1],
])

print("SYNTHETIC: a made-up index. Implied volatility in percent")
print("strike  " + "".join(f"{name:>10s}" for name in NAMES))
for j, K in enumerate(STRIKES):
    print(f"{K:>6g}  " + "".join("         -" if np.isnan(v) else f"{v:>10.1f}"
                                 for v in QUOTES[:, j]))
`;

const priceShow = String.raw`def usable(i):
    """The strikes, volatilities and prices of expiry i that are quoted."""
    ok = ~np.isnan(QUOTES[i])
    K, vol = STRIKES[ok], QUOTES[i, ok]
    return K, vol, call_price(K, TIMES[i], vol / 100)


print("Calls on a forward of 100, and what one point of volatility is worth")
for i, name in enumerate(NAMES):
    for K in (90, 100, 110):
        vol = QUOTES[i, STRIKES == K][0] / 100
        point = (call_price(K, TIMES[i], vol + 0.005)
                 - call_price(K, TIMES[i], vol - 0.005))
        print(f"  {name:<9s} strike {K:<4d} {call_price(K, TIMES[i], vol):>7.3f}"
              f"   one point {point:.3f}")
`;
const lawShow = String.raw`for i, name in enumerate(NAMES):
    K, vol, C = usable(i)
    gap = above_line(K, C)
    j = np.argmax(gap)
    print(f"{name:<9s} highest above its line: strike {K[j + 1]:g}, "
          f"by {gap[j]:+.3f}")
i, j = np.argwhere(QUOTES == 24.1)[0]
print(f"Suspect: {NAMES[i]}, strike {STRIKES[j]:g}, quoted at {QUOTES[i, j]}")
QUOTES[i, j] = np.nan                          # out, until somebody has checked
total = (QUOTES / 100)**2 * TIMES[:, None]     # variance until expiry
later = np.diff(total, axis=0)
print(f"Smallest rise of variance from one expiry to the next: "
      f"{np.nanmin(later):.4f}")
`;
const smileStart = String.raw`def svi(k, p):
    """Variance until expiry, for k = log(strike / forward). Lesson 14.4."""
    a, b, rho, m, s = p
    return a + b * (rho * (k - m) + np.sqrt((k - m)**2 + s**2))


LOW, HIGH = [-1, 0, -0.999, -1, 0.005], [1, 5, 0.999, 1, 2]
`;
const smileShow = String.raw`import matplotlib.pyplot as plt
SMILES = []
fig, ax = plt.subplots(figsize=(8, 3.8))
for i, name in enumerate(NAMES):
    K, vol, _ = usable(i)
    k, T = np.log(K / 100), TIMES[i]
    SMILES.append(fit_smile(k, vol / 100, T))
    miss = 100 * np.sqrt(svi(k, SMILES[i]) / T) - vol
    line = np.linspace(k[0], k[-1], 100)
    curve = 100 * np.sqrt(svi(line, SMILES[i]) / T)
    ax.plot(100 * np.exp(line), curve, label=name)
    ax.plot(K, vol, "k.", markersize=4)
    print(f"{name:<9s} typical miss {np.sqrt(np.mean(miss**2)):.2f} points, "
          f"largest {np.abs(miss).max():.2f}")
ax.set(xlabel="strike", ylabel="implied volatility in %")
ax.legend()
plt.show()
missing = np.sqrt(svi(np.log(0.95), SMILES[2]) / TIMES[2])
print(f"The smile puts the suspect quote at {missing:.1%}")
`;
const lawOfPriceShow = String.raw`def smile_price(K, i):
    total = svi(np.log(K / 100), SMILES[i])
    return call_price(K, TIMES[i], np.sqrt(total / TIMES[i]))


def flat_price(K, i):
    return call_price(K, TIMES[i], QUOTES[i, STRIKES == 100][0] / 100)


print("Chance to end below     80      90     110")
for i, name in enumerate(NAMES):
    for label, price in [("smile", smile_price), ("flat", flat_price)]:
        chance = chance_below(np.array([80., 90., 110.]), lambda K: price(K, i))
        print(f"  {name:<9s}{label:<8s}" + "".join(f"{c:>8.1%}" for c in chance))
steps = np.arange(72., 125.)
lowest = [np.diff(chance_below(steps, lambda K: smile_price(K, i))).min()
          for i in range(4)]
print("Does every interval of one point have a positive chance?",
      all(c > 0 for c in lowest))
`;
const hestonStart = String.raw`def phi(u, T, p):
    """Characteristic function of log(price / forward). Lesson 14.7."""
    v0, kappa, theta, xi, rho = p
    b = kappa - 1j * rho * xi * u
    d = np.sqrt(b**2 + xi**2 * (1j * u + u**2))
    g, e = (b - d) / (b + d), np.exp(-d * T)
    A = kappa * theta / xi**2 * ((b - d) * T - 2 * np.log((1 - g * e) / (1 - g)))
    return np.exp(A + v0 / xi**2 * (b - d) * (1 - e) / (1 - g * e))


# Points and weights for integrals from 0 to 160
points, weights = np.polynomial.legendre.leggauss(64)
EDGES = [(0, 2), (2, 10), (10, 40), (40, 160)]
U = np.concatenate([(b - a) / 2 * points + (a + b) / 2 for a, b in EDGES])
DU = np.concatenate([(b - a) / 2 * weights for a, b in EDGES])
`;
const hestonShow = String.raw`strikes = np.array([80.0, 100.0, 120.0])
print("Almost no restlessness, against the ruler with 20%")
print("  ", heston_price(strikes, 1.0, (0.04, 2, 0.04, 0.001, 0)).round(4))
print("  ", np.array([call_price(K, 1.0, 0.2) for K in strikes]).round(4))
print("A restless one that falls and shakes at the same time")
print("  ", heston_price(strikes, 1.0, (0.04, 2, 0.04, 0.5, -0.7)).round(4))
`;
const fitShow = String.raw`TABLE = [usable(i) for i in range(4)]
POINT = [call_price(K, T, vol / 100 + 0.005) - call_price(K, T, vol / 100 - 0.005)
         for (K, vol, _), T in zip(TABLE, TIMES)]


def misses(p, table=TABLE, use=range(4)):
    """Model price minus quote, in points of volatility, for each expiry."""
    return [(heston_price(table[i][0], TIMES[i], p) - table[i][2]) / POINT[i]
            for i in use]


START = (0.04, 2, 0.05, 0.5, -0.5)
FIT = calibrate(misses, START)
print("v0 {:.4f}  kappa {:.2f}  theta {:.4f}  xi {:.3f}  rho {:.3f}".format(*FIT))
for name, (K, _, _), miss in zip(NAMES, TABLE, misses(FIT)):
    print(f"  {name:<9s} typical miss {np.sqrt(np.mean(miss**2)):.2f} points, "
          f"lowest strike {miss[0]:+.1f}, highest {miss[-1]:+.1f}")
`;
const firmShow = String.raw`for start in [(0.02, 8, 0.04, 1.5, -0.2), (0.09, 0.5, 0.09, 0.2, -0.8)]:
    print("From another start: ", calibrate(misses, start).round(3))

SHAKEN = shaken(40, 0.2, seed=2)
low, high = np.quantile(SHAKEN, [0.025, 0.975], axis=0)
print("Quotes shaken by 0.2 points")
for j, name in enumerate(["v0", "kappa", "theta", "xi", "rho"]):
    print(f"  {name:<6s} {low[j]:>7.4f} to {high[j]:>7.4f}")
print(f"  correlation of kappa and xi {np.corrcoef(SHAKEN.T)[1, 3]:+.2f}")

late = calibrate(lambda p: misses(p, use=(1, 2, 3)), START)
print("Fitted without the first month:", late.round(3))
print("  its misses there:", misses(late)[0].round(1))
`;
const barrierShow = String.raw`def knock_out(end, lowest):
    """A put with strike 100 that dies at 80. In cents."""
    alive = 100 * np.maximum(100 - end, 0) * (lowest > 80)
    return alive.mean(), 2 * alive.std() / len(alive)**0.5


end, lowest = simulate(FIT, 1.0, 252, 50_000, seed=5)
put = 100 * np.maximum(100 - end, 0)
print(f"Plain put by simulation {put.mean():.0f} "
      f"+- {2 * put.std() / len(put)**0.5:.0f}, "
      f"by the integral {100 * heston_price(np.array([100.]), 1.0, FIT)[0]:.0f}")
print("The put that dies at 80")
print("  Heston                {:.0f} +- {:.0f}".format(*knock_out(end, lowest)))
for vol in (0.171, 0.206, 0.248, 0.269):
    calm = (vol**2, 1, vol**2, 1e-6, 0)        # a volatility that never moves
    print(f"  one volatility {vol:.1%}  {{:.0f}} +- {{:.0f}}".format(
        *knock_out(*simulate(calm, 1.0, 252, 50_000, seed=5))))
others = [knock_out(*simulate(p, 1.0, 252, 50_000, seed=5))[0]
          for p in SHAKEN[:6]]
print(f"  Heston, six shaken fits: {min(others):.0f} to {max(others):.0f}")
`;

const callSolution = String.raw`Z = np.linspace(-6, 6, 1201)
WEIGHTS = np.exp(-Z**2 / 2) / np.exp(-Z**2 / 2).sum()


def call_price(K, T, vol):
    spread = np.asarray(vol) * np.sqrt(T)
    end = 100 * np.exp(spread[..., None] * Z - spread[..., None]**2 / 2)
    return np.maximum(end - np.asarray(K)[..., None], 0) @ WEIGHTS
`;

export const surface: Project = {
  slug: "volatility-surface",
  letter: "C",
  title: "An implied volatility surface",
  question: "One model fits 52 quotes to a fraction of a point. What have you learned, and what have you not?",
  about: [
    "Options on one index are quoted with four expiries and up to 14 strikes. Each quote is a volatility, and no two are alike. Together they form a surface.",
    "You will turn the quotes into prices, find the one that cannot be right, draw a smile through the rest, and read from it what the market pays for a crash. Then you fit the Heston model to the whole surface, find out how firmly the quotes hold its five numbers, and price a contract that depends on the way and not only on the end.",
  ],
  hours: "12 hours",
  needs: ["14.4", "14.5", "14.7", "15.8", "15.9"],
  data: {
    intro: [
      "Everything is measured against the forward price, which is set to 100. Interest is left out, so a price is what you would pay at expiry.",
      "Read the table before you go on. One quote was typed wrong. Can you see it?",
    ],
    cell: {
      id: "projects/surface/data",
      title: "One made-up afternoon",
      code: data,
      prints: ["SYNTHETIC", "1 month", "    95        21.9"],
    },
  },
  milestones: [
    {
      title: "From volatility to money",
      task: [
        "Laws hold for prices, so the quotes have to become prices first. Under the pricing measure with a constant volatility the price ends at $100\\,e^{sz - s^2/2}$, where $s=\\text{vol}\\sqrt{T}$ and $z$ is standard normal. Write `call_price(K, T, vol)` as an average over the grid `Z`. It is the ruler of the option pricing library.",
        "`K` and `vol` may be single numbers or lists of the same length. If your own function from the workshop has passed its tests, compare the two. You get no solution for that part.",
      ],
      cell: {
        id: "projects/surface/price",
        title: "Your price",
        code: `Z = np.linspace(-6, 6, 1201)
WEIGHTS = np.exp(-Z**2 / 2) / np.exp(-Z**2 / 2).sum()


def call_price(K, T, vol):
    raise NotImplementedError


${priceShow}`,
        solution: `${callSolution}

${priceShow}`,
        check: String.raw`c = float(call_price(100, 1.0, 0.2))
expect(close(c, 7.9656, 1e-3), f"A call with strike 100, one year and 20% costs 7.966. You return {c:.4f}.")
expect(close(call_price(100, 0.25, 0.4), 7.9656, 1e-3), "Four times the variance in a quarter of the time gives the same price. Is the square root of T there?")
c = np.asarray(call_price(np.array([80.0, 120.0]), 0.5, np.array([0.3, 0.15])), float)
expect(c.shape == (2,), "For two strikes with two volatilities, return two prices.")
expect(close(c[0], float(call_price(80.0, 0.5, 0.3)), 1e-9) and close(c[1], float(call_price(120.0, 0.5, 0.15)), 1e-9), "In a list, each strike should be paired with its own volatility.")
`,
        prints: ["1 month   strike 100    2.21", "1 year    strike 100    8.20"],
      },
      comment: [
        "One point of volatility is worth 0.11 on a one-month option at 100 and 0.40 on a one-year option. The same slip of the finger costs different amounts in different places of the table. You will need this list again when you fit.",
      ],
    },
    {
      title: "Find the quote that cannot be right",
      task: [
        "Take three neighbouring strikes. The price of the middle call can never lie above the straight line between the outer two. If it does, buy the outer ones, sell the middle one, and you are paid for something that can only pay you more. That is a butterfly.",
        "Write `above_line(K, C)`: for every strike except the first and the last, the price minus the value of that line at this strike. The strikes are not evenly spaced.",
      ],
      cell: {
        id: "projects/surface/laws",
        title: "Your search for free money",
        code: `def above_line(K, C):
    raise NotImplementedError


${lawShow}`,
        solution: `def above_line(K, C):
    share = (K[2:] - K[1:-1]) / (K[2:] - K[:-2])       # weight of the left one
    return C[1:-1] - (share * C[:-2] + (1 - share) * C[2:])


${lawShow}`,
        check: String.raw`K = np.array([80.0, 90.0, 95.0, 110.0])
expect(np.allclose(above_line(K, 100 - 0.5 * K), 0), "Prices on one straight line lie above it by nothing. Mind the uneven strikes.")
g = np.asarray(above_line(K, np.array([20.0, 13.0, 9.0, 3.0])), float)
expect(g.shape == (2,), "Leave out the first and the last strike.")
expect(close(g[0], 13 - (20 / 3 + 9 * 2 / 3), 1e-9), f"At strike 90 the line between 80 and 95 is at 12.67, so a price of 13 lies 0.33 above it. You return {g[0]:.3f}.")
`,
        prints: ["6 months  highest above its line: strike 95, by +0.5", "Suspect: 6 months, strike 95, quoted at 24.1"],
      },
      comment: [
        "Whoever trades at these prices gives away about 0.59 per butterfly, whatever the index does. No model is needed to say so. In all other places the price lies below its line, as it should.",
        "The second test is for time. The variance until expiry has to rise from one expiry to the next at the same distance from the forward, and it does.",
        "A quote that breaks a law is wrong or already gone. The reverse does not hold. A quote can obey every law and still be a typing error. Had somebody typed 21.7 in place of 21.4, no law would have noticed.",
      ],
    },
    {
      title: "Draw the smile",
      task: [
        "Between the strikes you need a curve. The five numbers of SVI from lesson 14.4 draw one for each expiry. Write `fit_smile(k, vol, T)`. Let `least_squares` choose the five numbers so that the volatility of the curve, $\\sqrt{\\text{svi}/T}$, misses the quotes as little as possible.",
        "Start at `[0.5 * vol.min()**2 * T, 0.1 * np.sqrt(T), -0.5, 0, 0.1]`, use the given bounds, and set `x_scale=[0.01, 0.1, 0.3, 0.1, 0.1]`. During the search a curve can dip below zero, so take the larger of it and 1e-8 before the root.",
      ],
      cell: {
        id: "projects/surface/smile",
        title: "Your four smiles",
        code: `${smileStart}

def fit_smile(k, vol, T):
    start = [0.5 * vol.min()**2 * T, 0.1 * np.sqrt(T), -0.5, 0, 0.1]
    raise NotImplementedError


${smileShow}`,
        solution: `${smileStart}

def fit_smile(k, vol, T):
    start = [0.5 * vol.min()**2 * T, 0.1 * np.sqrt(T), -0.5, 0, 0.1]

    def miss(p):
        return 100 * (np.sqrt(np.maximum(svi(k, p), 1e-8) / T) - vol)

    return least_squares(miss, start, bounds=(LOW, HIGH),
                         x_scale=[0.01, 0.1, 0.3, 0.1, 0.1]).x


${smileShow}`,
        check: String.raw`k = np.linspace(-0.3, 0.2, 11)
made = np.sqrt(svi(k, (0.01, 0.08, -0.6, 0.02, 0.15)) / 0.5)
p = fit_smile(k, made, 0.5)
expect(len(p) == 5, "Return the five numbers.")
off = 100 * np.abs(np.sqrt(svi(k, p) / 0.5) - made).max()
expect(off < 0.05, f"These volatilities were drawn by an SVI curve, so the fit should run through them. Yours misses by up to {off:.2f} points.")
`,
        prints: ["The smile puts the suspect quote at 21."],
      },
      comment: [
        "The curves miss the quotes by less than a tenth of a point on average, which is as finely as they are quoted. A closer fit would only follow the rounding.",
        "The curve of the 6-month expiry never saw the suspect quote, and it says 21.3. Exchange the last two digits of 24.1 and you know what happened. Still, you do not put 21.4 into the table by yourself. You ask.",
      ],
    },
    {
      title: "What does the market pay for a crash?",
      task: [
        "Lesson 14.5 showed that prices contain a distribution. A call with strike $K$ pays one unit less for each unit that the strike rises, but only if the price ends above it. So the chance of ending **below** $H$ is $1 + \\partial C/\\partial K$ at $H$. Write `chance_below(H, price)`, where `price` is a function of the strike. Use the slope between $H - 0.01$ and $H + 0.01$.",
        "The cell compares each smile with a flat volatility, the one quoted at 100. Guess first: where is the difference largest?",
      ],
      cell: {
        id: "projects/surface/chances",
        title: "Your chances",
        code: `def chance_below(H, price):
    raise NotImplementedError


${lawOfPriceShow}`,
        solution: `def chance_below(H, price):
    return 1 + (price(H + 0.01) - price(H - 0.01)) / 0.02


${lawOfPriceShow}`,
        check: String.raw`uniform = lambda K: (120 - K)**2 / 80          # price evenly spread from 80 to 120
c = chance_below(90.0, uniform)
expect(not close(c, 0.75, 1e-6), "That is the chance of ending above.")
expect(close(c, 0.25, 1e-6), f"If the price ends anywhere between 80 and 120 with the same chance, it ends below 90 with a chance of 25%. You return {float(c):.1%}.")
`,
        prints: ["Chance to end below     80      90     110", "have a positive chance? True"],
      },
      comment: [
        "For a fall below 80 within three months the smile says 3.8% and the flat volatility 1.3%, about three times less. Within one month the flat one gives 0.0%, the smile 0.3%.",
        "Now look at one year. A fall below 80 is about as likely in both, and one below 90 is **less** likely with the smile. A smile like this does not mean that all falls become more likely. The far ones do, the moderate ones do not, and modest rises gain.",
        "These are chances under the pricing measure. They contain what people pay to be protected, on top of what they expect. Lesson 14.5 explains why they are no forecast.",
      ],
    },
    {
      title: "One model for the whole surface",
      task: [
        "Four smiles are four separate stories. The Heston model tells one: a variance that starts at $v_0$, is pulled towards $\\theta$ with strength $\\kappa$, shakes with $\\xi$, and moves with the price through $\\rho$. Its characteristic function `phi` is given.",
        "Write `heston_price(K, T, p)` for a list of strikes, with the integral of lesson 15.8: $C = F - \\frac{\\sqrt{FK}}{\\pi}\\int_0^\\infty \\mathrm{Re}\\!\\left[e^{-iuk}\\,\\varphi\\!\\left(u-\\tfrac i2\\right)\\right]\\frac{du}{u^2+\\frac14}$, where $k=\\log(K/F)$ and $F=100$. The points `U` and weights `DU` turn it into a sum.",
      ],
      cell: {
        id: "projects/surface/heston",
        title: "Your Heston price",
        code: `${hestonStart}

def heston_price(K, T, p):
    k = np.log(np.asarray(K) / 100)
    raise NotImplementedError


${hestonShow}`,
        solution: `${hestonStart}

def heston_price(K, T, p):
    k = np.log(np.asarray(K) / 100)
    f = phi(U - 0.5j, T, p) * DU / (U**2 + 0.25)
    waves = np.exp(-1j * np.outer(k, U))
    return 100 - 100 * np.exp(k / 2) / np.pi * (waves @ f).real


${hestonShow}`,
        check: String.raw`K = np.array([80.0, 100.0, 120.0])
c = np.asarray(heston_price(K, 1.0, (0.04, 2, 0.04, 0.001, 0)), float)
expect(c.shape == (3,), "Return one price for each strike.")
expect(np.allclose(c, [float(call_price(x, 1.0, 0.2)) for x in K], atol=2e-3), "With a variance that stays at 0.04, the price must be that of a volatility of 20%.")
p = (0.03, 1.5, 0.05, 0.6, -0.7)
c = np.asarray(heston_price(K, 0.5, p), float)
expect(np.allclose(c, [20.7445, 4.6784, 0.1021], atol=1e-3), "The calm case is right, but the restless one is not. Is phi taken at U - 0.5j, and the real part only after the product?")
`,
        prints: ["Almost no restlessness"],
      },
      comment: [
        "In the calm case integral and ruler agree to four digits. Two programs that share no idea support each other.",
        "In the second case the average variance is the same, only restless and tied to the price. The call at 120 loses more than half of its value. The put at 80, which is the call minus 20, goes from 1.19 to 1.81. And the option at 100 gets cheaper. That is a smile that falls to the right, made by $\\rho$ and $\\xi$.",
      ],
    },
    {
      title: "Fit the surface",
      task: [
        "Write `calibrate(errors, start)`. `errors` is a function that takes the five numbers and returns a list of arrays, one for each expiry. Join them, let `least_squares` make them small, and return the five numbers.",
        "Keep $v_0$ and $\\theta$ between 0.0001 and 0.5, $\\kappa$ between 0.05 and 20, $\\xi$ between 0.05 and 5, and $\\rho$ between $-0.99$ and 0.5. Set `x_scale=(0.01, 1, 0.01, 0.3, 0.2)`.",
        "The misses are prices divided by the worth of one point. So they come out in points of volatility, and a cheap option counts as much as an expensive one.",
      ],
      cell: {
        id: "projects/surface/fit",
        title: "Your calibration",
        code: `def calibrate(errors, start):
    raise NotImplementedError


${fitShow}`,
        solution: `def calibrate(errors, start):
    low, high = (1e-4, 0.05, 1e-4, 0.05, -0.99), (0.5, 20, 0.5, 5, 0.5)
    return least_squares(lambda p: np.concatenate(errors(p)), start,
                         bounds=(low, high),
                         x_scale=(0.01, 1, 0.01, 0.3, 0.2)).x


${fitShow}`,
        check: String.raw`truth = (0.05, 3.0, 0.03, 0.4, -0.3)
made = [(K, vol, heston_price(K, T, truth)) for (K, vol, _), T in zip(TABLE, TIMES)]
p = np.asarray(calibrate(lambda q: misses(q, made), START), float)
expect(p.shape == (5,), "Return the five numbers.")
expect(np.allclose(p, truth, atol=[1e-3, 0.1, 1e-3, 0.02, 0.02]), f"These prices were made by the model with {truth}. You find {p.round(3)}.")
`,
        prints: ["v0 0.03", "1 month   typical miss"],
      },
      comment: [
        "Five numbers, 52 quotes, and a typical miss of 0.2 to 0.5 points. That looks good until you ask where the misses are. At the lowest strike of the first month the model is 1.1 points too low. The market pays more for a sudden crash than this model can explain.",
        "A miss with a shape is news about the model. These quotes were not made with Heston's rules, and the fit shows it. Which of your lessons has a model that is steeper at short expiries?",
      ],
    },
    {
      title: "How firmly do the quotes hold the model?",
      task: [
        "A fit always returns five numbers. Write `shaken(runs, size, seed)`. In each run it adds a normal number with standard deviation `size`, in points of volatility, to every quote, and fits again from `FIT`. Return one row of five numbers for each run.",
        "A shake of `z` points moves a price by `z * POINT`. It is enough to change the prices in a copy of `TABLE`.",
      ],
      cell: {
        id: "projects/surface/firm",
        title: "Your shaken fits",
        code: `def shaken(runs, size, seed):
    rng = np.random.default_rng(seed)
    raise NotImplementedError


${firmShow}`,
        solution: `def shaken(runs, size, seed):
    rng = np.random.default_rng(seed)
    found = []
    for _ in range(runs):
        table = [(K, vol, C + size * rng.normal(size=len(K)) * point)
                 for (K, vol, C), point in zip(TABLE, POINT)]
        found.append(calibrate(lambda p: misses(p, table), FIT))
    return np.array(found)


${firmShow}`,
        check: String.raw`still = np.asarray(shaken(2, 0.0, 1), float)
expect(still.shape == (2, 5), "Return one row of five numbers for each run.")
expect(np.allclose(still, FIT, atol=[1e-4, 0.05, 1e-4, 0.01, 0.01]), "Without any shaking the fit must stay where it was.")
few = np.asarray(shaken(6, 0.2, 3), float)
expect(few[:, 1].std() > 0.03, "The fits hardly differ. Does every run draw new numbers, and do they reach the prices?")
expect(few[:, 1].std() < 1.0, "The fits differ far too much. The shake is in points of volatility, so multiply it by POINT.")
`,
        prints: ["Quotes shaken by 0.2 points", "Fitted without the first month:"],
      },
      comment: [
        "All starts lead to the same place, so the search is not the problem. The quotes hold $v_0$ and $\\theta$ to about two percent of themselves. They hold $\\kappa$ only to between 3.7 and 4.6, and it moves together with $\\xi$: a variance that shakes more and is pulled back harder looks much the same.",
        "Then compare with the last fit. Without the first month $\\kappa$ is 2.66, far outside the range that you had. The range from shaken quotes takes for granted that the model is true. Leaving out an expiry does not, so its answer is the more honest one.",
        "The three later expiries do not know the first month. There the model misses by up to 1.6 points.",
      ],
    },
    {
      title: "A contract that depends on the way",
      task: [
        "A customer wants a cheap put: strike 100, one year, but it dies if the index stands at 80 or lower on any evening before expiry. Write `simulate(p, T, steps, paths, seed)`, which returns the price at the end and the lowest price of each path. With 252 steps a year, one step is one evening.",
        "In each step take the positive part $v^+$ of the variance. The logarithm of the price moves by $-\\frac12v^+dt+\\sqrt{v^+dt}\\,Z_2$, the variance by $\\kappa(\\theta-v^+)dt+\\xi\\sqrt{v^+dt}\\,Z_1$, and the two normal numbers have the correlation $\\rho$.",
        "Before you run it: which single volatility would you have used for this put?",
      ],
      cell: {
        id: "projects/surface/barrier",
        title: "Your price for the customer",
        code: `def simulate(p, T, steps, paths, seed):
    v0, kappa, theta, xi, rho = p
    rng = np.random.default_rng(seed)
    raise NotImplementedError


${barrierShow}`,
        solution: `def simulate(p, T, steps, paths, seed):
    v0, kappa, theta, xi, rho = p
    rng = np.random.default_rng(seed)
    dt = T / steps
    x, v, low = np.zeros(paths), np.full(paths, v0), np.zeros(paths)
    for _ in range(steps):
        z1 = rng.normal(size=paths)
        z2 = rho * z1 + np.sqrt(1 - rho**2) * rng.normal(size=paths)
        up = np.maximum(v, 0)
        x = x - up / 2 * dt + np.sqrt(up * dt) * z2
        v = v + kappa * (theta - up) * dt + xi * np.sqrt(up * dt) * z1
        low = np.minimum(low, x)
    return 100 * np.exp(x), 100 * np.exp(low)


${barrierShow}`,
        check: String.raw`p = (0.05, 2.0, 0.04, 0.5, -0.6)
e, l = simulate(p, 0.5, 100, 20_000, 3)
expect(np.shape(e) == (20_000,) and np.shape(l) == (20_000,), "Return two lists with one number for each path.")
expect(np.all(l <= e + 1e-9) and np.all(l <= 100 + 1e-9), "The lowest price can be neither above the end nor above the start.")
expect(abs(e.mean() - 100) < 5 * e.std() / 141, f"The average price at the end must be the forward, 100. Yours is {e.mean():.2f}.")
c = np.maximum(e - 100, 0)
expect(abs(c.mean() - heston_price(np.array([100.0]), 0.5, p)[0]) < 5 * c.std() / 141, "The call at 100 does not agree with your integral. Check the drift and the two shocks.")
x = np.log(e / 100)
expect(np.mean((x - x.mean())**3) / x.std()**3 < -0.2, "With a negative rho large falls should be more common than large rises. Does Z2 contain Z1?")
`,
        prints: ["Plain put by simulation", "The put that dies at 80", "Heston, six shaken fits:"],
      },
      comment: [
        "The plain put agrees with the integral, so the simulation can be trusted. The put that dies at 80 is worth 119 cents under Heston. With one volatility of 20.6%, the one that returns the price of the plain put, it is worth 201.",
        "No quote helps. Even 26.9%, the highest of the year, gives 124, and with it the plain put would cost 1,070 cents and not 828.",
        "The reason is the way. In the fitted model volatility rises when the index falls. A path that has come down to 90 is then more restless, and more likely to touch 80. And of the plain put's value a larger part comes from ends below 80, which this contract does not pay.",
        "The six shaken fits give 118 to 121. That looks like certainty, but it is only the noise in the quotes. Another model that fits the same surface can move volatility in another way when the index falls. The surface does not say which one is right.",
      ],
    },
  ],
  report: [
    "Which quote did you remove, and what would somebody have earned with it?",
    "What do the four smiles say about the chance of a fall by a fifth, compared with a flat volatility?",
    "Is a chance that you read from prices a forecast, and why or why not?",
    "Where does the Heston model miss the quotes, and is the miss random or does it have a shape?",
    "How firmly do the quotes hold the five numbers, and which two can stand in for each other?",
    "What is your price for the put that dies at 80, and why does no single volatility return it together with the plain put?",
    "Which other model could fit the same 52 quotes, and would it give the customer the same price?",
  ],
  marking: [
    { name: "Prices and laws", points: 15, full: "You found the wrong quote by a law, and you can name the trade that earns from it.", half: "You found it by eye, or removed it without a reason." },
    { name: "The smiles", points: 15, full: "Four curves, their misses, and a check that no interval has a negative chance.", half: "Four curves without the check." },
    { name: "Chances", points: 10, full: "You explain the difference to a flat volatility and why it is no forecast.", half: "A table without an explanation." },
    { name: "The Heston price", points: 15, full: "It agrees with the ruler in the calm case and with a simulation in the restless one.", half: "It agrees with one of the two." },
    { name: "Calibration", points: 20, full: "Misses by expiry, ranges from shaken quotes, and a test on an expiry that was left out.", half: "Five numbers and a typical miss." },
    { name: "The customer's put", points: 15, full: "Price with error bar, the comparison with single volatilities, and the reason for the gap.", half: "One price." },
    { name: "The write-up", points: 10, full: "Two pages that keep apart what the quotes say and what the model adds.", half: "It reads as if the model were the market." },
  ],
};
