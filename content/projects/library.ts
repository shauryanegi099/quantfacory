import type { Project } from "./types";

const data = String.raw`import numpy as np
from scipy.linalg import solve_banded


# A contract is a function: the price of the share goes in, money comes out.
def call(K):
    return lambda s: np.maximum(s - K, 0.0)


def put(K):
    return lambda s: np.maximum(K - s, 0.0)


def digital(K):
    return lambda s: np.where(s > K, 1.0, 0.0)


# Share 100, rate 5%, no dividend, volatility 20%, one year.
# Prices that other programs agree on.
KNOWN = {"call": 10.4506, "put": 5.5735, "digital": 0.5323,
         "three-step tree": 11.0439, "American put": 6.0904,
         "call that dies at 90": 8.6655}

print("SYNTHETIC: a made-up share and made-up contracts.")
for name, value in KNOWN.items():
    print(f"{name:<22s}{value:>9.4f}")
`;

const treeStart = String.raw`def price_tree(payoff, american=False, S=100.0, r=0.05, q=0.0,
               sigma=0.2, T=1.0, steps=500):
    dt = T / steps
    up = np.exp(sigma * np.sqrt(dt))`;
const treeShow = String.raw`print(f"Three steps:   {price_tree(call(100), steps=3):.4f}")
for steps in (100, 101, 500, 501):
    print(f"{steps} steps:     {price_tree(call(100), steps=steps):.4f}")
print(f"American put:  {price_tree(put(100), True, steps=2000):.4f}")
`;
const pdeStart = String.raw`def price_pde(payoff, american=False, S=100.0, r=0.05, q=0.0,
              sigma=0.2, T=1.0, space=400, times=200):
    half = 6 * sigma * np.sqrt(T)
    x = np.linspace(-half, half, space + 1)       # log(price / S)`;
const pdeShow = String.raw`for name, contract, early in [("call", call(100), False),
                              ("put", put(100), False),
                              ("American put", put(100), True)]:
    x = price_pde(contract, early)
    print(f"{name:<14s}{x:.4f}   off by {x - KNOWN[name]:+.4f}")
`;
const pathsStart = String.raw`def price_paths(payoff, S=100.0, r=0.05, q=0.0, sigma=0.2, T=1.0,
                looks=50, paths=20000, seed=1, helper=None):
    rng = np.random.default_rng(seed)
    dt = T / looks
    z = rng.normal(size=(paths, looks))`;
