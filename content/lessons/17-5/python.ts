import type { Cell } from "@/lib/python/types";

const exposure: Cell = {
  id: "17.5/exposure",
  title: "What the other side owes you, in 40,000 futures",
  prints: ["Fixed rate: 2.943%", "Expected positive exposure: 1.96"],
  code: String.raw`import numpy as np

# Vasicek model of lesson 16.5, under Q. Made-up parameters
r0, a, theta, sigma = 0.03, 0.10, 0.03, 0.01
step, n_dates = 0.5, 20                       # 10 years, twice a year
dates = step * np.arange(n_dates + 1)

def B(t):
    return (1 - np.exp(-a * t)) / a

def bond(r, t):
    """Price of a sure 1 in t years, if the short rate is r now."""
    b = B(t)
    A = (theta - sigma**2 / (2 * a**2)) * (b - t) - sigma**2 * b**2 / (4 * a)
    return np.exp(A - np.multiply.outer(r, b))

def simulate(n, rng):
    """Short rate and discount factor on each date, without any step error."""
    e = np.exp(-a * step)
    sd = sigma * np.sqrt((1 - e**2) / (2 * a))
    cov = sigma**2 * B(step)**2 / 2
    var = sigma**2 / a**2 * (step - 2 * B(step) + (1 - e**2) / (2 * a))
    rest = np.sqrt(var - cov**2 / sd**2)
    r, area = np.full(n, r0), np.zeros(n)
    rates, today = [r], [np.ones(n)]
    for _ in range(n_dates):
        x, y = rng.standard_normal((2, n))
        area = area + theta * step + (r - theta) * B(step)
        area += cov / sd * x + rest * y
        r = theta + (r - theta) * e + sd * x
        rates.append(r)
        today.append(np.exp(-area))
    return np.array(rates), np.array(today)   # rows: dates, columns: futures

known = bond(r0, dates[1:])                   # discount factors of today
fixed = (1 - known[-1]) / (step * known.sum())

def swap_value(r, k, rate=fixed):
    """Pay fixed, receive floating on 100. Value just after payment k."""
    if k == n_dates:
        return np.zeros_like(r)
    p = bond(r, dates[k + 1:] - dates[k])
    return 100 * (1 - p[..., -1] - rate * step * p.sum(axis=-1))

rng = np.random.default_rng(seed=175)
rates, today = simulate(40_000, rng)
V = np.array([swap_value(r, k) for k, r in enumerate(rates)])
owed = np.maximum(V, 0)                       # exposure
average = owed.mean(axis=1)                   # expected exposure
print(f"Fixed rate: {fixed:.3%}")
print("year   average value   expected exposure   95% are below")
for k in (0, 2, 6, 10, 14, 18, 20):
    print(f"{dates[k]:<7.0f}{V[k].mean():10.2f}{average[k]:17.2f}"
          f"{np.quantile(owed[k], 0.95):18.2f}")
each = owed[1:].mean(axis=0)                  # one number per future
print(f"Expected positive exposure: {average[1:].mean():.2f}"
      f" ± {1.96 * each.std() / 200:.2f}")
print(f"Error of the averages above: at most"
      f" {1.96 * V.std(axis=1).max() / 200:.2f}")`,
};

const cva: Cell = {
  id: "17.5/cva",
  title: "The price of a partner who may fail",
  prints: ["CVA: 0.183 ± 0.002", "2.4 bp of the notional"],
  code: String.raw`hazard, R = 0.02, 0.40                # of the other side, under Q
alive = np.exp(-hazard * dates)
fails = alive[:-1] - alive[1:]         # chance to fail in each half-year

def cva_of(owed):
    """Sum over the dates, and the error of the simulation."""
    each = (1 - R) * fails @ (today[1:] * owed[1:])   # one number per future
    return each.mean(), 1.96 * each.std() / np.sqrt(each.size)

value, error = cva_of(owed)
print(f"CVA: {value:.3f} ± {error:.3f} on a notional of 100")

annuity = step * np.sum(known * alive[1:])            # risky annuity, 17.2
print(f"As a yearly fee: {1e4 * value / 100 / annuity:.1f} bp of the notional")
owed_today = (today * owed).mean(axis=1)              # in today's money
flat = step * np.sum(alive[1:] * owed_today[1:]) / annuity
print(f"Average exposure {flat:.2f} x spread {hazard * (1 - R):.2%}"
      f" x annuity {annuity:.2f} = {flat * hazard * (1 - R) * annuity:.3f}")`,
};

