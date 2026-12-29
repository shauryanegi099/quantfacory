import type { Cell } from "@/lib/python/types";

const futures: Cell = {
  id: "6.5/futures",
  title: "Freeze one point, let the futures run",
  prints: ["today", "B^2 - t", "exponential"],
  code: String.raw`import numpy as np

rng = np.random.default_rng(seed=605)
s, t = 9, 25                          # today, and a later day
now = 3.0                             # the gap today
sigma = 0.25                          # for the exponential
paths = 200_000

later = now + np.sqrt(t - s) * rng.standard_normal(paths)    # Markov: only now

def martingales(B, t):
    """The three key martingales at time t, for a path that stands at B."""
    M1 = B
    M2 = B**2 - t
    M3 = np.exp(sigma * B - sigma**2 * t / 2)
    return M1, M2, M3

print("                 today   average on day 25")
print(f"B^2           {now**2:8.3f}   {np.mean(later**2):8.3f}")
names = ("B", "B^2 - t", "exponential")
for name, m, future in zip(names, martingales(now, s), martingales(later, t)):
    print(f"{name:12s}  {m:8.3f}   {future.mean():8.3f}")`,
};

const check: Cell = {
  id: "6.5/check",
  title: "The same test from many frozen points",
  prints: ["frozen at", "Largest"],
  code: String.raw`rng = np.random.default_rng(seed=21)
def distance(now, s, t, wrong=False):
    """How many standard errors each average is from today's value."""
    later = now + np.sqrt(t - s) * rng.standard_normal(paths)
    out = []
    for m, future in zip(martingales(now, s), martingales(later, t)):
        future = future * np.exp(sigma**2 * (t - s) / 2) if wrong else future
        out.append((future.mean() - m) / (future.std() / np.sqrt(paths)))
    return out

print("frozen at        B    B^2 - t   exponential")
scores = []
for now_, s_ in ((-6, 16), (-1, 4), (0, 0), (3, 9), (8, 25)):
    z = distance(now_, s_, s_ + 16)
    scores += z
    print(f"{now_:3d}, day {s_:2d}   " + "   ".join(f"{v:+6.2f}" for v in z))
print(f"Largest of 15: {np.max(np.abs(scores)):.2f} standard errors")

z = distance(3, 9, 25, wrong=True)[2]
print(f"Exponential without its correction: {z:+.0f} standard errors")`,
};

const sensitivity: Cell = {
  id: "6.5/sensitivity",
  title: "Correct by the calendar or by the size?",
  prints: ["Best calendar", "Best band"],
  code: String.raw`import matplotlib.pyplot as plt

K, c = 40.0, 0.5            # cost of a correction; cost per day of a gap of 1
steps, per_day, books = 3200, 8, 400       # 400 days, 8 looks a day
rng = np.random.default_rng(seed=22)
moves = rng.standard_normal((steps, books)) / np.sqrt(per_day)

def run(rule, settings):
    """Cost per day and days between corrections, for each setting of a rule."""
    limit = np.array(settings, dtype=float)[:, None]
    gap = np.zeros((len(settings), books))
    age, cost, fixes = 0 * gap, 0 * gap, 0 * gap
    for move in moves:
        gap += move
        age += 1 / per_day
        cost += c * gap**2 / per_day
        size = age if rule == "calendar" else np.abs(gap)
        fix = size >= limit
        fixes += fix
        gap[fix] = 0
        age[fix] = 0
    days = steps / per_day
    cost = (cost + K * fixes) / days
    return days * books / fixes.sum(axis=1), cost.mean(axis=1)

waits = np.array([4, 6, 9, 12.5, 18, 25, 40])
bands = np.array([2, 2.5, 3, 3.5, 4.5, 5.5, 6.5])
N = np.linspace(3.5, 45, 200)
plt.plot(N, K / N + c * N / 2, color="C4", label="calendar, formula")
plt.plot(N, K / N + c * N / 6, color="C2", label="band, formula")
for rule, settings, color in (("calendar", waits, "C0"), ("band", bands, "C1")):
    between, cost = run(rule, settings)
    plt.plot(between, cost, "o", color=color, label=f"{rule}, simulated")
    best = cost.argmin()
    print(f"Best {rule} of those tried: {settings[best]:.1f}, "
          f"{between[best]:.1f} days between fixes, cost {cost[best]:.2f} a day")
plt.xlabel("Average days between two corrections")
plt.ylabel("Cost per day")
plt.ylim(0, 14)
plt.legend()
plt.show()`,
};

