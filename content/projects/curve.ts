import type { Project } from "./types";

const data = String.raw`import numpy as np
from scipy.optimize import least_squares

YEARS = np.arange(1, 16)
# Swap rates in percent for 1 to 15 years, one payment a year
SWAP_RATES = np.array([3.10, 3.25, 3.38, 3.50, 3.60, 3.68, 3.75, 3.81, 3.86,
                       3.90, 3.93, 3.96, 3.98, 3.99, 4.00]) / 100

# Swaption quotes: the volatility of the swap rate in basis points a year.
# (2, 5): in 2 years you may enter a swap of 5 years.
QUOTES = {(1, 2): 88, (1, 5): 86, (1, 10): 80,
          (2, 2): 90, (2, 5): 86, (2, 10): 79,
          (5, 2): 86, (5, 5): 81, (5, 10): 74}

Z = np.linspace(-6, 6, 401)                    # a grid for averages over
WEIGHTS = np.exp(-Z**2 / 2)                    # a standard normal number
WEIGHTS = WEIGHTS / WEIGHTS.sum()

print("SYNTHETIC: a made-up market of one evening.")
print(f"{len(YEARS)} swap rates from {SWAP_RATES[0]:.2%} "
      f"to {SWAP_RATES[-1]:.2%}, {len(QUOTES)} swaption quotes")
`;

