import type { Cell } from "@/lib/python/types";

const join: Cell = {
  id: "21.3/join",
  title: "Orders and fills",
  prints: ["true sum of the fees", "after the join", "grouped first"],
  code: String.raw`import sqlite3
import pandas as pd

db = sqlite3.connect(":memory:")          # a database that lives in memory
db.executescript("""
    CREATE TABLE orders (id INTEGER, sym TEXT, qty INTEGER, fee REAL);
    INSERT INTO orders VALUES (1, 'AAA', 100, 20), (2, 'AAA',  50, 15),
                              (3, 'BBB', 300, 40), (4, 'BBB',  80, 25);
    CREATE TABLE fills (order_id INTEGER, price REAL, qty INTEGER);
    INSERT INTO fills VALUES (1, 50.10, 100), (2, 50.40,  30),
                             (2, 50.50,  20), (3, 20.00, 100),
                             (3, 20.10, 100), (3, 20.30, 100);
""")

def ask(question, db=db):
    return pd.read_sql_query(question, db)

print("true sum of the fees:", ask("SELECT SUM(fee) AS s FROM orders").s[0])
print("after the join:      ", ask("""
    SELECT SUM(o.fee) AS s
    FROM orders AS o JOIN fills AS f ON f.order_id = o.id""").s[0])
print("grouped first:       ", ask("""
    SELECT SUM(o.fee) AS s
    FROM orders AS o
    LEFT JOIN (SELECT order_id, SUM(qty) AS filled
               FROM fills GROUP BY order_id) AS f ON f.order_id = o.id""").s[0])

ask("""
    SELECT o.sym,
           COUNT(*)                                        AS fills,
           ROUND(AVG(f.price), 4)                          AS plain_average,
           ROUND(SUM(f.price * f.qty) / SUM(f.qty), 4)     AS weighted_average
    FROM orders AS o JOIN fills AS f ON f.order_id = o.id
    GROUP BY o.sym
    ORDER BY o.sym""")`,
};

const windows: Cell = {
  id: "21.3/windows",
  title: "A running position, and two traps",
  prints: ["position_wrong", "last_wrong", "-0.4"],
  code: String.raw`db.executescript("""
    DROP TABLE IF EXISTS tape;
    CREATE TABLE tape (id INTEGER, sym TEXT, at TEXT, price REAL, qty INTEGER);
    INSERT INTO tape VALUES
        (1, 'AAA', '10:00:01', 50.0,  100), (2, 'BBB', '10:00:02', 20.0, 40),
        (3, 'AAA', '10:00:05', 50.2,  200), (4, 'AAA', '10:00:05', 50.3, 50),
        (5, 'BBB', '10:00:09', 20.4, -40), (6, 'AAA', '10:00:12', 49.9, -150);
""")
ask("""
    SELECT id, sym, at, qty,
           SUM(qty) OVER (PARTITION BY sym ORDER BY at)       AS position_wrong,
           SUM(qty) OVER (PARTITION BY sym ORDER BY at, id)   AS position,
           LAST_VALUE(price) OVER (PARTITION BY sym ORDER BY at, id)
                                                              AS last_wrong,
           LAST_VALUE(price) OVER (PARTITION BY sym ORDER BY at, id
               ROWS BETWEEN UNBOUNDED PRECEDING
                        AND UNBOUNDED FOLLOWING)              AS last_price,
           price - LAG(price) OVER (PARTITION BY sym ORDER BY at, id)
                                                              AS change
    FROM tape
    ORDER BY id""").round(2)`,
};

const asof: Cell = {
  id: "21.3/asof",
  title: "What did our trades cost?",
  prints: ["quotes", "last quote before", "first quote after"],
  code: String.raw`import sqlite3
import numpy as np
import pandas as pd

def market(rng, n_trades=1500, pays=5.0, moves=3.0):
    """Made-up quotes and purchases of one share. Times in seconds, prices in
    cents. A buyer pays 5 cents above the middle, then the middle rises by 3."""
    quote_at = np.sort(rng.uniform(0, 22_500, 9000)).round(3)
    trade_at = np.sort(rng.uniform(60, 22_440, n_trades)).round(3)
    seen = np.searchsorted(trade_at, quote_at, side="left")   # trades so far
    mid = 50_000 + np.cumsum(rng.normal(0, 1.0, 9000)) + moves * seen
    mid -= moves * n_trades * quote_at / 22_500               # no trend
    last = np.searchsorted(quote_at, trade_at, side="right") - 1
    price = mid[last] + pays + rng.normal(0, 2, n_trades)
    trades = pd.DataFrame({"id": np.arange(n_trades), "at": trade_at,
                           "price": price})
    return trades, pd.DataFrame({"at": quote_at, "mid": mid})

trades, quotes = market(np.random.default_rng(seed=3))
book = sqlite3.connect(":memory:")
trades.to_sql("trades", book, index=False)
quotes.to_sql("quotes", book, index=False)
book.execute("CREATE INDEX quotes_at ON quotes (at)")     # finds times quickly

BEFORE = """
    SELECT t.id, t.price - (SELECT q.mid
                            FROM quotes AS q
                            WHERE q.at <= t.at
                            ORDER BY q.at DESC
                            LIMIT 1) AS cost
    FROM trades AS t"""
AFTER = BEFORE.replace("q.at <= t.at", "q.at > t.at").replace("DESC", "ASC")

print(f"{len(quotes):,} quotes and {len(trades):,} trades")
for name, question in (("last quote before", BEFORE),
                       ("first quote after", AFTER)):
    cost = pd.read_sql_query(question, book).cost
    print(f"{name}:  average cost {cost.mean():.2f} cents, "
          f"range ± {1.96 * cost.std() / np.sqrt(len(cost)):.2f}")`,
};

