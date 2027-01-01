import { choice, own, part, value, type Question } from "./types";

const r = String.raw;

export const questions: Question[] = [
  { title: "True or false", points: 40, lessons: ["16.3", "9.2", "9.5", "11.5", "18.3"],
    given: r`In the original a bare "true" or "false" earns nothing. Write down your reason before you open the solution.`,
    parts: [
      part("a", r`A bond with coupons has a shorter duration than a zero-coupon bond that ends on the same day.`, choice(0, "True", "False"), r`True. The duration is the average time of the payments, weighted by their present values. Coupons come earlier and pull this average below the end date. The zero-coupon bond has its whole weight on that date.`),
      part("b", r`The price of a share is the present value of the future *earnings* for each share.`, choice(1, "True", "False"), r`False. It is the present value of the future *dividends*. Earnings that the company keeps and invests are not paid out. To count both them and the later dividends they create would count twice.`),
      part("c", r`A growth stock must keep back more than all of its earnings (a plowback ratio above 1).`, choice(1, "True", "False"), r`False. A growth stock has investments that earn more than the cost of capital. A plowback ratio between 0 and 1 is enough for that.`),
      part("d", r`An airline that wants protection from the oil price should *sell* oil futures.`, choice(1, "True", "False"), r`False. It loses when oil gets more expensive. So it *buys* futures, which gain in that case.`),
      part("e", r`An American call is always worth the same as the European call.`, choice(1, "True", "False"), r`False. It holds for a share without dividends. Before a large dividend early exercise can pay, and then the American call is worth more.`),
      part("f", r`All else equal, a European call gets more expensive when the interest rate rises.`, choice(0, "True", "False"), r`True. The strike is paid later, and its present value falls when the rate rises. So the call is worth more.`),
      part("g", r`Investors are not paid for risk that belongs to one company alone.`, choice(0, "True", "False"), r`True. Such risk disappears in a well spread portfolio. Nobody has to bear it, so the market pays nothing for it.`),
      part("h", r`By the CAPM every risky asset has a positive risk premium.`, choice(1, "True", "False"), r`False. An asset with a negative beta insures the market portfolio. Its premium is negative.`),
    ] },
  { title: "A membership for life", points: 15, lessons: ["9.2"],
    parts: [part("", r`A club costs 750 a year, and the fee grows by 5% each year. A membership for life costs 7500 now. The discount rate is 12%, and the first yearly fee would be due in one year. For at least how many whole years must you live, so that the membership for life is worth it?`, value("19", { tol: 0 }), r`The fees of $n$ years are worth

$$\frac{750}{0.12 - 0.05}\left(1 - \left(\frac{1.05}{1.12}\right)^n\right).$$

This is 7361 for $n = 18$ and 7571 for $n = 19$. So 19 years.`, r`Use the formula for an annuity that grows.`)] },
  { title: "Spot and forward rates", points: 25, lessons: ["16.1", "16.2"],
    given: r`Three bonds with a face value of 100 and yearly coupons:

Bond 1: 1 year, no coupon, price 97.474.

Bond 2: 2 years, 5% coupon, price 99.593.

Bond 3: 3 years, 6% coupon, price 100.148.`,
    parts: [
      part("a1", r`The 1-year spot rate, in percent`, value("2.5915", { abs: 0.02, unit: "%" }), r`$\frac{100}{97.474} - 1 = 2.59\%$.`),
      part("a2", r`The 2-year spot rate, in percent`, value("5.2872", { abs: 0.02, unit: "%" }), r`$D_2 = \frac{99.593 - 5 \times 0.97474}{105} = 0.90209$, and $D_2^{-1/2} - 1 = 5.29\%$.`, r`Take the value of the first coupon off the price.`),
      part("a3", r`The 3-year spot rate, in percent`, value("6.0447", { abs: 0.02, unit: "%" }), r`$D_3 = \frac{100.148 - 6(0.97474 + 0.90209)}{106} = 0.83855$, and $D_3^{-1/3} - 1 = 6.04\%$.`),
      part("b1", r`The forward rate from year 1 to year 2, in percent`, value("8.0537", { abs: 0.04, unit: "%" }), r`$\frac{D_1}{D_2} - 1 = \frac{0.97474}{0.90209} - 1 = 8.05\%$.`),
      part("b2", r`The forward rate per year from year 1 to year 3, in percent`, value("7.8147", { abs: 0.04, unit: "%" }), r`$\left(\frac{D_1}{D_3}\right)^{1/2} - 1 = 7.81\%$.`),
      part("c", r`The price of a three-year bond with an 8% yearly coupon`, value("105.579", { abs: 0.03 }), r`$8(D_1 + D_2) + 108D_3 = 8 \times 1.87683 + 108 \times 0.83855 = 105.58$.`),
    ] },
  { title: "Three shares and the CAPM", points: 10, lessons: ["18.3", "3.6"],
    given: r`The safe rate is 2%, and the market is expected to earn 9.5%. In one year each share pays its dividend and then stands at the price you expect:

Q: beta 0.45, dividend 0.50, price 45.

R: beta 1.45, no dividend, price 75.

S: beta −0.20, dividend 1.00, price 20.`,
    parts: [
      part("a1", r`Expected return of Q, in percent`, value("5.375", { abs: 0.01, unit: "%" }), r`$2 + 0.45 \times 7.5 = 5.375$.`),
      part("a2", r`Expected return of R, in percent`, value("12.875", { abs: 0.01, unit: "%" }), r`$2 + 1.45 \times 7.5 = 12.875$.`),
      part("a3", r`Expected return of S, in percent`, value("0.5", { abs: 0.01, unit: "%" }), r`$2 - 0.20 \times 7.5 = 0.5$. It pays less than the safe rate, because it gains when the market falls.`),
      part("b1", r`The price of Q today`, value("45.5/1.05375", { abs: 0.03 }), r`$\frac{45 + 0.50}{1.05375} = 43.18$.`, r`Discount price and dividend at the rate from part (a).`),
      part("b2", r`The price of R today`, value("75/1.12875", { abs: 0.03 }), r`$\frac{75}{1.12875} = 66.45$.`),
      part("b3", r`The price of S today`, value("21/1.005", { abs: 0.03 }), r`$\frac{20 + 1}{1.005} = 20.90$.`),
    ] },
  { title: "Growth that ends", points: 15, lessons: ["9.2"],
    given: r`A company earns 16% a year on its book value and pays out a quarter of this. The book value is 35 for each share. This goes on for the next four years. From year 5 on it earns only 10% and pays out 60%. It issues no shares. The cost of capital is 9.5%.`,
    parts: [
      part("a", r`What is a share worth?`, value("47.082", { abs: 0.05 }), r`The book value grows by $16\% \times 0.75 = 12\%$ a year: 35, 39.20, 43.90, 49.17, 55.07. The dividends of years 1 to 4 are a quarter of 16% of it: 1.40, 1.568, 1.756, 1.967.

In year 5 the earnings are $10\% \times 55.07 = 5.507$ and the dividend 3.304. From then on everything grows by $10\% \times 0.4 = 4\%$. In year 4 this stream is worth $\frac{3.304}{0.095 - 0.04} = 60.08$.

Discounted at 9.5%: $1.279 + 1.308 + 1.338 + 1.368 + 41.79 = 47.08$.`, r`Follow the book value year by year. After year 4 use the formula for a growing stream.`),
      part("b", r`How much of this comes from growth? Compare with a company that earns the lasting 10% on today's book value of 35 for ever and pays out all of it.`, value("10.24", { abs: 0.06 }), r`Without growth: $\frac{0.10 \times 35}{0.095} = 36.84$. So growth is worth $47.08 - 36.84 = 10.24$.

This is how MIT counts it. Another usual way takes today's earnings of 5.60 for ever, $\frac{5.60}{0.095} = 58.95$. Then the value of growth is *negative*, $-11.87$, because the high 16% does not last. Say which one you mean.`),
    ] },
  { title: "Gold and an index", points: 20, lessons: ["9.4", "22.2"],
    given: r`On 7 September 2007 gold costs 693 an ounce. Futures stand at 706.42 for December (3 months) and 726.70 for June (9 months). The S&P 500 is at 1453.55, and its December future at 1472.40.`,
    parts: [
      part("a1", r`Which effective yearly rate does the December gold future imply, in percent? Gold has no convenience yield here.`, value("100*((706.42/693)^4-1)", { abs: 0.03, unit: "%" }), r`$\left(\frac{706.42}{693}\right)^4 - 1 = 7.97\%$.`),
      part("a2", r`And the June future, in percent?`, value("100*((726.7/693)^(4/3)-1)", { abs: 0.03, unit: "%" }), r`$\left(\frac{726.70}{693}\right)^{12/9} - 1 = 6.54\%$.`),
      part("b", r`You own a small gold mine. How do you fix what your future production will bring?`, own("You *sell* futures for the months in which you produce.", "December production is then sold at 706.42 and June production at 726.70, whatever gold costs by then.", "If gold falls, the futures gain what the gold loses, and the other way round."), r`Sell futures now for the amounts you will produce, in the months you will have them. This fixes 706.42 for December and 726.70 for June. You give up the gain from a rise, and you carry the risk that you produce less than you sold.`),
      part("c", r`By how much is the yearly growth of the December index future below the rate from (a1), in percentage points? (This is the yield that owners of the index enjoy.)`, value("100*((706.42/693)^4-(1472.4/1453.55)^4)", { abs: 0.15 }), r`The future implies $\left(\frac{1472.40}{1453.55}\right)^4 - 1 = 5.29\%$. The gap is $7.97 - 5.29 = 2.68$ points. For an index this is the dividend yield.`),
    ] },
  { title: "Gold in a factory", points: 25, lessons: ["9.2"],
    given: r`A new product needs 50 million now. It brings 20 million a year for 5 years and then nothing. Each year it uses 20,000 ounces of gold. The gold for year 1 costs today's price of 250 an ounce, and each later year costs 5% more. The tax rate is 35%, and the 50 million are written off evenly over the 5 years. The cost of capital is 10%. Developing the technology has already cost 5 million.`,
    parts: [
      part("a1", r`The cash flow after tax in year 1, in million`, value("13.25", { abs: 0.01 }), r`Gold costs 5 million and the write-off is 10. The profit is $20 - 5 - 10 = 5$, and after tax 3.25. Add the 10 back, which was never paid out: 13.25.`, r`The write-off lowers the tax, but it is not a payment.`),
      part("a2", r`The cash flow after tax in year 5, in million`, value("(20-5*1.05^4-10)*0.65+10", { abs: 0.01 }), r`Gold costs $5 \times 1.05^4 = 6.078$. So $0.65(20 - 6.078 - 10) + 10 = 12.55$.`),
      part("b1", r`The net present value, in million`, value("-50+13.25/1.1+(0.65*(10-5.25)+10)/1.1^2+(0.65*(10-5.5125)+10)/1.1^3+(0.65*(10-5.788125)+10)/1.1^4+(0.65*(10-6.07753125)+10)/1.1^5", { abs: 0.05 }), r`The cash flows are 13.25, 13.09, 12.92, 12.74 and 12.55. Discounted at 10% they are 12.05, 10.82, 9.70, 8.70 and 7.79, together 49.06. So the net present value is $-0.94$.`),
      part("b2", r`Do you start?`, choice(1, "Yes", "No", "Only because 5 million are already spent"), r`No, the net present value is below zero. The 5 million for the development are gone in either case and must not enter.`),
    ] },
  { title: "Alpha, and what to hold", points: 30, lessons: ["3.6", "18.2", "18.3"],
    given: r`Over the last 60 months the average premiums were 1.0% a month for the market, 0.6% for share T and 1.1% for share U. The betas are 0.727 for T and 0.75 for U. For the future you believe in the CAPM, expect a market premium of 0.6% a month, and the safe rate is 0.3% a month.`,
    parts: [
      part("a1", r`The past alpha of T, in percent a month`, value("-0.127", { abs: 0.002, unit: "%" }), r`$0.6 - 0.727 \times 1.0 = -0.127$.`),
      part("a2", r`The past alpha of U, in percent a month`, value("0.35", { abs: 0.002, unit: "%" }), r`$1.1 - 0.75 \times 1.0 = 0.35$.`),
      part("b1", r`The expected future *return* of T, in percent a month`, value("0.3+0.727*0.6", { abs: 0.004, unit: "%" }), r`$0.3 + 0.727 \times 0.6 = 0.736$. The posted answer, 1.027, uses the past premium of 1.0%. The question asks for the future one.`, r`Use the future premium.`),
      part("b2", r`The expected future return of U, in percent a month`, value("0.75", { abs: 0.004, unit: "%" }), r`$0.3 + 0.75 \times 0.6 = 0.75$.`),
      part("c", r`What do you hold in the risky part of your portfolio?`, choice(0, "Only the market portfolio", "Only U, because its past alpha is positive", "T and U in equal parts", "U long and T short"), r`If the CAPM holds, future alphas are zero. Then the market portfolio has the best ratio of return to risk. T and U are already in it, with the right weights, and a past alpha is no reason for more.`),
    ] },
  { title: "A portfolio of three", points: 35, lessons: ["18.2", "0.6"],
    given: r`Expected returns: A 11%, B 14.5%, C 9%. Standard deviations: A 30%, B 45%, C 30%. Correlations: A and B 0.3, A and C 0.15, B and C 0.45. The safe rate is 4%.`,
    parts: [
      part("a1", r`The expected return of an equal mix, in percent`, value("11.5", { abs: 0.01, unit: "%" }), r`$\frac{11 + 14.5 + 9}{3} = 11.5$.`),
      part("a2", r`The standard deviation of an equal mix, in percent`, value("26.077", { abs: 0.05, unit: "%" }), r`The covariances in squared percent are AB $0.3 \times 30 \times 45 = 405$, AC 135 and BC 607.5. The variance is $\frac{900 + 2025 + 900 + 2(405 + 135 + 607.5)}{9} = 680$, and its root 26.08.`),
      part("b", r`The Sharpe ratio of 30% A, 30% B and 40% C`, value("0.28256", { abs: 0.002 }), r`The return is $3.3 + 4.35 + 3.6 = 11.25\%$. The variance is $0.09 \times 900 + 0.09 \times 2025 + 0.16 \times 900 + 2(0.09 \times 405 + 0.12 \times 135 + 0.12 \times 607.5) = 658.35$, and its root 25.66%. So $\frac{11.25 - 4}{25.66} = 0.283$.`),
      part("c", r`You hold only B and C. Which weight of B makes the risk smallest, in percent?`, value("17.105", { abs: 0.1, unit: "%" }), r`$w_B = \frac{\sigma_C^2 - \sigma_{BC}}{\sigma_B^2 + \sigma_C^2 - 2\sigma_{BC}} = \frac{900 - 607.5}{2025 + 900 - 1215} = 17.1\%$.`),
    ] },
  { title: "Options on a two-year tree", points: 35, lessons: ["10.3", "10.5", "9.6"],
    given: r`A share costs 100. Each year it goes up by 15% or down by 10%, with equal chance. It pays no dividend. The safe rate is 5% a year.`,
    parts: [
      part("a", r`What is a European put with the strike 100 and two years worth?`, value("2.7574", { abs: 0.01 }), r`The risk-neutral chance of a rise is $q = \frac{1.05 - 0.90}{1.15 - 0.90} = 0.6$. The real chance of one half plays no part.

The ends are 132.25, 103.50 and 81. The put pays only at 81, namely 19, and this has the chance $0.4^2 = 0.16$. So $\frac{0.16 \times 19}{1.05^2} = 2.76$.`, r`First find the risk-neutral probability.`),
      part("b", r`What is the American put worth?`, value("3.8095", { abs: 0.015 }), r`After one fall the share is at 90. Exercise gives 10, and waiting is worth $\frac{0.4 \times 19}{1.05} = 7.24$. So you exercise. Today that is worth $\frac{0.4 \times 10}{1.05} = 3.81$. It is more than the European put, because you get the strike a year earlier and earn interest on it.`, r`At the price 90, compare exercise with waiting.`),
      part("c", r`You bought the European put at the price from (a). Below which share price at the end do you make a profit, without interest?`, value("97.2426", { abs: 0.05 }), r`$100 - S > 2.76$ means $S < 97.24$. With interest on the price paid it is $100 - 2.76 \times 1.05^2 = 96.96$.`),
      part("d", r`You expect the share to move very little. Design a trade with options that gains from this.`, own("A position that pays most when the share ends near 100.", "For example a butterfly: buy a call with a strike below 100 and one above it, and sell two with the strike 100.", "You say what you can lose: for the butterfly only the price you paid."), r`A butterfly around 100: one long call with the strike 90, two sold with 100, one long with 110. It pays 10 at 100 and nothing outside 90 to 110. The loss is limited to its price.

A sold straddle also gains when nothing moves. But its loss has no limit.`),
    ] },
];