const pathsShow = String.raw`def average_call(path):                     # pays on the average price
    return np.maximum(path.mean(axis=1) - 100, 0)


def geometric_call(path):                   # pays on the geometric average
    return np.maximum(np.exp(np.log(path).mean(axis=1)) - 100, 0)


# The geometric average of 50 looks is lognormal: price it with the ruler.
n = 50
spread = 0.2 * np.sqrt((n + 1) * (2 * n + 1) / (6 * n**2))
drift = (0.05 - 0.2**2 / 2) * (n + 1) / (2 * n) + spread**2 / 2
GEOMETRIC = price_grid(call(100), r=0.05, q=0.05 - drift, sigma=spread)

for name, contract, helper in [
        ("geometric", geometric_call, None),
        ("average", average_call, None),
        ("average, helped", average_call, (geometric_call, GEOMETRIC))]:
    x, error = price_paths(contract, helper=helper)
    print(f"{name:<17s}{x:.4f} +- {2 * error:.4f}")
print(f"{'geometric, known':<17s}{GEOMETRIC:.4f}")
`;
const auditStart = String.raw`# Four engines from a colleague. Each has something wrong with it.
def no_growth(payoff, american=False, r=0.05, **share):
    return np.exp(-r) * price_tree(payoff, american, r=0.0, **share)


def lazy(payoff, american=False, **share):
    return price_tree(payoff, **share)


def short_year(payoff, american=False, sigma=0.2, **share):
    sigma = sigma * np.sqrt(252 / 365)
    return price_tree(payoff, american, sigma=sigma, **share)


def hasty(payoff, american=False, sigma=0.2, r=0.05):
    x = np.linspace(-1.2, 1.2, 121)
    dt, h = 1 / 100, x[1] - x[0]
    s = 100 * np.exp(x)
    v = payoff(s)
    for _ in range(100):
        curve = (v[2:] - 2 * v[1:-1] + v[:-2]) / h**2
        slope = (v[2:] - v[:-2]) / 2 / h
        v[1:-1] += dt * (sigma**2 / 2 * curve
                         + (r - sigma**2 / 2) * slope - r * v[1:-1])
        if american:
            v = np.maximum(v, payoff(s))
    return v[60]
`;
const auditShow = String.raw`for engine in (price_tree, price_pde, no_growth, lazy, short_year, hasty):
    found = ", ".join(broken_laws(engine)) or "no law broken"
    print(f"{engine.__name__:<12s}{found}")
`;
const orderShow = String.raw`exact_call = price_grid(call(100))
exact_digital = price_grid(digital(100), nodes=200001)
sizes = np.array([50, 100, 200, 400, 800])
tree = [price_tree(call(100), steps=n) - exact_call for n in sizes]
jump = [price_tree(digital(100), steps=n) - exact_digital for n in sizes]
pde = [price_pde(call(100), space=n, times=n) - exact_call for n in sizes]
walks = 20 * sizes
luck = [price_paths(average_call, paths=n)[1] for n in walks]
for name, n, e in [("tree, call", sizes, tree), ("tree, digital", sizes, jump),
                   ("equation, call", sizes, pde), ("simulation", walks, luck)]:
    print(f"{name:<16s}error {abs(e[0]):.5f} to {abs(e[-1]):.5f}, "
          f"power {order(n, e):+.2f}")
`;
const barrierShow = String.raw`print(f"Watched all the time:  {knock_out(call(100), 90):.4f}")


def dies_at_90(path):
    return call(100)(path[:, -1]) * (path.min(axis=1) > 90)


def plain_call(path):
    return call(100)(path[:, -1])


for looks, name in [(252, "every day"), (52, "every week"), (12, "every month")]:
    x, error = price_paths(dies_at_90, looks=looks, seed=4,
                           helper=(plain_call, price_grid(call(100))))
    moved = 90 * np.exp(-0.5826 * 0.2 * np.sqrt(1 / looks))
    print(f"Watched {name:<14s} {x:.3f} +- {2 * error:.3f}, "
          f"barrier moved: {knock_out(call(100), moved):.3f}")
`;

const pdeBody = String.raw`
    s = S * np.exp(x)
    h, dt = x[1] - x[0], T / times
    pull, drift = sigma**2 / 2 / h**2, (r - q - sigma**2 / 2) / 2 / h
    down, mid, up = pull - drift, -2 * pull - r, pull + drift
    bands = np.zeros((3, space - 1))          # the side that is solved for
    bands[0, 1:] = -dt / 2 * up
    bands[1] = 1 - dt / 2 * mid
    bands[2, :-1] = -dt / 2 * down
    value = payoff(s)
    for k in range(1, times + 1):
        left = k * dt                         # time left to expiry
        ends = s[[0, -1]]
        edge = np.exp(-r * left) * payoff(ends * np.exp((r - q) * left))`;
const pdeEnd = String.raw`
        right = value[1:-1] + dt / 2 * (
            down * value[:-2] + mid * value[1:-1] + up * value[2:])
        right[0] += dt / 2 * down * edge[0]
        right[-1] += dt / 2 * up * edge[1]
        value[1:-1] = solve_banded((1, 1), bands, right)
        value[0], value[-1] = edge`;