const check: Cell = {
  id: "21.3/check",
  title: "Three ways to the same quote",
  prints: ["the same quote", "one row for each trade"],
  code: String.raw`by_sql = pd.read_sql_query(BEFORE, book).cost.to_numpy()

merged = pd.merge_asof(trades, quotes, on="at")              # pandas
by_pandas = (merged.price - merged.mid).to_numpy()

at, mid = quotes["at"].to_numpy(), quotes.mid.to_numpy()     # one by one
by_hand = [price - mid[at <= when][-1]
           for when, price in zip(trades["at"], trades.price)]

print("the same quote for every trade:",
      np.allclose(by_sql, by_pandas) and np.allclose(by_sql, by_hand))
print("one row for each trade:", len(by_sql) == len(trades))

# A trade before the first quote has no answer, and it must stay in the table
book.execute("INSERT INTO trades VALUES (-1, 0.0, 50000)")
early = pd.read_sql_query(BEFORE, book)
book.execute("DELETE FROM trades WHERE id = -1")
print("a trade before the first quote gets:", early[early.id == -1].cost.iloc[0])`,
};

const sensitivity: Cell = {
  id: "21.3/sensitivity",
  title: "If the two clocks do not agree",
  prints: ["clocks agree"],
  code: String.raw`import matplotlib.pyplot as plt

def cost_with_clock_error(late):
    """Average cost if the quotes carry a stamp that is 'late' seconds late."""
    question = BEFORE.replace("q.at <= t.at", "q.at <= t.at - (:late)")
    return pd.read_sql_query(question, book, params={"late": late}).cost.mean()

errors = np.array([-10, -5, -3, -2, -1, -0.5, -0.2, 0, 0.2, 0.5, 1, 2, 3, 5, 10])
costs = np.array([cost_with_clock_error(e) for e in errors])
print(" clock error, s    average cost, cents")
for e, c in zip(errors, costs):
    print(f"{e:12.1f}{c:18.2f}{'   the clocks agree' if e == 0 else ''}")

fig, ax = plt.subplots()
ax.plot(errors, costs, "o-", color="C1")
ax.axhline(5, color="C2", linestyle="--", label="true cost")
ax.axvline(0, color="C0", linewidth=1)
ax.set(xlabel="Quotes stamped too early (left) or too late (right), seconds",
       ylabel="Average cost, cents", ylim=(0, 6))
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "21.3/fit",
  title: "Does a larger trade cost more?",
  prints: ["SYNTHETIC", "cost =", "left over"],
  code: String.raw`# SYNTHETIC purchases. Made with: cost = 1 + 0.2 * root of the size, plus noise
rng = np.random.default_rng(seed=9)
size = np.round(np.exp(rng.normal(5, 1, 3000))).clip(1)
cost = 1 + 0.2 * np.sqrt(size) + rng.normal(0, 2, 3000)
book.execute("DROP TABLE IF EXISTS costs")
pd.DataFrame({"size": size, "cost": cost}).to_sql("costs", book, index=False)

# A straight line, from sums that the database makes in one pass
n, sx, sy, sxx, sxy = book.execute("""
    SELECT COUNT(*), SUM(size), SUM(cost), SUM(size * size), SUM(size * cost)
    FROM costs""").fetchone()
slope = (sxy - sx * sy / n) / (sxx - sx * sx / n)
start = (sy - slope * sx) / n
left = cost - start - slope * size
se = np.sqrt(left @ left / (n - 2) / (sxx - sx * sx / n))
print(f"SYNTHETIC: {n} purchases")
print(f"cost = {start:.2f} + {slope:.4f} (± {1.96 * se:.4f}) for each share\n")

# What the line leaves over, in ten groups from small to large
book.create_function("line", 1, lambda s: start + slope * s)
pd.read_sql_query("""
    WITH grouped AS (SELECT size, cost,
                            NTILE(10) OVER (ORDER BY size) AS part
                     FROM costs)
    SELECT part, COUNT(*) AS trades, ROUND(AVG(size)) AS average_size,
           ROUND(AVG(cost), 2) AS cost,
           ROUND(AVG(cost - line(size)), 2) AS "left over"
    FROM grouped GROUP BY part ORDER BY part""", book)`,
};

const cleaning: Cell = {
  id: "21.3/cleaning",
  title: "Twice, or twice the same?",
  prints: ["as loaded", "DISTINCT", "one row for each id", "wrong clock", "one clock"],
  code: String.raw`import sqlite3
raw = sqlite3.connect(":memory:")
one = lambda question: raw.execute(question).fetchone()[0]

# Trades 11 and 12 are two real trades with equal numbers.
# Trades 13 and 14 were loaded twice, because a file was read again.
raw.execute("CREATE TABLE trades (id INTEGER, at TEXT, price REAL, qty INTEGER)")
raw.executemany("INSERT INTO trades VALUES (?, '2026-03-02 ' || ?, ?, ?)", [
    (10, "09:20:00", 100, 50), (11, "09:25:00", 101, 40),
    (12, "09:25:00", 101, 40), (13, "09:30:00", 102, 30),
    (14, "09:35:00", 103, 60), (13, "09:30:00", 102, 30),
    (14, "09:35:00", 103, 60)])
raw.execute("CREATE TABLE quotes (at TEXT, mid REAL)")       # stamped in UTC
raw.executemany("INSERT INTO quotes VALUES ('2026-03-02 ' || ?, ?)", [
    ("03:45:00", 99.8), ("03:54:00", 100.7), ("04:04:00", 102.6),
    ("09:15:00", 101.2), ("10:00:00", 101.9)])

print("Shares traded")
print("  as loaded:              ", one("SELECT SUM(qty) FROM trades"))
print("  DISTINCT without the id:", one("""
    SELECT SUM(qty) FROM (SELECT DISTINCT at, price, qty FROM trades)"""))
print("  one row for each id:    ", one("""
    SELECT SUM(qty) FROM (SELECT DISTINCT * FROM trades)"""))

# The trades carry Indian time, which is 5 hours 30 minutes ahead of UTC
question = """
    SELECT ROUND(AVG(t.price - (SELECT mid FROM quotes AS q WHERE q.at <= {}
                                ORDER BY q.at DESC LIMIT 1)), 2)
    FROM (SELECT DISTINCT * FROM trades) AS t"""
to_utc = "datetime(t.at, '-5 hours', '-30 minutes')"
print("\nAverage price above the last quote")
print("  wrong clock:", one(question.format("t.at")))
print("  one clock:  ", one(question.format(to_utc)))`,
};

const history: Cell = {
  id: "21.3/history",
  title: "Prices before a bonus, numbers before a correction",
  prints: ["raw prices", "adjusted", "one day too many", "today's table", "known on 10 May"],
  code: String.raw`import sqlite3
import numpy as np
past = sqlite3.connect(":memory:")
rng = np.random.default_rng(seed=15)
close = 1000 * np.exp(np.cumsum(rng.normal(0, 0.012, 250)))
close[180:] /= 1.25                          # four shares become five
past.execute("CREATE TABLE prices (day INTEGER, close REAL)")
past.executemany("INSERT INTO prices VALUES (?, ?)",
                 [(d, float(c)) for d, c in enumerate(close)])
past.executescript("""
    CREATE TABLE changes (day INTEGER, factor REAL);  -- first day of new shares
    INSERT INTO changes VALUES (180, 1.25);
    CREATE TABLE growth (quarter TEXT, value REAL, known_from TEXT);
    INSERT INTO growth VALUES ('2025Q4', 4.0, '2026-02-12'),
        ('2026Q1', 6.5, '2026-05-08'), ('2026Q1', 2.5, '2026-07-20');
""")

def volatility(when):
    """Yearly volatility. Prices are divided by the factor 'when' it is true."""
    rows = past.execute(f"""
        SELECT close / COALESCE((SELECT factor FROM changes AS c
                                 WHERE {when}), 1)
        FROM prices AS p ORDER BY day""").fetchall()
    return np.diff(np.log(np.array(rows).ravel())).std(ddof=1) * np.sqrt(250)

print("Volatility for the year")
print(f"  raw prices:        {volatility('FALSE'):.1%}")
print(f"  adjusted:          {volatility('p.day < c.day'):.1%}")
print(f"  one day too many:  {volatility('p.day <= c.day'):.1%}")

newest = """SELECT value FROM growth WHERE known_from <= ?
            ORDER BY quarter DESC, known_from DESC LIMIT 1"""
print("\nNewest growth number")
print("  today's table:  ", past.execute(newest, ("9999",)).fetchone()[0])
print("  known on 10 May:", past.execute(newest, ("2026-05-10",)).fetchone()[0])`,
};

const known: Cell = {
  id: "21.3/known",
  title: "Your turn: what was known on that day?",
  code: String.raw`import sqlite3

def known(db, day):
    """For each firm, the value of its newest quarter
    as it was known on 'day'.
    The table growth has the columns
    firm, quarter, value, known_from.
    Return a list of (firm, value), sorted by firm."""
    question = """
        SELECT firm, value FROM growth
    """
    raise NotImplementedError

firms = sqlite3.connect(":memory:")
firms.executescript("""
    CREATE TABLE growth (firm TEXT, quarter TEXT,
                         value REAL, known_from TEXT);
    INSERT INTO growth VALUES
        ('Ash', '2025Q4', 4.0, '2026-02-12'),
        ('Ash', '2026Q1', 6.5, '2026-05-08'),
        ('Ash', '2026Q1', 2.5, '2026-07-20'),
        ('Elm', '2025Q4', 1.0, '2026-02-20'),
        ('Elm', '2025Q4', 1.5, '2026-06-01'),
        ('Elm', '2026Q1', 3.0, '2026-05-30');
""")
days = ("2026-03-01", "2026-05-10", "2026-06-10", "2026-08-01")
for day in days:
    print(day, known(firms, day))`,
  check: String.raw`import sqlite3 as _s
_d = _s.connect(":memory:")
_d.executescript("""
    CREATE TABLE growth (firm TEXT, quarter TEXT,
                         value REAL, known_from TEXT);
    INSERT INTO growth VALUES
        ('Oak', '2026Q1', 7.0, '2026-05-05'), ('Oak', '2025Q4', 9.0, '2026-02-01'),
        ('Oak', '2025Q4', 8.0, '2026-06-15'), ('Fir', '2026Q1', -1.0, '2026-05-05'),
        ('Fir', '2026Q1', -2.0, '2026-05-06'), ('Yew', '2026Q1', 5.0, '2026-09-01');
""")
expect(known(_d, "2026-05-05") is not None, "known gives nothing back. Does it end with a return line?")
def _k(day): return [tuple(r) for r in known(_d, day)]
expect(_k("2026-01-01") == [], "Before the first report nothing was known, so the list is empty.")
expect(_k("2026-05-05") != [], "A number that became known on the day itself counts as known.")
expect(_k("2026-05-05") == [("Fir", -1.0), ("Oak", 7.0)], "On 5 May, Fir has -1 and Oak has 7. Are later versions left out, and is the list sorted by firm?")
expect(_k("2026-05-06") == [("Fir", -2.0), ("Oak", 7.0)], "On 6 May the correction of Fir is known. The newest version counts.")
expect(_k("2026-07-01") == [("Fir", -2.0), ("Oak", 7.0)], "In June an OLD quarter of Oak was corrected. The newest quarter is still 2026Q1, with 7.")
expect(_k("2026-10-01") == [("Fir", -2.0), ("Oak", 7.0), ("Yew", 5.0)], "Yew reports in September and must appear after that.")`,
  solution: String.raw`import sqlite3

def known(db, day):
    question = """
        SELECT firm, value
        FROM (SELECT firm, value,
                     ROW_NUMBER() OVER (
                         PARTITION BY firm
                         ORDER BY quarter DESC, known_from DESC
                     ) AS place
              FROM growth
              WHERE known_from <= ?)
        WHERE place = 1
        ORDER BY firm
    """
    return db.execute(question, (day,)).fetchall()

firms = sqlite3.connect(":memory:")
firms.executescript("""
    CREATE TABLE growth (firm TEXT, quarter TEXT,
                         value REAL, known_from TEXT);
    INSERT INTO growth VALUES
        ('Ash', '2025Q4', 4.0, '2026-02-12'),
        ('Ash', '2026Q1', 6.5, '2026-05-08'),
        ('Ash', '2026Q1', 2.5, '2026-07-20'),
        ('Elm', '2025Q4', 1.0, '2026-02-20'),
        ('Elm', '2025Q4', 1.5, '2026-06-01'),
        ('Elm', '2026Q1', 3.0, '2026-05-30');
""")
days = ("2026-03-01", "2026-05-10", "2026-06-10", "2026-08-01")
for day in days:
    print(day, known(firms, day))`,
};

export const cells = { join, windows, asof, check, sensitivity, fit, cleaning, history, known };