const check: Cell = {
  id: "17.5/check",
  title: "Is the simulation right?",
  prints: ["All passed: True"],
  code: String.raw`ok = []
def test(name, x, known_value):
    se = x.std() / np.sqrt(x.size)
    ok.append(abs(x.mean() - known_value) < 3.5 * se)
    print(f"{name:<36}{x.mean():8.4f} ± {1.96 * se:.4f}{known_value:9.4f}")

print("                                      simulated          exact")
# 1. Discount factors of today must come back
test("sure 1 in 10 years", today[-1], known[-1])
later = today[10] * bond(rates[10], np.array([5.0]))[:, 0]
test("the same, seen from year 5", later, known[-1])
# 2. What the swap is worth in year 3, plus what it paid before, is 0 today
k = 6
left = 100 * (known[k - 1] - known[-1] - fixed * step * known[k:].sum())
test("swap in year 3, today's money", today[k] * V[k], left)

# 3. Let the other side fail at a random time and count the loss
rng = np.random.default_rng(seed=1752)
tau = rng.exponential(1 / hazard, size=40_000)
k = np.ceil(tau / step).astype(int)           # first date after the failure
hit = k <= n_dates
k = np.where(hit, k, 0)
who = np.arange(40_000)
loss = hit * (1 - R) * today[k, who] * owed[k, who]
test("loss, one failure at a time", loss, value)
print("All passed:", bool(np.all(ok)))`,
};

const protect: Cell = {
  id: "17.5/protect",
  title: "Netting, and collateral that comes late",
  prints: ["with netting: 0.24", "sum 0.537", "0.0262"],
  code: String.raw`# A second swap with the same partner: receive a fixed 3.5%
other = -np.array([swap_value(r, k, 0.035) for k, r in enumerate(rates)])
one, err_1 = cva_of(owed)
two, err_2 = cva_of(np.maximum(other, 0))
both, err = cva_of(np.maximum(V + other, 0))
print(f"CVA of swap 1 {one:.3f}, of swap 2 {two:.3f}, sum {one + two:.3f}"
      f" (each ± {max(err_1, err_2):.3f})")
print(f"Both together, with netting: {both:.4f} ± {err:.4f}")

# Both sides deposit the value of a few days ago. Only the change is open
rng = np.random.default_rng(seed=1753)
print("\ndelay        largest expected exposure      CVA")
for days in (0, 1, 5, 10, 20, 60):
    d = days / 250
    late = np.zeros_like(V)
    for k in range(1, n_dates):
        e = np.exp(-a * d)
        shock = sigma * np.sqrt((1 - e**2) / (2 * a)) * rng.standard_normal(
            V.shape[1])
        then = theta + (rates[k] - theta) * e + shock     # d years later
        late[k] = np.maximum(swap_value(then, k) - V[k], 0)
    c, err = cva_of(late)
    print(f"{days:>2} days{late.mean(axis=1).max():20.2f}{c:21.4f} ± {err:.4f}")
print(f"none   {average.max():20.2f}{one:21.4f} ± {err_1:.4f}")`,
};