export const library: Project = {
  slug: "pricing-library",
  letter: "A",
  title: "An option pricing library",
  question: "How do you know that a pricing program is right?",
  about: [
    "A pricing program always prints a number. A wrong one prints a number too, and it looks just as good. So the hard part of a pricing library is not the pricing. It is the testing.",
    "You will build four engines that share no idea with each other: an average over a grid, a tree, the equation of Black and Scholes, and simulation. Then you make them test each other, you catch a colleague's mistakes with laws that every price must obey, and you find out how fast each engine gets better. One share serves for the whole project: price 100, rate 5%, volatility 20%, one year.",
  ],
  hours: "10 hours",
  needs: ["10.6", "11.2", "15.2", "15.7"],
  data: {
    intro: ["A contract is a function here. You give it the price of the share at the end, and it returns the money. Every engine takes such a function, so a new contract never needs a new engine."],
    cell: {
      id: "projects/library/data",
      title: "Contracts and known answers",
      code: data,
      prints: ["SYNTHETIC", "10.4506", "8.6655"],
    },
  },
  milestones: [
    {
      title: "The ruler",
      task: [
        "Write `price_grid(payoff, …)`. Under the pricing measure the share ends at $S\\,e^{(r-q-\\sigma^2/2)T+\\sigma\\sqrt T\\,z}$ with $z$ standard normal. Average the payoff over a fine grid of $z$, weighted with the bell, and discount.",
        "This engine cannot do much. It knows nothing about early exercise or about the way to expiry. But it is short, so it is easy to get right, and it becomes the ruler for the other three.",
        "If your own function from the workshop has passed its tests, compare it with this ruler. The forward here is $100\\,e^{0.05}$. You get no solution for that part.",
      ],
      cell: {
        id: "projects/library/grid",
        title: "Your ruler",
        code: String.raw`def price_grid(payoff, S=100.0, r=0.05, q=0.0, sigma=0.2, T=1.0,
               nodes=20001):
    z = np.linspace(-8, 8, nodes)
    raise NotImplementedError


for name, contract in [("call", call(100)), ("put", put(100)),
                       ("digital", digital(100))]:
    x = price_grid(contract)
    print(f"{name:<9s}{x:.4f}   off by {x - KNOWN[name]:+.4f}")
`,
        solution: String.raw`def price_grid(payoff, S=100.0, r=0.05, q=0.0, sigma=0.2, T=1.0,
               nodes=20001):
    z = np.linspace(-8, 8, nodes)
    weight = np.exp(-z**2 / 2)
    weight /= weight.sum()
    end = S * np.exp((r - q - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)
    return np.exp(-r * T) * payoff(end) @ weight


for name, contract in [("call", call(100)), ("put", put(100)),
                       ("digital", digital(100))]:
    x = price_grid(contract)
    print(f"{name:<9s}{x:.4f}   off by {x - KNOWN[name]:+.4f}")
`,
        check: String.raw`one = price_grid(lambda s: np.ones_like(s))
expect(not close(one, 1.0, 1e-3), "A contract that always pays 1 in a year is worth 1 today in your engine. You forgot to discount.")
expect(close(one, 0.951229, 1e-4), "A contract that always pays 1 in a year must be worth 0.9512. Do your weights add up to 1?")
share = price_grid(lambda s: s)
expect(close(share, 100, 0.01), f"A contract that pays the share itself must be worth 100. Yours is {share:.2f}. Look at the drift in the exponent.")
expect(close(price_grid(call(100)), 10.4506, 0.001), "The two easy contracts are right, but the call is not 10.4506. Look at the volatility: it goes with the square root of T.")
x = price_grid(call(105), q=0.03, sigma=0.25, T=0.5)
expect(close(x, 5.2966, 0.002), f"With strike 105, a dividend yield of 3%, volatility 25% and half a year the call is 5.2966. Yours is {x:.4f}.")
`,
        prints: ["call     10.4506", "put      5.5735", "digital  0.5323"],
      },
      comment: [
        "Look at the first two lines of the hidden check. They price a contract that always pays 1, and a contract that pays the share. Both have an answer that needs no model: 0.9512 and 100. Between them they catch a missing discount, weights that do not add up and a wrong drift.",
        "Start every new engine with these two contracts. They take a minute and find most mistakes.",
      ],
    },
    {
      title: "The tree",
      task: [
        "Write `price_tree(payoff, american=False, …)` with the usual steps of Cox, Ross and Rubinstein from lesson 10.6: up by $u=e^{\\sigma\\sqrt{\\Delta t}}$, down by $1/u$, and the probability that makes the share grow at the rate minus the dividend.",
        "Walk backwards from expiry. With `american=True`, compare the value at every point with the payoff you could take there and then.",
        "The three-step tree has a known price, so you can check by hand before you trust 500 steps.",
      ],
      cell: {
        id: "projects/library/tree",
        title: "Your tree",
        code: `${treeStart}
    raise NotImplementedError


${treeShow}`,
        solution: `${treeStart}
    p = (np.exp((r - q) * dt) - 1 / up) / (up - 1 / up)
    ups = np.arange(steps + 1)
    value = payoff(S * up**(2.0 * ups - steps))
    for day in range(steps - 1, -1, -1):
        value = np.exp(-r * dt) * (p * value[1:] + (1 - p) * value[:-1])
        if american:
            now = S * up**(2.0 * ups[:day + 1] - day)
            value = np.maximum(value, payoff(now))
    return float(value[0])


${treeShow}`,
        check: String.raw`expect(np.ndim(price_tree(call(100), steps=3)) == 0, "Return one number, the value at the root of the tree.")
share = price_tree(lambda s: s, steps=50)
expect(close(share, 100, 1e-6), f"A contract that pays the share must be worth exactly 100 on the tree. Yours is {share:.3f}. Look at the probability of a step up.")
x = price_tree(call(100), steps=3)
expect(close(x, 11.0439, 1e-3), f"With three steps the call is 11.0439. Yours is {x:.4f}.")
expect(close(price_tree(lambda s: s, q=0.04, steps=50), 100 * np.exp(-0.04), 1e-6), "With a dividend yield the share is worth less to somebody who gets it only at the end. The yield belongs in the probability.")
a, e = price_tree(put(100), True), price_tree(put(100))
expect(a > e + 0.1, "The American put has the same price as the European one. Compare with the payoff at every point on the way back.")
expect(close(a, 6.0904, 0.006), f"The American put is near 6.090 with 500 steps. Yours is {a:.4f}.")
expect(close(price_tree(put(150), True), 50, 1e-9), "An American put far in the money is worth its payoff today, 50. The root of the tree needs the comparison too.")
expect(close(price_tree(call(100), True), price_tree(call(100)), 1e-9), "Without a dividend it never pays to exercise a call early, so both prices must be the same.")
`,
        prints: ["Three steps:   11.0439", "100 steps:     10.4306", "101 steps:     10.4", "American put:  6.0900"],
      },
      comment: [
        "One hundred steps give a price that is too low, and one hundred and one a price that is too high. The strike lies on a point of the last row in the first case, and between two points in the second. More steps shrink the zigzag, but they do not remove it.",
        "This is a trap for tests. If you compare 100 steps with 101, the difference tells you more about the strike than about the size of the error. Average the two and most of it cancels.",
      ],
    },
    {
      title: "The equation",
      task: [
        "Write `price_pde(payoff, american=False, …)`. Use the logarithm of the price, so that the equation has constant coefficients: $V_\\tau=\\tfrac12\\sigma^2V_{xx}+(r-q-\\tfrac12\\sigma^2)V_x-rV$, where $\\tau$ is the time left. Step it with Crank-Nicolson, as in lesson 15.7.",
        "On the two edges of the grid the share is so far from the strike that nothing is open any more. The value there is the discounted payoff at the forward. `solve_banded` from SciPy solves the three-diagonal system. Leave out the few implicit steps with which that lesson begins. They matter most when you read delta and gamma off the grid, and here you need the price.",
        "For an American contract, take the larger of the value and the payoff after every step.",
      ],
      cell: {
        id: "projects/library/pde",
        title: "Your solver for the equation",
        code: `${pdeStart}
    raise NotImplementedError


${pdeShow}`,
        solution: `${pdeStart}${pdeBody}
        if american:
            edge = np.maximum(edge, payoff(ends))${pdeEnd}
        if american:
            value = np.maximum(value, payoff(s))
    return float(value[space // 2])


${pdeShow}`,
        check: String.raw`one = price_pde(lambda s: np.ones_like(s))
expect(close(one, 0.951229, 1e-4), f"A contract that always pays 1 must be worth 0.9512. Yours is {one:.4f}. The term with -r belongs to the middle band, on both sides.")
share = price_pde(lambda s: s, q=0.02)
expect(close(share, 100 * np.exp(-0.02), 0.02), f"A contract that pays the share, with a yield of 2%, is worth 98.02. Yours is {share:.2f}. Look at the drift term and at the two edges.")
x = price_pde(call(100))
expect(close(x, 10.4506, 0.003), f"The call should be within 0.003 of 10.4506. Yours is {x:.4f}.")
x = price_pde(call(100), space=100, times=100)
expect(close(x, 10.4376, 0.004), "With 100 steps each way the error of Crank-Nicolson is about 0.013. Yours is another scheme, or one side is off by a step.")
a = price_pde(put(100), True)
expect(a > price_pde(put(100)) + 0.1, "The American put has the same price as the European one. Compare with the payoff after every step.")
expect(close(a, 6.0904, 0.006), f"The American put should be near 6.087 with this grid. Yours is {a:.4f}.")
x = price_pde(call(105), q=0.03, sigma=0.25, T=0.5)
expect(close(x, 5.2966, 0.003), f"With strike 105, yield 3%, volatility 25% and half a year the call is 5.2966. Yours is {x:.4f}.")
`,
        prints: ["call          10.4498   off by -0.0008", "put           5.5727   off by -0.0008", "American put  6.0866   off by -0.0038"],
      },
      comment: [
        "The tree and this solver agree, although their code has nothing in common. That is worth more than either engine alone. One mistake rarely puts the same wrong number into two different programs, unless you made the same wrong assumption in both.",
        "The American put is less exact than the European one with the same grid. You compare **after** each step, so during a step the holder cannot exercise. Test this: with `times=3200` instead of 200 the miss shrinks from 0.0038 to 0.0011, and what is left belongs to the spacing of the grid. Lesson 15.7 has a better way, with the floor inside the step.",
      ],
    },
    {
      title: "Simulation, with an error bar",
      task: [
        "Write `price_paths(payoff, …)`. The payoff now gets a table with one row for each path and one column for each look at the price, so it can depend on the whole way. Return two numbers: the price and its standard error.",
        "A price from simulation without its error is not a result. So the function must not be able to return one without the other.",
        "`helper`, if given, is a pair: another payoff on the same paths, and its known price. Use it as a control variate (lesson 15.2). Subtract its miss, times the slope from a regression.",
      ],
      cell: {
        id: "projects/library/paths",
        title: "Your simulation",
        code: `${pathsStart}
    raise NotImplementedError


${pathsShow}`,
        solution: `${pathsStart}
    step = (r - q - sigma**2 / 2) * dt + sigma * np.sqrt(dt) * z
    path = S * np.exp(np.cumsum(step, axis=1))
    x = np.exp(-r * T) * payoff(path)
    if helper is not None:
        other, known = helper
        y = np.exp(-r * T) * other(path)
        both = np.cov(x, y)
        x = x - both[0, 1] / both[1, 1] * (y - known)
    return x.mean(), x.std(ddof=1) / np.sqrt(paths)


${pathsShow}`,
        check: String.raw`seen = []
price_paths(lambda p: seen.append(p.shape) or p[:, -1], looks=7, paths=11)
expect(seen and seen[0] == (11, 7), "The payoff should get a table with one row for each path and one column for each look.")
out = price_paths(lambda p: p[:, -1], paths=5000)
expect(np.size(out) == 2, "Return two numbers: the price and its standard error.")
x, error = out
expect(close(error, 0.29, 0.03), f"The standard error of the share itself with 5,000 paths is about 0.29. Yours is {error:.3f}. Divide the spread of the discounted payoffs by the square root of the number of paths.")
expect(abs(x - 100) < 4 * error, "A contract that pays the share should be worth 100, up to luck. Look at the drift.")
end = lambda p: call(100)(p[:, -1])
x, error = price_paths(end, looks=12, paths=40000, seed=6)
expect(abs(x - 10.4506) < 4 * error, f"The call from simulation is {x:.2f} with an error of {error:.3f}, too far from 10.45.")
expect(price_paths(end) == price_paths(end), "The same seed must give the same price. Make the generator inside the function.")
helped, small = price_paths(end, looks=12, paths=5000, helper=(lambda p: p[:, -1], 100.0))
plain, large = price_paths(end, looks=12, paths=5000)
expect(small < 0.5 * large, "With the share as helper the error should fall by more than half. Subtract slope * (helper - known) from every path before you average.")
expect(abs(helped - 10.4506) < 4 * small, "The helper makes the price wrong. Its known price is a price of today, so discount its payoff as well.")
`,
        prints: ["geometric        5.6", "average          5.8", "average, helped  5.858", "geometric, known 5.6411"],
      },
      comment: [
        "The help is large. With the same 20,000 paths the range shrinks from about 0.11 to 0.003 on each side. To get that without help you would need more than a thousand times as many paths.",
        "The helper itself was priced by your first engine. The geometric average of lognormal prices is lognormal again, with its own volatility and drift, so the ruler can measure it. This is how a library grows: a new engine is tested against an old one in the one corner where both can work.",
      ],
    },
    {
      title: "Catch the broken engines",
      task: [
        "Some mistakes show without any known price, because every price must obey certain laws. Write `broken_laws(engine)`. It returns a list with the names of the laws that the engine breaks, in this order, with a tolerance of 0.02:",
        "`\"parity\"`: for strikes 80, 100 and 120, call minus put is $S-Ke^{-rT}$. `\"strikes\"`: for strikes 70, 80, … 130, the call falls as the strike rises, and it never bends downwards: $C(K-10)-2C(K)+C(K+10)\\ge 0$. `\"volatility\"`: the call with strike 100 rises when `sigma` goes through 0.1, 0.2, 0.3, 0.4. `\"early\"`: for strikes 80, 100 and 130, the American put is worth at least the European one, and at least its payoff today.",
        "Then run it on your own engines and on the four of a colleague. Before you do, read them and write down which law you expect each one to break.",
      ],
      cell: {
        id: "projects/library/laws",
        title: "Your audit",
        code: `${auditStart}

def broken_laws(engine, tolerance=0.02):
    raise NotImplementedError


${auditShow}`,
        solution: `${auditStart}

def broken_laws(engine, tolerance=0.02):
    found = []
    gaps = [engine(call(K)) - engine(put(K)) - (100 - K * np.exp(-0.05))
            for K in (80, 100, 120)]
    if np.max(np.abs(gaps)) > tolerance:
        found.append("parity")
    calls = np.array([engine(call(K)) for K in range(70, 131, 10)])
    if (np.diff(calls) > tolerance).any() or (
            np.diff(calls, 2) < -tolerance).any():
        found.append("strikes")
    by_sigma = [engine(call(100), sigma=v) for v in (0.1, 0.2, 0.3, 0.4)]
    if np.min(np.diff(by_sigma)) <= 0:
        found.append("volatility")
    early = [(engine(put(K), True), engine(put(K)), max(K - 100, 0))
             for K in (80, 100, 130)]
    if any(a < max(e, now) - tolerance for a, e, now in early):
        found.append("early")
    return found


${auditShow}`,
        check: String.raw`import warnings
def make(change):
    return lambda payoff, american=False, **share: change(payoff, american, share)
fair = make(lambda p, a, k: price_tree(p, a, steps=60, **k))
expect(list(broken_laws(fair)) == [], f"A healthy tree breaks no law, but you report {broken_laws(fair)}. Leave room for the tolerance.")
dear = make(lambda p, a, k: price_tree(p, a, steps=60, **k) + (0.5 if p(1.0) == 0 else 0))
expect("parity" in broken_laws(dear), "This engine charges 0.5 too much for every call. Parity between call and put should notice.")
bump = make(lambda p, a, k: price_tree(p, a, steps=60, **k) + (3.0 if p(200.0) == 110 else 0))
expect(list(broken_laws(bump)) == ["strikes"], f"This engine is wrong for the call with strike 90 only, by 3. You report {broken_laws(bump)}, and it should be ['strikes']: a price between two others that sticks out.")
dead = make(lambda p, a, k: price_tree(p, a, steps=60, **{**k, "sigma": 0.2}))
expect(list(broken_laws(dead)) == ["volatility"], f"This engine ignores the volatility you give it. You report {broken_laws(dead)}, and it should be ['volatility'].")
late = make(lambda p, a, k: price_tree(p, False, steps=60, **k))
expect(list(broken_laws(late)) == ["early"], f"This engine ignores early exercise. You report {broken_laws(late)}, and it should be ['early']. Compare with the payoff today as well.")
`,
        prints: ["price_tree  no law broken", "price_pde   no law broken", "no_growth   parity, early", "lazy        early", "short_year  no law broken", "hasty       volatility"],
      },
      comment: [
        "Three of the four are caught. `no_growth` lets the share grow at 0%, which breaks parity, and it discounts even the money you could take today. `lazy` forgets early exercise.",
        "`hasty` is the dangerous one. It steps the equation forward in the simplest way. At a volatility of 20% it is off by only 0.02, and it passes three of the four laws. At 21% it returns minus 2.7 million. At 20% its steps sit on the limit of lesson 15.6: the rule asks for 101 of them, it takes 100, and nothing has time to grow. That is the one case that its author tried. So test an engine away from the case you built it with.",
        "`short_year` breaks no law at all. It counts trading days in one place and calendar days in another, so its volatility is 17% too low. Its prices belong to a possible world. It is the wrong world. No law can see that. Only a price that you know from elsewhere can: it says 9.19 for a call that is worth 10.45.",
        "So a library needs both kinds of tests. Laws find programs that contradict themselves. Known answers find programs that are consistent and wrong.",
      ],
    },
    {
      title: "How fast does the error shrink?",
      task: [
        "If an engine works as its theory says, its error shrinks like a power of the effort. Write `order(sizes, errors)`. It returns the slope of the logarithm of the size of the error against the logarithm of `sizes`. An error like $1/n$ gives $-1$.",
        "Guess the four powers before you run the cell. For the simulation, the standard error stands in for the error.",
      ],
      cell: {
        id: "projects/library/order",
        title: "Your measure of progress",
        code: String.raw`def order(sizes, errors):
    raise NotImplementedError


${orderShow}`,
        solution: String.raw`def order(sizes, errors):
    x, y = np.log(sizes), np.log(np.abs(errors))
    x = x - x.mean()
    return x @ (y - y.mean()) / (x @ x)


${orderShow}`,
        check: String.raw`n = np.array([10, 20, 40, 80])
expect(close(order(n, 3.0 / n), -1, 1e-9), "Errors that fall like 1/n have the power -1.")
expect(close(order(n, -5.0 / n**2), -2, 1e-9), "Errors may be negative. Take their size before the logarithm.")
expect(close(order(n, 0.1 / np.sqrt(n)), -0.5, 1e-9), "Errors that fall like one over the square root have the power -0.5.")
`,
        prints: ["tree, call      error 0.03989 to 0.00250, power -1.00", "tree, digital", "equation, call", "simulation"],
      },
      comment: [
        "The equation wins with a power of 2: twice as many steps each way, a quarter of the error. The tree has a power of 1 for the call, and simulation a power of one half. For one more digit the simulation needs a hundred times as many paths.",
        "The surprise is the second line. The same tree is much slower for the digital option. Its payoff jumps at the strike, a point of the last row sits exactly there, and a whole lump of probability falls on one side. A rate of convergence belongs to an engine and a contract together, never to the engine alone.",
        "This is also a strong test. A small mistake in the code often leaves the price almost right and ruins the power.",
      ],
    },
    {
      title: "One contract, two right answers",
      task: [
        "A knock-out call pays like a call, unless the share touches 90 before expiry. Then it pays nothing. Write `knock_out(payoff, low, …)`. It is your solver for the equation with two changes: the grid begins at the barrier, and the value there is always zero.",
        "The known price is 8.6655. Then the cell prices the same contract by simulation, for a share that is looked at once a day, once a week and once a month.",
      ],
      cell: {
        id: "projects/library/barrier",
        title: "Your knock-out engine",
        code: String.raw`def knock_out(payoff, low, S=100.0, r=0.05, q=0.0, sigma=0.2, T=1.0,
              space=400, times=400):
    x = np.linspace(np.log(low / S), 6 * sigma * np.sqrt(T), space + 1)
    raise NotImplementedError


${barrierShow}`,
        solution: `def knock_out(payoff, low, S=100.0, r=0.05, q=0.0, sigma=0.2, T=1.0,
              space=400, times=400):
    x = np.linspace(np.log(low / S), 6 * sigma * np.sqrt(T), space + 1)${pdeBody}
        edge[0] = 0.0                         # knocked out${pdeEnd}
    return float(np.interp(0.0, x, value))    # the share is at log(1) = 0


${barrierShow}`,
        check: String.raw`x = knock_out(call(100), 90)
expect(not close(x, 10.4506, 0.05), "That is the price of a call without a barrier. The value at the lower edge has to be zero at every step.")
expect(close(x, 8.6655, 0.004), f"The knock-out call is worth 8.6655. Yours is {x:.4f}. S no longer lies in the middle of the grid, so read the value off at log(S / S) = 0.")
expect(close(knock_out(call(100), 20), 10.4506, 0.01), "With a barrier at 20 it is almost never touched, so the price must be that of a plain call.")
expect(knock_out(call(100), 99.5) < 1.5, "With a barrier just below the share the contract is nearly worthless.")
expect(knock_out(call(100), 80) > knock_out(call(100), 90) > knock_out(call(100), 95), "The nearer the barrier, the less the contract is worth.")
`,
        prints: ["Watched all the time:  8.665", "Watched every day", "Watched every month"],
      },
      comment: [
        "Both engines are right, and they disagree. The equation watches the share at every moment. The simulation looks once a day, and a share can dip below 90 and come back between two looks. So the contract that is watched daily is worth more, by about 0.25, and the one that is watched monthly by about 0.9.",
        "The last column moves the barrier away by 0.58 typical moves between two looks, as in lesson 6.6, and then uses the equation. It lies inside the range of the simulation every time. With two million paths a gap appears for the monthly looks, about 0.007. The rule is made for frequent looks.",
        "When two engines differ, there are three explanations: one has a mistake, neither has enough steps, or they price two different contracts. The third is the one that people forget. Read the contract before you search the code.",
      ],
    },
  ],
  report: [
    "Which four engines did you build, and what can each one do that the others cannot?",
    "How do you know that your library is right? Which test would you show first to somebody who doubts it?",
    "Which of the colleague's mistakes did no law find, and why not? How would you find it?",
    "How fast does the error of each engine shrink, and does your measurement agree with the theory?",
    "Why did two correct engines give different prices for the knock-out call?",
    "Which engine would you use for an American put, for an option on an average and for a barrier option, and how many steps or paths would you take?",
    "Where could all four engines be wrong together?",
  ],
  marking: [
    { name: "The ruler", points: 10, full: "It passes, and you tested it with contracts whose price needs no model.", half: "It passes the hidden check, and you compared it with the call only." },
    { name: "Tree and equation", points: 25, full: "Both pass for European and American contracts with a dividend yield, and you can say what each line of the solver does.", half: "Both pass, but the bands of the solver are a mystery to you." },
    { name: "Simulation", points: 15, full: "Every price comes with its error, and you can explain why the helper works.", half: "It passes, but you report a price without its error somewhere." },
    { name: "The audit", points: 20, full: "It finds what can be found, and you predicted the broken laws before you ran it.", half: "It passes the hidden check, and you read the colleague's engines only afterwards." },
    { name: "Speed", points: 10, full: "You compare the measured powers with theory and explain the slow one.", half: "You report the powers without a reason." },
    { name: "The barrier", points: 10, full: "You explain the gap between the two engines by the contract, with numbers.", half: "You notice the gap and call it an error." },
    { name: "The write-up", points: 10, full: "A page that would let somebody else decide whether to trust the library.", half: "A list of functions and prices." },
  ],
};
