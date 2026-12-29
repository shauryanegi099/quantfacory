/** The savings account of this lesson. Deposits come at the end of each month. */

/** Balance after n months, from the formula. */
export function formula(deposit: number, rate: number, n: number, start = 0): number {
  const i = rate / 12;
  if (i === 0) return start + n * deposit;
  const growth = (1 + i) ** n;
  return start * growth + (deposit * (growth - 1)) / i;
}

/** The same account month by month. Deposits stop after `stop` months. */
export function run(deposit: number, rate: number, months: number, stop = months) {
  const balance = [0];
  const interest = [0];
  const paid = [0];
  for (let m = 1; m <= months; m++) {
    interest.push((balance[m - 1] * rate) / 12);
    const now = m <= stop ? deposit : 0;
    paid.push(paid[m - 1] + now);
    balance.push(balance[m - 1] + interest[m] + now);
  }
  return { balance, interest, paid };
}

/** Deposits needed to reach a goal. */
export function monthsTo(goal: number, deposit: number, rate: number): number {
  let balance = 0;
  let months = 0;
  while (balance < goal) {
    balance = balance * (1 + rate / 12) + deposit;
    months++;
  }
  return months;
}