const sensitivity: Cell = {
  id: "17.5/sensitivity",
  title: "Wrong-way risk",
  prints: ["2.45 times", "0.52 times", "1.67 times"],
  code: String.raw`import matplotlib.pyplot as plt

def linked_cva(link):
    """Our own invention: the chance to fail grows by the factor exp(link)
    when the short rate is one standard deviation higher. Its average on
    each date stays."""
    left = np.ones(V.shape[1])                # chance to be alive, by future
    each = np.zeros(V.shape[1])
    exposure_then = np.zeros(n_dates + 1)
    for k in range(1, n_dates + 1):
        z = (rates[k] - rates[k].mean()) / rates[k].std()
        weight = left * np.exp(link * z)
        chance = fails[k - 1] * weight / weight.mean()
        left = left - chance
        each += (1 - R) * chance * today[k] * owed[k]
        exposure_then[k] = np.sum(chance * owed[k]) / np.sum(chance)
    return each.mean(), 1.96 * each.std() / np.sqrt(each.size), exposure_then

fig, ax = plt.subplots(figsize=(7, 3.4))
print("link    CVA                 against no link")
for link in (-0.5, 0.0, 0.5, 1.0):
    c, err, then = linked_cva(link)
    print(f"{link:+.1f}{c:9.3f} ± {err:.3f}{c / value:15.2f} times")
    ax.plot(dates, then, label=f"link {link:+.1f}")
ax.set_xlabel("Year")
ax.set_ylabel("Average exposure at a failure")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "17.5/fit",
  title: "Twenty years of rates, and what they leave open",
  prints: ["SYNTHETIC. Volatility 0.98% ± 0.09%", "range -0.16 to 0.31", "0.271", "0.091"],
  code: String.raw`# SYNTHETIC: 20 years of monthly short rates from the same model
rng = np.random.default_rng(seed=1754)
h, months = 1 / 12, 240
past = np.empty(months + 1)
past[0] = 0.03
for i in range(months):
    e = np.exp(-a * h)
    sd = sigma * np.sqrt((1 - e**2) / (2 * a))
    past[i + 1] = theta + (past[i] - theta) * e + sd * rng.standard_normal()

# Lesson 8.3: next rate = level + slope x present rate + noise
x, y = past[:-1], past[1:]
slope, level = np.polyfit(x, y, 1)
noise = y - level - slope * x
s_noise = noise.std(ddof=2)
se_slope = s_noise / (x.std() * np.sqrt(months))
a_fit = -np.log(slope) / h
low, high = [-np.log(slope + q * se_slope) / h for q in (1.96, -1.96)]
s_fit = s_noise / np.sqrt(h)
error = 1.96 * s_fit / np.sqrt(2 * months)
print(f"SYNTHETIC. Volatility {s_fit:.2%} ± {error:.2%}, true 1.00%")
print(f"Pull back to the mean: {a_fit:.2f}, range {low:.2f} to {high:.2f}, "
      "true 0.10")

keep = a
print("\npull    CVA of the swap")
for a in (0.01, 0.10, 0.30, 0.50):            # used by all functions above
    known = bond(r0, dates[1:])
    rate = (1 - known[-1]) / (step * known.sum())
    q, disc = simulate(20_000, np.random.default_rng(seed=1755))
    v = np.array([swap_value(x, k, rate) for k, x in enumerate(q)])
    each = (1 - R) * fails @ (disc[1:] * np.maximum(v[1:], 0))
    error = 1.96 * each.std() / np.sqrt(20_000)
    print(f"{a:.2f}{each.mean():10.3f} ± {error:.3f}")
a = keep
known = bond(r0, dates[1:])`,
};

const exercise: Cell = {
  id: "17.5/exercise",
  title: "Your turn: cva_from_paths",
  code: String.raw`import numpy as np

def cva_from_paths(V, today, alive, R):
    """V: value of the contract to you. Rows are dates 0, 1, ..., n and
    columns are futures. today: value today of 1 paid on that date in that
    future, same shape. alive: chance that the other side is still alive on
    each date, alive[0] = 1. A failure between two dates counts at the later
    one, and then you lose 1 - R of what is owed to you. Default and V are
    independent. Give back the CVA."""
    raise NotImplementedError


V = [[0, 0], [4, -4], [2, -6]]
print(f"{cva_from_paths(V, np.ones((3, 2)), [1, 0.9, 0.8], 0.4):.3f}")`,
  check: String.raw`import numpy as np
V = np.array([[0.0, 0, 0], [6.0, -3, 0], [9.0, 3, -12], [0, 0, 0]])
d = np.array([[1.0, 1, 1], [0.9, 0.95, 1.0], [0.8, 0.9, 1.0], [0.7, 0.8, 1.0]])
G = np.array([1.0, 0.9, 0.7, 0.6])
out = cva_from_paths(V, d, G, 0.25)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
expect(np.size(out) == 1, "Give back one number, the average over all futures.")
got = float(out)
pos = np.maximum(V, 0)
fails = G[:-1] - G[1:]
want = 0.75 * np.sum(fails * (d[1:] * pos[1:]).mean(axis=1))
expect(not close(got, 0.75 * np.sum(fails * (d[1:] * V[1:]).mean(axis=1)), 1e-9), "Futures in which you owe money reduce your loss here. They must count as zero, not as a gain.")
expect(not close(got, 0.75 * np.sum(fails * np.maximum((d[1:] * V[1:]).mean(axis=1), 0)), 1e-9), "You averaged first and cut off afterwards. Cut off in each future, then average.")
expect(not close(got, want / 0.75, 1e-9), "Only the part 1 - R is lost.")
expect(not close(got, want / 3, 1e-9), "You lose 1 - R, not R.")
expect(not close(got, 0.75 * np.sum((1 - G[1:]) * (d[1:] * pos[1:]).mean(axis=1)), 1e-9), "1 - alive counts a failure again on every later date. Use the fall of alive from one date to the next.")
expect(not close(got, 0.75 * np.sum(fails * pos[1:].mean(axis=1)), 1e-9), "Multiply with the discount factors, future by future.")
expect(not close(got, 0.75 * np.sum(fails * (d[:-1] * pos[:-1]).mean(axis=1)), 1e-9), "A failure counts at the later of the two dates.")
expect(close(got, want, 1e-9), f"The answer for the test is {want:.4f}. Yours is {got:.4f}.")
expect(close(float(cva_from_paths([[0, 0], [4, -4]], [[1, 1], [1, 1]], [1, 0.5], 0)), 1.0, 1e-9), "It fails for plain lists. Turn the inputs into arrays with np.asarray.")`,
  solution: String.raw`import numpy as np

def cva_from_paths(V, today, alive, R):
    """V: value of the contract to you. Rows are dates 0, 1, ..., n and
    columns are futures. today: value today of 1 paid on that date in that
    future, same shape. alive: chance that the other side is still alive on
    each date, alive[0] = 1. A failure between two dates counts at the later
    one, and then you lose 1 - R of what is owed to you. Default and V are
    independent. Give back the CVA."""
    V, today, alive = np.asarray(V), np.asarray(today), np.asarray(alive)
    owed = np.mean(today * np.maximum(V, 0), axis=1)     # one per date
    fails = alive[:-1] - alive[1:]
    return (1 - R) * np.sum(fails * owed[1:])


V = [[0, 0], [4, -4], [2, -6]]
print(f"{cva_from_paths(V, np.ones((3, 2)), [1, 0.9, 0.8], 0.4):.3f}")`,
};

export const cells = { exposure, cva, check, protect, sensitivity, fit, exercise };
