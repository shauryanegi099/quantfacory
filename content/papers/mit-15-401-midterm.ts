import { choice, part, value, type Question } from "./types";

const r = String.raw;

export const questions: Question[] = [
  { title: "Doubling your money", points: 10, lessons: ["0.1", "9.2"],
    parts: [part("", r`The interest rate is 10% a year. After how many *whole* years is 17,500 dollars at least twice as much?`, value("8", { tol: 0 }), r`$1.1^n \ge 2$ needs $n \ge \frac{\ln 2}{\ln 1.1} = 7.27$. So 8 years. The amount itself does not matter.`)] },
  { title: "The true cost of a loan", points: 10, lessons: ["16.1"],
    parts: [part("", r`A car loan has an annual percentage rate of 8.5% and is paid monthly. What is the effective yearly rate, in percent?`, value("100*((1+0.085/12)^12-1)", { abs: 0.01, unit: "%" }), r`One month costs $\frac{8.5\%}{12} = 0.7083\%$. Over twelve months $1.007083^{12} - 1 = 8.84\%$.`, r`The quoted rate is twelve times the monthly rate.`)] },
  { title: "A share just before its dividend", points: 20, lessons: ["9.2", "9.3"],
    parts: [part("", r`A company is about to pay a dividend of 0.50 dollars a share. After that dividends grow by 7% a year for ever. The cost of capital is 11%. What is the share worth right *before* the payment, in dollars?`, value("0.5+0.5*1.07/(0.11-0.07)", { abs: 0.02 }), r`Right after the payment the share is worth the growing stream that starts in one year: $\frac{0.50 \times 1.07}{0.11 - 0.07} = 13.375$.

Right before it you also get the 0.50: $13.875$, or about 13.88 dollars.`, r`Value the share after the payment, then add the payment.`)] },
  { title: "A bond from other bonds", points: 30, lessons: ["9.2", "16.2", "10.1"],
    given: r`A two-year bond with a face value of 1000 dollars pays 250 dollars after one year and 1250 dollars after two. It costs 1219.71 dollars. A one-year bond that pays 50 dollars and nothing before costs 44.64 dollars.`,
    parts: [
      part("a", r`What must a two-year bond that pays only 2500 dollars at the end cost, in dollars, so that there is no arbitrage?`, value("2*(1219.71-5*44.64)", { abs: 0.5 }), r`Two coupon bonds pay 500 after one year and 2500 after two. Ten one-year bonds also pay 500 after one year. Take them away: $2 \times 1219.71 - 10 \times 44.64 = 1993.02$.

Discount factors give the same: $D_1 = 0.8928$ and $D_2 = \frac{1219.71 - 250 \times 0.8928}{1250} = 0.79721$.`, r`Build it from coupon bonds and one-year bonds.`),
      part("b1", r`The two-year bond that pays 2500 dollars is offered at 1900 dollars. Which trade makes money without risk?`, choice(1, "Sell it, buy 2 coupon bonds, sell 10 one-year bonds", "Buy it, sell 2 coupon bonds, buy 10 one-year bonds", "Buy it, sell 1 coupon bond, buy 5 one-year bonds", "There is no such trade"), r`It is too cheap, so buy it and sell its copy: sell 2 coupon bonds and buy 10 one-year bonds. After one year you owe 500 and get 500. After two years you owe 2500 and get 2500.`),
      part("b2", r`How many dollars does this trade bring now?`, value("2*(1219.71-5*44.64)-1900", { abs: 0.5 }), r`$2 \times 1219.71 - 10 \times 44.64 - 1900 = 93.02$.`),
    ] },
  { title: "Saving for old age", points: 20, lessons: ["9.2"],
    parts: [part("", r`Somebody is 35 today. The rate is 4% a year. They want to take out 80,000 dollars on each birthday from 66 to 85, 20 times. They pay in an equal amount on each birthday from 36 to 65, 30 times. How many dollars must each payment be?`, value("80000*(1-1.04^(-20))/(1.04^30-1)", { tol: 0.002 }), r`On the 65th birthday the withdrawals are worth $80{,}000\,\frac{1 - 1.04^{-20}}{0.04} = 1{,}087{,}226$.

Payments of $C$ have grown to $C\,\frac{1.04^{30} - 1}{0.04} = 56.0849\,C$ on that day.

So $C = \frac{1{,}087{,}226}{56.0849} \approx 19{,}385$.`, r`Move everything to the 65th birthday.`)] },
  { title: "A future that is too expensive?", points: 30, lessons: ["9.4"],
    given: r`An index stands at 1040 and pays practically no dividends. The safe rate is 2% a year. The future for delivery in 6 months trades at 1060.`,
    parts: [
      part("a1", r`What is the fair price of the future?`, value("1040*1.02^0.5", { abs: 0.15 }), r`$1040 \times 1.02^{1/2} = 1050.35$. With simple interest for half a year it is 1050.40.`),
      part("a2", r`Is there an arbitrage?`, choice(0, "Yes, the future is too expensive", "Yes, the future is too cheap", "No"), r`The market price 1060 is above the fair 1050.35. So the future is too expensive.`),
      part("b1", r`Which trade uses it without money of your own?`, choice(2, "Buy the future, sell the index short, lend the money", "Sell the future and wait", "Borrow 1040, buy the index, sell the future", "Borrow 1060, buy the future"), r`Borrow 1040, buy the index with it and sell the future. In six months you hand over the index, get 1060 and pay back the loan.`),
      part("b2", r`What do you earn in six months for each unit of the index?`, value("1060-1040*1.02^0.5", { abs: 0.15 }), r`$1060 - 1050.35 = 9.65$, wherever the index ends. You paid nothing for it today.`),
    ] },
];
