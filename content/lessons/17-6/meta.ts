import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "paid-three-months-later", title: "Paid three months later", line: "A caterer spends today and is paid later. The gap never closes, and somebody has to lend it." },
    { slug: "one-price-two-answers", title: "One price, two answers", line: "A bank buys a sure promise with borrowed money. Its owners and all its claimants together do not agree on the price." },
    { slug: "money-for-a-swap", title: "Money for a swap", line: "A client without margin, a hedge with margin, and the interest on the money in between." },
  ],
  terms: [
    { id: "xva", term: "Valuation adjustments (XVA)", meaning: "Amounts that are added to the plain value of a contract, for default, funding, margin and capital." },
    { id: "fva", term: "Funding valuation adjustment", meaning: "The value today of the extra interest that a bank pays or saves, against the overnight rate, because a contract is not margined. Called FVA." },
    { id: "funding-spread", term: "Funding spread", meaning: "What a bank pays above the overnight rate when it borrows without security." },
    { id: "dva", term: "Debit valuation adjustment", meaning: "The CVA seen from the other side: the value to you of what you will not pay if you fail. Called DVA." },
    { id: "mva", term: "Margin valuation adjustment", meaning: "The value today of the extra interest on the initial margin that must be deposited over the life of a contract. Called MVA." },
    { id: "kva", term: "Capital valuation adjustment", meaning: "The value today of the return that shareholders ask for the capital that rules require for a contract. Called KVA." },
    { id: "debt-overhang", term: "Debt overhang", meaning: "New business of a firm in debt also makes the old debt safer. That part of its gain goes to the creditors, not to the owners who pay for it." },
  ],
  formulas: [
    { name: "Funding valuation adjustment", tex: "\\mathrm{FVA} \\approx s\\int_0^T \\mathbb E^{\\mathbb Q}\\bigl[D(t)\\,V(t)\\bigr]\\,dt", says: "Extra interest at the spread s on the value V of a contract without margin, hedged with margin. Borrowing and lending at the same spread, and nobody fails." },
    { name: "Exact form", tex: "V_0 - V_0^F = \\int_0^T \\mathbb E^{\\mathbb Q}\\bigl[D(t)\\,s\\,V^F(t)\\bigr]\\,dt", says: "Vᶠ discounts at the overnight rate plus s. Never subtract the FVA and discount at your own rate as well." },
    { name: "Fair borrowing rate", tex: "1 + r + s = \\frac{1+r}{1 - q(1-R)}", says: "For one year, a chance q to fail and a recovery R. This s holds only the danger of failing." },
    { name: "Price at which shareholders break even", tex: "K_S = \\frac{X}{1+r+s}, \\qquad K_{\\text{all}} = \\frac{X}{1+r}", says: "For a sure payment X in one year, bought with borrowed money. The difference goes to the old creditors." },
  ],
};