const fit: Cell = {
  id: "6.5/fit",
  title: "Does this gap remember?",
  prints: ["SYNTHETIC", "Last move", "Ten-day"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC, not a real book: 500 days of a gap. Each move keeps 0.3 of the last.
maker = np.random.default_rng(seed=8)
noise = maker.standard_normal(550)
move = np.zeros(550)
for i in range(1, 550):
    move[i] = 0.3 * move[i - 1] + noise[i]
gap = np.cumsum(move[50:])
print("SYNTHETIC: 500 days of a gap, hidden memory 0.3")

d = np.diff(gap)
nxt, last, level = d[1:], d[:-1], gap[1:-1]
X = np.column_stack([np.ones(len(nxt)), last, level])
beta, *_ = np.linalg.lstsq(X, nxt, rcond=None)
rest = nxt - X @ beta
cov = rest @ rest / (len(nxt) - 3) * np.linalg.inv(X.T @ X)
for k, name in ((1, "Last move"), (2, "Today's level")):
    se = np.sqrt(cov[k, k])
    z = beta[k] / se
    print(f"{name}: helps by {beta[k]:+.3f} (SE {se:.3f}), {z:+.1f} SE")

# Does the square grow like a clock?
daily = np.mean(d**2)
spans = np.arange(1, 21)
growth = np.array([np.mean((gap[k:] - gap[:-k])**2) for k in spans]) / daily
print(f"Ten-day squared move: {growth[9]:.1f} times the daily one "
      "(10 without memory)")

fig, axes = plt.subplots(1, 2, figsize=(9.5, 3.6))
axes[0].plot(last, nxt, "o", ms=3, alpha=0.5, color="C1")
line = np.array([-3.5, 3.5])
axes[0].plot(line, beta[0] + beta[1] * line, color="C2")
axes[0].set_xlabel("Last move")
axes[0].set_ylabel("Next move")
axes[1].plot(spans, spans, color="C4", label="no memory: a clock")
axes[1].plot(spans, growth, "o-", color="C1", label="this gap")
axes[1].set_xticks([1, 5, 10, 15, 20])
axes[1].set_xlabel("Days")
axes[1].set_ylabel("Squared move / daily one")
axes[1].legend()
plt.tight_layout()
plt.show()`,
};

const exercise: Cell = {
  id: "6.5/fair-score",
  title: "Your turn: fair_score",
  code: String.raw`import numpy as np

def fair_score(now, later):
    """How many standard errors the average of 'later' lies above 'now'.
    now: today's value of a process; later: many simulated future values."""
    raise NotImplementedError


print(f"{fair_score(100, [101, 99, 103, 105]):.3f}")`,
  check: String.raw`import numpy as np
demo = [101.0, 99.0, 103.0, 105.0]
out = fair_score(100.0, demo)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, "Return one number.")
x = np.array(demo)
right = (x.mean() - 100) / (x.std(ddof=1) / 2)
expect(not close(out, x.mean() - 100, 1e-9), "That is the difference. Divide it by the standard error of the average.")
expect(not close(out, (x.mean() - 100) / x.std(ddof=1), 1e-9) and not close(out, (x.mean() - 100) / x.std(), 1e-9), "You divided by the spread of single futures. The average is more certain than one future: divide the spread by the root of their number first.")
expect(not close(out, -right, 1e-9) and not close(out, -(x.mean() - 100) / (x.std() / 2), 1e-9), "The sign is reversed. A process that grows on average should get a positive score.")
expect(not close(out, (x.mean() - 100) / (x.var(ddof=1) / 2), 1e-9) and not close(out, (x.mean() - 100) / (x.var() / 2), 1e-9), "You used the variance. The standard error needs the standard deviation.")
expect(close(out, right, 1e-9) or close(out, (x.mean() - 100) / (x.std() / 2), 1e-9), f"For today's value 100 and the futures 101, 99, 103, 105 the score is {right:.3f}. Yours is {float(out):.3f}.")
expect(fair_score(100.0, [99.0, 97.0, 98.0]) < 0, "For futures that lie below today's value the score must be negative. Keep the sign.")
rng = np.random.default_rng(1)
B = 2 * rng.standard_normal(40000)
expect(abs(fair_score(0.0, B**2 - 4)) < 4, "B squared minus t is a martingale. Your score should be small for it.")
expect(fair_score(0.0, B**2) > 50, "B squared without the clock grows. Your score should be very large for it.")`,
  solution: String.raw`import numpy as np

def fair_score(now, later):
    """How many standard errors the average of 'later' lies above 'now'.
    now: today's value of a process; later: many simulated future values."""
    later = np.asarray(later, dtype=float)
    error = later.std(ddof=1) / np.sqrt(len(later))     # of the average
    return (later.mean() - now) / error


print(f"{fair_score(100, [101, 99, 103, 105]):.3f}")`,
};

export const cells = { futures, check, sensitivity, fit, exercise };