const bootShow = String.raw`D = bootstrap(SWAP_RATES)
print("year   factor   yearly rate   rate of that year alone")
for n in (1, 2, 5, 10, 15):
    alone = (D[n - 2] if n > 1 else 1) / D[n - 1] - 1
    yearly = D[n - 1]**(-1 / n) - 1
    print(f"{n:>4d}  {D[n - 1]:.5f}   {yearly:>10.3%}   {alone:.3%}")
worst = max(abs(1 - D[n - 1] - SWAP_RATES[n - 1] * D[:n].sum()) for n in YEARS)
print(f"Largest miss when the quotes are priced again: {worst:.0e}")
`;
const betweenShow = String.raw`def by_zero_rate(t, D):
    """The other common choice: a straight line in the yearly rate."""
    return np.exp(-np.interp(t, YEARS, -np.log(D) / YEARS) * t)


import matplotlib.pyplot as plt
months = np.arange(0, 15, 1 / 12)
moved = SWAP_RATES + 0.0001 * (YEARS == 10)    # the 10-year quote, up by 1 bp
fig, ax = plt.subplots(figsize=(8, 3.6))
for name, curve in [("line in the logarithm", discount),
                    ("line in the zero rate", by_zero_rate)]:
    def monthly(D):
        return -12 * np.log(curve(months + 1 / 12, D) / curve(months, D))
    f, g = monthly(D), monthly(bootstrap(moved))
    ax.plot(months, 100 * f, label=name)
    print(f"{name}: jump at year 5 {1e4 * (f[60] - f[59]):+.1f} bp, "
          f"at year 13 {1e4 * (f[156] - f[155]):+.1f} bp")
    print(f"  10-year quote up 1 bp: year 10 {1e4 * (g - f)[108:120].mean():+.1f}"
          f" bp, year 11 {1e4 * (g - f)[120:132].mean():+.1f} bp")
ax.set(xlabel="years from today", ylabel="rate for one month, in %")
ax.legend()
plt.show()
`;
const swapShow = String.raw`print("Forward swap rates")
print("start   2 years   5 years   10 years")
for start in (0, 1, 2, 5):
    print(f"{start:>5d}" + "".join(f"{swap(start, n)[1]:>10.3%}"
                                   for n in (2, 5, 10)))
annuity, rate = swap(5, 5)
print(f"Receive 5% from year 5 to 10, on 10,000,000: "
      f"{1e7 * annuity * (0.05 - rate):,.0f}")
`;
const quoteShow = String.raw`print("At-the-money swaptions on 10,000,000")
for (start, length), vol in QUOTES.items():
    rate = swap(start, length)[1]
    price = quoted_price(start, length, rate, vol / 1e4)
    print(f"  {start} into {length:<3d} rate {rate:.3%}   vol {vol}   "
          f"price {1e7 * price:>9,.0f}")
`;
const modelStart = String.raw`def B(a, tau):
    """How strongly a bond with tau years left reacts to the short rate."""
    return (1 - np.exp(-a * tau)) / a


def spread(a, s, t):
    """Standard deviation of the short rate after t years."""
    return s * np.sqrt((1 - np.exp(-2 * a * t)) / (2 * a))
`;
const modelShow = String.raw`rate = swap(5, 5)[1]
print("5 into 5, on 10,000,000, with s = 0.9% a year")
for a in (0.001, 0.03, 0.10):
    print(f"  pull {a:.3f}: {1e7 * hull_white(5, 5, rate, a, 0.009):>9,.0f}")
`;
const simStart = String.raw`def bond(t, T, x, a, s):
    """Price at time t of 1 paid at T, when the disturbance stands at x."""
    b = B(a, T - t)
    shift = s**2 / (2 * a**2) * (1 - np.exp(-a * t))**2
    return (discount(T, D) / discount(t, D)
            * np.exp(-b * (x + shift) - b**2 * spread(a, s, t)**2 / 2))
`;
const simShow = String.raw`a, s, T, length = 0.03, 0.009, 5, 5
x, paid = simulate(T, a, s, paths=100_000, seed=7)
print(f"Average discount factor {paid.mean():.5f} "
      f"+- {2 * paid.std() / len(paid)**0.5:.5f}, curve {discount(T, D):.5f}")
rate = swap(T, length)[1]
value = 1 - bond(T, T + length, x, a, s)
value -= rate * sum(bond(T, T + i, x, a, s) for i in range(1, length + 1))
result = 1e7 * paid * np.maximum(value, 0)
print(f"5 into 5 by simulation {result.mean():,.0f} "
      f"+- {2 * result.std() / len(result)**0.5:,.0f}, "
      f"by the grid {1e7 * hull_white(T, length, rate, a, s):,.0f}")
`;
const fitShow = String.raw`(A_FIT, S_FIT), errors = calibrate(QUOTES)
print(f"All nine quotes: pull {A_FIT:.4f}, volatility {S_FIT:.3%}")
for (start, length), error in zip(QUOTES, errors):
    print(f"  {start} into {length:<3d} price off by {error:+.1%}")
rng = np.random.default_rng(1)
FITS = np.array([calibrate({k: v + rng.normal() for k, v in QUOTES.items()})[0]
                 for _ in range(60)])
low, high = np.quantile(FITS, [0.025, 0.975], axis=0)
print(f"Quotes shaken by about 1 bp: pull {low[0]:.3f} to {high[0]:.3f}, "
      f"volatility {low[1]:.3%} to {high[1]:.3%}")
early = {k: v for k, v in QUOTES.items() if k[0] < 5}
(a, s), _ = calibrate(early)
print("Fitted without the 5-year expiry, and asked for it:")
for length in (2, 5, 10):
    rate = swap(5, length)[1]
    real = quoted_price(5, length, rate, QUOTES[5, length] / 1e4)
    print(f"  5 into {length:<3d} price off by "
          f"{hull_white(5, length, rate, a, s) / real - 1:+.1%}")
`;
const manyShow = String.raw`rate = swap(1, 9)[1]
many = 1e7 * many_dates(1, 10, rate, A_FIT, S_FIT)
single = [1e7 * hull_white(t, 10 - t, rate, A_FIT, S_FIT) for t in range(1, 10)]
print(f"Enter in any year from 1 to 9: {many:,.0f}")
print(f"Best single year, {np.argmax(single) + 1}:         {max(single):,.0f}")
shaken = [1e7 * many_dates(1, 10, rate, *fit) for fit in FITS[:40]]
print(f"With 40 of the shaken fits: {min(shaken):,.0f} to {max(shaken):,.0f}")

print("Four models that all match the 1 into 10 quote exactly:")
at = swap(1, 10)[1]
target = quoted_price(1, 10, at, QUOTES[1, 10] / 1e4)
for a in (0.001, 0.02, 0.05, 0.10):
    s = least_squares(lambda v: hull_white(1, 10, at, a, v[0]) / target - 1,
                      0.01, x_scale=0.01).x[0]
    print(f"  pull {a:.3f}, volatility {s:.3%}: "
          f"{1e7 * many_dates(1, 10, rate, a, s):,.0f}")
`;

const boot = `def bootstrap(rates):
    D = []
    for rate in rates:
        D.append((1 - rate * sum(D)) / (1 + rate))
    return np.array(D)


`;

export const curve: Project = {
  slug: "curve-swaption",
  letter: "D",
  title: "A yield curve and a swaption pricer",
  question: "The market quotes 24 numbers. What do they tell you about a contract that nobody quotes?",
  about: [
    "A bank knows the rates of plain swaps and the prices of simple options on them. A customer asks for something else: the right to enter a swap in any of the next nine years. No screen shows a price for that.",
    "You will build the chain that leads there. First a curve from swap rates, then prices of quoted swaptions, then a model of the short rate that agrees with both. At the end you price the customer's contract, and you find out which part of the price comes from the market and which part comes from you.",
  ],
  hours: "12 hours",
  needs: ["16.2", "16.4", "16.6", "16.9", "13.5"],
  data: {
    intro: [
      "The market is simplified so that the ideas stay visible. There is one curve, every swap pays once a year, and a year is exactly one year. Lesson 16.4 shows what a real desk adds.",
      "A basis point, bp for short, is a hundredth of a percent. Swaption quotes say how many of them the swap rate moves in a typical year.",
    ],
    cell: {
      id: "projects/curve/data",
      title: "One made-up evening",
      code: data,
      prints: ["SYNTHETIC", "15 swap rates from 3.10% to 4.00%, 9 swaption quotes"],
    },
  },
  milestones: [
    {
      title: "From swap rates to a curve",
      task: [
        "A discount factor $D(n)$ is the value today of 1 paid in $n$ years. A swap rate $c_n$ is fair if the fixed payments are worth as much as the floating ones: $c_n\\,(D(1)+\\dots+D(n)) = 1 - D(n)$.",
        "Write `bootstrap(rates)`. It takes the swap rates for 1, 2, 3, … years and returns the discount factors, one after another. Each equation has one new unknown.",
      ],
      cell: {
        id: "projects/curve/bootstrap",
        title: "Your curve",
        code: `def bootstrap(rates):
    D = []
    raise NotImplementedError


${bootShow}`,
        solution: `${boot}${bootShow}`,
        check: String.raw`d = np.asarray(bootstrap(np.array([0.05, 0.05, 0.05])), float)
expect(d.shape == (3,), "Return one factor for each rate.")
expect(np.allclose(d, 1.05 ** -np.arange(1.0, 4.0)), "If all swap rates are 5%, the factors are 1/1.05, 1/1.05^2 and 1/1.05^3.")
d = np.asarray(bootstrap(np.array([0.03, 0.05])), float)
expect(not close(d[1], 1.05**-2, 1e-9), "You discount each year with its own swap rate. The payments of year 1 have to be discounted with the factor of year 1.")
expect(close(d[1], (1 - 0.05 / 1.03) / 1.05, 1e-12), "For 3% and 5% the second factor is (1 - 0.05 / 1.03) / 1.05 = 0.90615.")
`,
        prints: ["   1  0.96993", "  15  0.55110"],
      },
      comment: [
        "Compare the last two columns. The 10-year rate is an average over ten years, and the rate of year 10 alone is well above it. As long as the average rises, each new year has to lie above it.",
        "The quotes are priced again to the last digit. That is no achievement. A bootstrap always does it, with right quotes and with wrong ones.",
      ],
    },
    {
      title: "Between the years",
      task: [
        "The market quotes whole years. You need every day. Write `discount(t, D)`: it draws a straight line through the **logarithm** of the discount factors, beginning with $D(0)=1$. `t` may be a list.",
        "The cell compares it with another common choice, a straight line in the zero rate, and draws the rate for one month that each curve implies. Then it moves a single quote by one basis point. Guess how far that moves the rates of year 10 and year 11.",
      ],
      cell: {
        id: "projects/curve/between",
        title: "Your interpolation",
        code: `def discount(t, D):
    raise NotImplementedError


${betweenShow}`,
        solution: `def discount(t, D):
    return np.exp(np.interp(t, np.r_[0, YEARS], np.r_[0, np.log(D)]))


${betweenShow}`,
        check: String.raw`flat = 1.04 ** -np.arange(1.0, 16.0)
expect(close(discount(0, flat), 1, 1e-12), "One paid today is worth one.")
expect(np.allclose(discount(np.array([1, 7, 15]), flat), flat[[0, 6, 14]]), "At whole years the curve must return the factors themselves.")
expect(not close(discount(0.5, flat), (1 + flat[0]) / 2, 1e-7), "That is a line through the factors. Draw it through their logarithms.")
expect(close(discount(0.5, flat), 1.04**-0.5, 1e-9) and close(discount(9.25, flat), 1.04**-9.25, 1e-9), "On a flat curve of 4%, the factor for half a year is 1.04 to the power -0.5.")
`,
        prints: ["line in the logarithm: jump at year 5 +8.6 bp", "10-year quote up 1 bp: year 10 +11.7 bp, year 11 -12.1 bp"],
      },
      comment: [
        "Both curves agree with all 15 quotes and disagree about the months between them. The first one makes stairs. The second one climbs within the year and falls back at most year ends. The quotes cannot decide between them. You did, when you chose the line.",
        "One basis point on the 10-year quote lifts year 10 by about 12 and pushes year 11 down by about as much. If nine years stay as they are, the average over ten moves by 1 only when the tenth moves by more than ten. A small error in a quote becomes a large one in a forward rate.",
      ],
    },
    {
      title: "Swaps that begin later",
      task: [
        "Write `swap(start, length)`. The swap begins in year `start` and pays at the end of each of the next `length` years. Return two numbers: the annuity, which is the sum of the discount factors of the payment dates, and the fair rate, $\\big(D(\\text{start})-D(\\text{end})\\big)/\\text{annuity}$.",
      ],
      cell: {
        id: "projects/curve/swap",
        title: "Your forward swap",
        code: `def swap(start, length):
    raise NotImplementedError


${swapShow}`,
        solution: `def swap(start, length):
    dates = np.arange(start + 1, start + length + 1)
    annuity = discount(dates, D).sum()
    return annuity, (discount(start, D) - discount(dates[-1], D)) / annuity


${swapShow}`,
        check: String.raw`A, r = swap(0, 10)
expect(close(r, 0.039, 1e-9), f"A swap that starts today for 10 years has the quoted rate of 3.90%. You return {r:.4%}.")
expect(close(A, D[:10].sum(), 1e-9), "The annuity of that swap is the sum of the first ten factors.")
A, r = swap(5, 5)
expect(not close(A, D[4:9].sum(), 1e-6), "The first payment comes one year after the start, not at the start.")
expect(close(A, D[5:10].sum(), 1e-9) and close(r, (D[4] - D[9]) / D[5:10].sum(), 1e-9), "For 5 into 5 the payments come in years 6 to 10.")
`,
        prints: ["Receive 5% from year 5 to 10"],
      },
      comment: [
        "The row for start 0 returns your quotes. Always test a function where you know the answer before you use it where you do not.",
        "No model of the future went into the other rows. They are prices that the curve forces on you: a swap from year 5 to 10 is a 10-year swap minus a 5-year one.",
      ],
    },
    {
      title: "What a quote is worth",
      task: [
        "A payer swaption is the right to enter a swap in which you pay the fixed rate `K`. In the language of the quotes, the swap rate at expiry is normal around today's forward rate $F$, with standard deviation $\\text{vol}\\cdot\\sqrt{\\text{start}}$. The price is the annuity times the average of $\\max(\\text{rate}-K, 0)$.",
        "Write `quoted_price(start, length, K, vol, payer=True)` with the grid `Z` and its weights. A receiver has the right to receive `K`.",
      ],
      cell: {
        id: "projects/curve/quote",
        title: "Your price from a quote",
        code: `def quoted_price(start, length, K, vol, payer=True):
    annuity, F = swap(start, length)
    raise NotImplementedError


${quoteShow}`,
        solution: `def quoted_price(start, length, K, vol, payer=True):
    annuity, F = swap(start, length)
    gain = F + vol * np.sqrt(start) * Z - K
    if not payer:
        gain = -gain
    return annuity * (np.maximum(gain, 0) @ WEIGHTS)


${quoteShow}`,
        check: String.raw`A, F = swap(2, 5)
p = quoted_price(2, 5, F, 0.0086)
expect(not close(p, A * 0.0086 * np.sqrt(1 / (2 * np.pi)), 1e-6), "The spread of the rate grows with the square root of the time to expiry.")
expect(close(p, A * 0.0086 * np.sqrt(2 / (2 * np.pi)), 1e-5), f"At the money the price is annuity x vol x sqrt(start / (2 pi)), here 0.02032. You return {p:.5f}.")
q = quoted_price(2, 5, F - 0.01, 0.0086) - quoted_price(2, 5, F - 0.01, 0.0086, payer=False)
expect(close(q, A * 0.01, 1e-7), "Payer minus receiver must equal the swap itself: annuity times (F - K).")
`,
        prints: ["At-the-money swaptions", "1 into 2   rate 3.527%   vol 88", "5 into 10  rate 4.270%   vol 74"],
      },
      comment: [
        "Up to here nothing depends on a belief about rates. The quote is a price in another language, and you have written the dictionary.",
        "Each quote has a little world of its own. In one the 5-year rate is normal, in another the 10-year rate is. The two rates share most of their payments, and nothing in these worlds connects them. For that you need a model.",
      ],
    },
    {
      title: "One model for all of them",
      task: [
        "In the Hull-White model a single short rate moves everything. It is pulled back with strength `a`, the $\\kappa$ of lesson 16.6, and shaken with volatility `s`. Seen from the expiry $T$, a bond that pays 1 at $T_i$ is worth $\\frac{D(T_i)}{D(T)}\\,e^{-v_i Z - v_i^2/2}$, where $v_i = B(a, T_i-T)\\cdot\\text{spread}(a,s,T)$ and $Z$ is the same normal number for all bonds.",
        "Write `hull_white(start, length, K, a, s, payer=True)`. At expiry the swap is worth 1 minus the bond of the last date minus `K` times the sum of all bonds. Take the positive part, average over the grid and discount with $D(T)$.",
      ],
      cell: {
        id: "projects/curve/model",
        title: "Your model price",
        code: `${modelStart}

def hull_white(start, length, K, a, s, payer=True):
    dates = np.arange(start + 1, start + length + 1)
    raise NotImplementedError


${modelShow}`,
        solution: `${modelStart}

def hull_white(start, length, K, a, s, payer=True):
    dates = np.arange(start + 1, start + length + 1)
    v = B(a, dates - start) * spread(a, s, start)
    today = discount(dates, D) / discount(start, D)
    bonds = today * np.exp(-v * Z[:, None] - v**2 / 2)    # grid x dates
    value = 1 - bonds[:, -1] - K * bonds.sum(axis=1)
    if not payer:
        value = -value
    return discount(start, D) * (np.maximum(value, 0) @ WEIGHTS)


${modelShow}`,
        check: String.raw`A, F = swap(3, 4)
p, q = hull_white(3, 4, F - 0.01, 0.05, 0.01), hull_white(3, 4, F - 0.01, 0.05, 0.01, payer=False)
expect(close(p - q, A * 0.01, 1e-7), "Payer minus receiver must be the swap itself, annuity times (F - K), whatever the model. If it is not, look at the factor exp(-v^2 / 2) and at the discounting.")
expect(close(hull_white(3, 4, F - 0.01, 0.05, 1e-7), A * 0.01, 1e-6), "Without volatility the price is the value of the swap.")
one = hull_white(3, 1, swap(3, 1)[1], 0.05, 0.01)
expect(close(one, 0.005669, 5e-6), "For a swap of one year the price can be found by hand, and yours differs. Check v.")
`,
        prints: ["5 into 5, on 10,000,000", "pull 0.001", "pull 0.100"],
      },
      comment: [
        "A stronger pull makes the option cheaper at the same volatility, for two reasons. The short rate itself wanders less in five years, and what is left of its move has less effect on the later payments.",
        "The curve goes in as it is. Whatever `a` and `s` are, the model agrees with every swap rate. That is the point of Hull and White's version, and it is why payer minus receiver came out right.",
      ],
    },
    {
      title: "Test the model by living in it",
      task: [
        "The last formula has several places for a wrong sign. Simulation shares almost nothing with it. Write `simulate(T, a, s, paths, seed)` for whole years `T`, with 12 steps a year. The disturbance `x` starts at 0. Each step multiplies it by $e^{-a\\,dt}$ and adds a normal number with standard deviation `spread(a, s, dt)`.",
        "Add up `x` along the way with the average of the two ends of each step, and call the sum `total`. The discount factor of a path is $D(T)\\,e^{-\\text{total}-V/2}$ with $V = \\frac{s^2}{a^2}\\big(T - 2B(a,T) + B(2a,T)\\big)$. Return `x` at time `T` and these factors.",
      ],
      cell: {
        id: "projects/curve/simulate",
        title: "Your simulation",
        code: `${simStart}

def simulate(T, a, s, paths, seed):
    rng = np.random.default_rng(seed)
    dt = 1 / 12
    x, total = np.zeros(paths), np.zeros(paths)
    raise NotImplementedError


${simShow}`,
        solution: `${simStart}

def simulate(T, a, s, paths, seed):
    rng = np.random.default_rng(seed)
    dt = 1 / 12
    x, total = np.zeros(paths), np.zeros(paths)
    for _ in range(12 * T):
        before = x
        x = x * np.exp(-a * dt) + spread(a, s, dt) * rng.normal(size=paths)
        total += (before + x) / 2 * dt
    V = s**2 / a**2 * (T - 2 * B(a, T) + B(2 * a, T))
    return x, discount(T, D) * np.exp(-total - V / 2)


${simShow}`,
        check: String.raw`x, paid = simulate(3, 0.1, 0.01, 40_000, 5)
expect(np.shape(x) == (40_000,) and np.shape(paid) == (40_000,), "Return two lists with one number for each path.")
expect(close(np.std(x), spread(0.1, 0.01, 3), 2e-4), f"After 3 years x should have a standard deviation of {spread(0.1, 0.01, 3):.4f}. Yours has {np.std(x):.4f}.")
expect(abs(np.mean(x)) < 4 * spread(0.1, 0.01, 3) / 200, "x should have the average zero.")
expect(np.std(paid) > 1e-3, "The discount factor differs from path to path: high rates make it small.")
expect(np.corrcoef(x, paid)[0, 1] < -0.5, "On paths with high rates the discount factor must be low.")
expect(abs(np.mean(paid) - discount(3, D)) < 5 * np.std(paid) / 200, "The average of the discount factors must return the curve.")
`,
        prints: ["Average discount factor 0.837", "curve 0.83724", "5 into 5 by simulation"],
      },
      comment: [
        "Two tests in one. The average discount factor gives back the curve, so the average path is right. The swaption lands within its error bar of the grid price, so the spread of the paths is right as well.",
        "The first test alone would not be enough. With half the volatility everywhere the average discount factor would still return the curve, because $V$ would shrink along with it.",
        "Notice what was not tested: whether rates behave like this. Both programs share the same model. Agreement between them says that you computed it correctly, and nothing about the world.",
      ],
    },
    {
      title: "Let the market choose the numbers",
      task: [
        "Write `calibrate(quotes)`. It searches the `a` and `s` for which the model prices come closest to the quoted ones, measured by the sum of the squared relative errors, model divided by quote minus 1. Return the pair and the list of errors. `least_squares` from SciPy does the search. Start at (0.05, 0.01), and give it `x_scale=(0.05, 0.01)`, because the two numbers have different sizes.",
        "The cell then shakes every quote by about 1 basis point and fits again, sixty times. At last it hides the 5-year expiries, fits the rest, and asks the model for the hidden ones.",
      ],
      cell: {
        id: "projects/curve/fit",
        title: "Your calibration",
        code: `def calibrate(quotes):
    raise NotImplementedError


${fitShow}`,
        solution: `def calibrate(quotes):
    target = [(n, m, swap(n, m)[1], quoted_price(n, m, swap(n, m)[1], v / 1e4))
              for (n, m), v in quotes.items()]

    def errors(guess):
        return [hull_white(n, m, K, *guess) / price - 1
                for n, m, K, price in target]

    found = least_squares(errors, (0.05, 0.01), x_scale=(0.05, 0.01))
    return found.x, found.fun


${fitShow}`,
        check: String.raw`made = {}
for n, m in [(1, 3), (3, 3), (4, 8)]:
    A, F = swap(n, m)
    made[n, m] = 1e4 * hull_white(n, m, F, 0.08, 0.012) / A * np.sqrt(2 * np.pi / n)
fit, err = calibrate(made)
expect(len(fit) == 2 and len(err) == 3, "Return the pair (a, s) and one error for each quote.")
expect(close(fit[0], 0.08, 1e-3) and close(fit[1], 0.012, 1e-4), f"Three quotes were made with a = 0.08 and s = 0.012. You find {fit[0]:.3f} and {fit[1]:.4f}.")
expect(np.abs(err).max() < 1e-3, "On quotes that the model made itself, the errors should vanish.")
`,
        prints: ["All nine quotes: pull 0.0349, volatility 0.920%", "Fitted without the 5-year expiry"],
      },
      comment: [
        "Two numbers cannot return nine quotes. The largest miss is 2.7%, on the shortest contract. Before you blame the model, ask how far apart buyers and sellers are in such a market. An error inside that gap costs nothing.",
        "The volatility is known to within a few percent of itself. The pull is not: from 0.031 to 0.041 after shaking the quotes by a single basis point. The two are fitted together, so a stronger pull can be paid for with more volatility.",
        "The hidden quotes are the honest test. For the expiry it had never seen, the model is 1.0% too low, 0.7% and 3.3% too high. Nine good fits say less than these three.",
      ],
    },
    {
      title: "The contract that nobody quotes",
      task: [
        "The customer may enter, once a year from year `first` to year `end - 1`, the swap that ends in year `end`. This is a Bermudan swaption. Write `many_dates(first, end, K, a, s)` by walking backwards: at the last date take the positive part of the swap, at each earlier date take the larger of entering now and waiting.",
        "Waiting is worth `bond(t, t + 1, x, a, s)` times the average of next year's value. There the disturbance is normal around $e^{-a}x-\\frac{s^2}{2}B(a,1)^2$ with standard deviation `spread(a, s, 1)`. At year $t$ use a grid of 161 points for `x`, from $-6$ to $6$ standard deviations, and `np.interp` between them.",
        "Before you run it, guess: is the contract worth more than the best of its nine single dates, and by how much?",
      ],
      cell: {
        id: "projects/curve/many-dates",
        title: "Your price for the customer",
        code: `COARSE = np.linspace(-6, 6, 161)


def many_dates(first, end, K, a, s):
    raise NotImplementedError


${manyShow}`,
        solution: `COARSE = np.linspace(-6, 6, 161)


def many_dates(first, end, K, a, s):
    z, w = Z[::2], WEIGHTS[::2] / WEIGHTS[::2].sum()

    def enter(t, x):
        bonds = [bond(t, T, x, a, s) for T in range(t + 1, end + 1)]
        return np.maximum(1 - bonds[-1] - K * sum(bonds), 0)

    x = COARSE * spread(a, s, end - 1)
    value = enter(end - 1, x)
    for t in range(end - 2, -1, -1):
        now = COARSE * spread(a, s, t)
        middle = np.exp(-a) * now - s**2 / 2 * B(a, 1)**2
        later = middle[:, None] + spread(a, s, 1) * z
        wait = bond(t, t + 1, now, a, s) * (np.interp(later, x, value) @ w)
        value = np.maximum(wait, enter(t, now)) if t >= first else wait
        x = now
    return value[80]


${manyShow}`,
        check: String.raw`F = swap(4, 1)[1]
one, known = many_dates(4, 5, F, 0.05, 0.01), hull_white(4, 1, F, 0.05, 0.01)
expect(close(one / known, 1, 0.01), f"With a single date the contract is an ordinary swaption, worth {known:.6f}. You return {one:.6f}.")
F = swap(2, 3)[1]
three = many_dates(2, 5, F, 0.05, 0.01)
best = max(hull_white(t, 5 - t, F, 0.05, 0.01) for t in (2, 3, 4))
expect(three > best, "The right to choose between three dates cannot be worth less than the best of them.")
expect(three < sum(hull_white(t, 5 - t, F, 0.05, 0.01) for t in (2, 3, 4)), "The swap can be entered only once. You added the dates up.")
expect(many_dates(3, 5, F, 0.05, 0.01) < three, "Fewer dates must give a lower price. Is 'first' respected?")
`,
        prints: ["Enter in any year from 1 to 9:", "Four models that all match the 1 into 10 quote exactly:"],
      },
      comment: [
        "The best single year is worth 348,600, and the right to choose between nine years 469,000. A third of the best year's price again, only for being allowed to decide later. No quote shows this part directly.",
        "The last four lines are the lesson of the project. All four models return the 1 into 10 quote exactly, and their prices for the customer run from 452,600 to 505,100. With a strong pull, the rates of one year say little about those of the next. Then waiting brings more news, and the right to wait is worth more.",
        "The nine quotes together hold the price between 466,000 and 471,000. That range is the noise in the quotes. It does not contain the doubt about the model itself, so it is the smallest error bar that you may report.",
        "The grid is also part of the price. With four times as many points the price falls by about 430.",
      ],
    },
  ],
  report: [
    "Which 24 numbers went in, and what is your price for the customer's contract?",
    "Where did the quotes leave you a choice, and what did you choose?",
    "How do you know that the pricer is right, and which of your tests share no code with it?",
    "What do the two numbers of the model mean, and how well do nine quotes pin them down?",
    "How did the model do on the quotes that it had not seen?",
    "Which part of the price comes from the market, and which part from the pull that you put in?",
    "Which feature of real rates is missing here, and which way would it move the price?",
  ],
  marking: [
    { name: "The curve", points: 15, full: "It returns every quote, and you explain what one basis point does to the forward rates.", half: "It returns every quote." },
    { name: "Between the years", points: 10, full: "You compare two choices and say what each of them assumes.", half: "You used one without naming it." },
    { name: "Two prices for a swaption", points: 20, full: "Quote and model both pass payer minus receiver, and you can say where they differ.", half: "Both pass the hidden checks." },
    { name: "Simulation", points: 15, full: "Curve and swaption come back within the error bars, and the error bars are in the report.", half: "It is close, and you do not say how close it should be." },
    { name: "Calibration", points: 15, full: "Errors, ranges from shaken quotes, and a test on hidden quotes.", half: "Two fitted numbers without a range." },
    { name: "The customer's contract", points: 15, full: "You split the price into the best single date and the right to choose, and show what the pull does to it.", half: "One price without a range." },
    { name: "The write-up", points: 10, full: "Two pages from which a trader could decide how much to add for safety.", half: "A list of functions and numbers." },
  ],
};
