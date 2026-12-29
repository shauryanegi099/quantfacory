/**
 * The research guide: how the course turns into the two papers.
 *
 * Facts come from the project's own files (RESEARCH_PROMPT.md, PLAN_1.md, PLAN_2.md,
 * literature/GATE1_SEARCH.md, data/PILOT_DATES.md). The guide may ask questions about
 * the papers. It must never contain a sentence meant for them.
 */
import { neededBefore } from "./curriculum";

export type Paper = 1 | 2;

export const PAPERS: Record<Paper, { title: string; question: string; status: string }> = {
  1: {
    title: "Where Black-Scholes breaks",
    question: "When Bank Nifty lost its weekly options in November 2024 and Nifty did not, did the smile of Bank Nifty's monthly options change relative to Nifty's?",
    status: "Still open, as far as the December 2026 search shows. One 2026 paper studies the same reform. Reading its full text decides whether this survives.",
  },
  2: {
    title: "Do jumps fix it?",
    question: "Do Nifty option prices fade towards expiry the way jumps predict, or the way diffusion predicts?",
    status: "Open, as far as the search shows. The pilot files decide whether it can be done at all.",
  },
};

/** The lessons each paper rests on, and what each is for. */
export const PAPER_LESSONS: Record<Paper, { id: string; why: string; optional?: true }[]> = {
  1: [
    { id: "3.3", why: "Your main result is a test, and three smile measures means three tests" },
    { id: "3.5", why: "Reading off a smile is a regression" },
    { id: "3.6", why: "Neighbouring days repeat each other, so ordinary errors are too small" },
    { id: "3.7", why: "The block bootstrap is your second opinion on the error bars" },
    { id: "9.4", why: "Every price in the paper is measured against a forward" },
    { id: "9.5", why: "Strikes, moneyness and which options you keep" },
    { id: "9.6", why: "Why traders buy the wings, which is what the smile measures" },
    { id: "9.7", why: "How you get the forward out of call and put prices" },
    { id: "11.1", why: "What Black-Scholes assumes, so you can say what fails" },
    { id: "11.2", why: "Where the price comes from: hedging" },
    { id: "11.3", why: "Where the price comes from: averaging" },
    { id: "11.4", why: "The same formula through a differential equation" },
    { id: "11.5", why: "What each half of the formula means" },
    { id: "11.6", why: "Black-76, the version you will write" },
    { id: "14.1", why: "Implied volatility, the number everything else is built on" },
    { id: "14.2", why: "The solver you will write" },
    { id: "14.3", why: "Level, skew and curvature: your three measurements" },
    { id: "14.4", why: "The SVI check, and prices that allow free money" },
    { id: "14.5", why: "What a smile says about crash probabilities" },
  ],
  2: [
    { id: "4.4", why: "Jumps arrive as a Poisson process" },
    { id: "7.4", why: "What a diffusion can do in a short time, and what it cannot" },
    { id: "8.2", why: "The diffusion everything is compared with" },
    { id: "8.4", why: "The random variance inside Heston" },
    { id: "8.8", why: "Adding jumps to a diffusion" },
    { id: "14.7", why: "Heston: a smile with no jumps at all" },
    { id: "14.9", why: "Merton, the series you will write" },
    { id: "15.8", why: "How Heston prices are computed" },
    { id: "15.9", why: "Why fitted parameters swing from day to day" },
    { id: "3.2", why: "Fitting jumps to daily returns", optional: true },
    { id: "3.11", why: "Volatility clustering, the rival explanation for large moves", optional: true },
    { id: "12.1", why: "Only for the hedging test", optional: true },
    { id: "12.5", why: "Only for the hedging test", optional: true },
  ],
};

const routes = ([1, 2] as const).map((p) => {
  const core = PAPER_LESSONS[p].map((l) => l.id);
  return new Set([...core, ...neededBefore(core).map((l) => l.id)]);
});

/** Which papers a lesson is on the route to, directly or as groundwork. */
export const papersFor = (id: string): Paper[] => ([1, 2] as const).filter((p) => routes[p - 1].has(id));

export type Who = "you" | "claude" | "both";

export interface Task {
  id: string;
  who: Who;
  text: string;
  /** file in the research project, not on this site */
  file?: string;
  /** what the step needs beyond its one sentence, with the official page that says so */
  note?: { text: string; href: string; page: string };
}

export interface Stage {
  slug: string;
  title: string;
  gate: string;
  weeks: string;
  papers: Paper[];
  settles: string;
  opening: string[];
  learn: string[];
  practise: { href: string; name: string; why: string }[];
  tasks: Task[];
  traps: string[];
  doneWhen: string[];
  /** a sceptical professor's questions. The quiz at the gate uses different words */
  professor: string[];
  outline?: { section: string; ask: string[] }[];
}

const WORKSHOP = "/research/workshop/";
const LABS = {
  smile: { href: "/research/labs/smile/", name: "Smile lab" },
  decay: { href: "/research/labs/decay/", name: "Decay lab" },
  reform: { href: "/research/labs/reform-test/", name: "Reform test lab" },
};

export const STAGES: Stage[] = [
  {
    slug: "is-it-new",
    title: "Find out whether it is new",
    gate: "Gate 1",
    weeks: "Week 1",
    papers: [1, 2],
    settles: "Has somebody already answered your question?",
    opening: [
      "A paper adds one thing that was not known before. So the first job is to find the people who came closest and see exactly where they stopped. The search is done. The reading is not, and nobody can do it for you, because you will be asked about these papers for as long as yours exists.",
      "Read with a pen. You are not trying to understand every line. You are looking for four things: what they asked, what data they used, what they found, and what they left open.",
    ],
    learn: ["2.13", "3.3", "9.5", "14.3"],
    practise: [
      { ...LABS.smile, why: "See what a smile is before you read about one" },
      { ...LABS.decay, why: "Play with Carr and Wu's test before you read their paper" },
    ],
    tasks: [
      { id: "read-kn2026", who: "you", text: "Read the 2026 paper on the same reform, in full. Does it touch implied volatility at all? This decides Paper 1.", file: "literature/kn2026.md" },
      { id: "read-carrwu2003", who: "you", text: "Read Carr and Wu: the introduction, Table I and the data section.", file: "literature/carrwu2003.md" },
      { id: "read-dennis2009", who: "you", text: "Read about three pages of Dennis and Mayhew, from page 183: how price rounding can fool that test.", file: "literature/dennis2009.md" },
      { id: "read-agarwal2025", who: "you", text: "Read the design section of Agarwal and co-authors, who used the start of Bank Nifty weeklies as an experiment.", file: "literature/agarwal2025.md" },
      { id: "read-dheston2026", who: "you", text: "Read sections 1, 2 and 6 of the Dheston project's results.", file: "literature/dheston2026.md" },
      { id: "pilot-files", who: "you", text: "Download the 20 pilot files by hand and leave their names alone. No program may do this for you: NSE's terms forbid it.", file: "data/raw/" },
      { id: "pilot-rules", who: "you", text: "Decide on the two rules at the end of the pilot list, before you open a file.", file: "data/PILOT_DATES.md" },
      { id: "gate-1", who: "both", text: "Take the Gate 1 quiz: five questions, asked by Claude in the project." },
    ],
    traps: [
      "“I did not find it” is not “it does not exist”. Say what you searched, and when.",
      "An abstract is an advert. The limits of a study are in its data section.",
      "Never copy a reference you have not opened. Invented references are the clearest sign of careless AI use.",
    ],
    doneWhen: ["Five notes exist in your own words", "The 20 files are in the raw data folder", "You can say in two sentences what is new, and somebody else understands it"],
    professor: [
      "Name the closest existing paper. What precisely does yours do that it does not?",
      "Why should anyone care whether the smile moved?",
      "What would you have to find for this project to be worth stopping?",
      "Why is Bank Nifty against Nifty a better comparison than Bank Nifty before against after?",
    ],
  },
  {
    slug: "build-the-tools",
    title: "Build the tools and test the data",
    gate: "Gate 2",
    weeks: "Weeks 2 to 3",
    papers: [1, 2],
    settles: "Are the data good enough to answer the question?",
    opening: [
      "You turn raw files into smiles. Three functions do the thinking, and you write all three: the price, the implied volatility and the forward. The rest is plumbing, which Claude writes in small pieces and explains.",
      "Write each function in the workshop on this site first. It runs in your browser and tells you what is wrong. When it passes, save it into the project and run the project's own tests, which are stricter.",
    ],
    learn: ["9.4", "9.7", "11.5", "11.6", "14.1", "14.2", "1.8"],
    practise: [
      { href: WORKSHOP, name: "Function workshop", why: "Write the first three functions with hidden checks" },
      { ...LABS.smile, why: "Know what a correct smile should look like" },
    ],
    tasks: [
      { id: "fn-black76", who: "you", text: "Write the Black-76 price and pass the project's tests.", file: "src/pricing.py" },
      { id: "fn-implied-vol", who: "you", text: "Write the implied volatility solver and pass the project's tests.", file: "src/implied_vol.py" },
      { id: "fn-forward", who: "you", text: "Write the forward from put-call parity and pass the project's tests.", file: "src/forwards.py" },
      { id: "parser", who: "claude", text: "Write the file parser for both file formats, one explained piece at a time. You read every piece." },
      { id: "audit", who: "both", text: "Check every known trap against the real files and fill in what you found.", file: "DATA_AUDIT.md" },
      { id: "paper-2-possible", who: "both", text: "For Nifty only, count the days with a traded put about 6% below the forward. Count strikes. Do not compute slopes." },
      { id: "noise", who: "both", text: "Measure how much the smile gap moves from day to day, on the pre-reform files only, and work out how many days you need." },
      { id: "gate-2", who: "both", text: "Take the Gate 2 quiz and decide whether to go on." },
    ],
    traps: [
      "A contract that did not trade still shows a price in the file. Keep only prices with volume behind them.",
      "Closing prices are averages over the last half hour, so two strikes are not priced at the same instant. This limits how sharp a smile can be.",
      "Take the expiry date from the file. Expiry weekdays changed several times, and holidays move them.",
      "Lot sizes changed, so “100 contracts” means different things in different months.",
      "Do not compute the smile gap on the six post-reform files yet. That is a look at the answer before the plan is frozen.",
    ],
    doneWhen: ["The project's tests pass for all three functions", "Every row of the audit has a finding, with a count", "You have a number for how many days you need, and you know how rough it is"],
    professor: [
      "Your implied volatility for one strike looks strange. What are three possible reasons, and how do you tell them apart?",
      "Why do you take the forward from option prices and not from the index level?",
      "How many rows did each cleaning rule remove? Which rule worries you?",
      "What can your data never tell you, because there are no bid and ask quotes?",
    ],
  },
  {
    slug: "freeze-plan-1",
    title: "Freeze the plan for Paper 1",
    gate: "Gate 3",
    weeks: "Weeks 3 to 4",
    papers: [1],
    settles: "What will you do, written down before you know the answer?",
    opening: [
      "With enough choices, anyone can find an effect: another filter, another window, another measure. The protection is to choose first and look second. You write the plan, post it with a timestamp, and after that every change is logged and disclosed.",
      "The Reform test lab lets you try your design on made-up data, where you control the truth. Use it to find out how small a change your test could notice. If only a huge change would show up, you want to know that now.",
    ],
    learn: ["3.1", "3.3", "3.5", "3.6", "3.7", "3.9"],
    practise: [
      { ...LABS.reform, why: "Choose an effect, a noise level and a sample, and see how often your test finds it" },
      { href: WORKSHOP, name: "Function workshop", why: "Write the main statistical test" },
    ],
    tasks: [
      { id: "plan-1", who: "you", text: "Answer the eight questions in the plan file, in your own words.", file: "PLAN_1.md" },
      { id: "lags", who: "you", text: "Decide what “lag 1” means when your dates are unevenly spaced, and how many lags to use." },
      { id: "fn-gap-shift", who: "you", text: "Write the main test and pass the project's tests.", file: "src/significance.py" },
      { id: "fake-dates", who: "you", text: "Choose the fake dates now, and say how many of them do not overlap." },
      { id: "timestamp", who: "you", text: "Register the frozen plan on OSF, so that its date can be checked.", note: { text: "Choose “Add a Registration” and answer No when it asks for an existing project. Since 16 November 2026 OSF takes no new projects, but registrations go on. You can keep yours closed to others for up to four years. OSF calls this an embargo.", href: "https://help.osf.io/article/330-welcome-to-registrations", page: "OSF's guide to registrations" } },
      { id: "rest-of-data", who: "you", text: "Collect the rest of the files by hand." },
      { id: "gate-3", who: "both", text: "Take the Gate 3 quiz. After this, no change goes unlogged." },
    ],
    traps: [
      "Bank Nifty's monthly expiry day moved on 1 January 2025, six weeks after the reform. The plan must separate the two. Your source so far is a broker's bulletin, so open the NSE circular yourself.",
      "The reform was announced on 1 October 2024. Prices may have moved before it started.",
      "There are only about ten monthly expiry cycles after the reform. Hundreds of daily rows are not hundreds of independent observations.",
      "Skew measured one standard deviation from the forward sits very close to it near expiry, where big rare jumps hardly show. The Smile lab lets you see this. Decide whether that is the skew you mean.",
      "Two indices are not a crowd. A regression that treats them as many units will claim far too much certainty.",
    ],
    doneWhen: ["All eight questions have answers a stranger could follow", "One main test is named, and the others are called secondary", "The plan has a public timestamp"],
    professor: [
      "What result would make you write “no effect”?",
      "What is the smallest change you could detect? Would a smaller one still matter to anyone?",
      "If traders moved from Bank Nifty to Nifty, which way does that push your estimate?",
      "Why should I believe your standard errors?",
    ],
  },
  {
    slug: "run-paper-1",
    title: "Run Paper 1, then try to break it",
    gate: "Gate 4",
    weeks: "Weeks 5 to 6",
    papers: [1],
    settles: "What did you find, and does it survive an attack?",
    opening: [
      "The main test runs once, exactly as planned. Then you become your own worst critic. You try other windows, other filters and dates on which nothing happened, and you report all of it.",
      "If the real date does not stand out from the fake ones, that is your result. A clear “no effect” from a careful design is worth more than a fragile “yes”.",
    ],
    learn: ["2.13", "3.3", "3.6", "3.7"],
    practise: [{ ...LABS.reform, why: "Set the true effect to zero and count the false alarms, so that you know what luck looks like" }],
    tasks: [
      { id: "main-test", who: "both", text: "Run the frozen test on the real data, once.", file: "RESEARCH_LOG.md" },
      { id: "run-fakes", who: "both", text: "Run the same test at every fake date and see where the real one falls." },
      { id: "robustness", who: "both", text: "Run only the checks named in the plan. Label anything new as exploratory." },
      { id: "one-command", who: "claude", text: "Make one command rebuild every table and figure from the raw files.", file: "Makefile" },
      { id: "gate-4", who: "both", text: "Take the Gate 4 quiz: defend the result against every weakness you can name." },
    ],
    traps: ["A surprising result is more often a bug than a discovery. Check the data on the strangest days first.", "Do not run a second version because you dislike the first. Log it if you do.", "A relative change around a date is not proof that the reform caused it."],
    doneWhen: ["One command rebuilds every number", "The log holds every analysis, including the ones that failed", "You can state the result in one sentence with its uncertainty"],
    professor: ["Which single choice in your design affects the answer most?", "Show me the days that drive the result. What happens without them?", "What else changed in the same weeks?"],
  },
  {
    slug: "write-paper-1",
    title: "Write Paper 1",
    gate: "Gate 5",
    weeks: "Weeks 6 to 7",
    papers: [1],
    settles: "Can a stranger follow it, check it and trust it?",
    opening: [
      "You write every sentence. Claude reads as a tough referee: it says what is unclear, wrong or unsupported, and you fix it. Eight to twelve pages is enough.",
      "Do not start with the introduction. Start with the figures, then say what each shows, then build the paper around them. Use the questions below as a skeleton. If you can answer them aloud, you can write them.",
    ],
    learn: ["11.8", "14.3", "21.4"],
    practise: [],
    tasks: [
      { id: "latex", who: "you", text: "Install LaTeX on your Mac. It is not there yet, and you need it by week 6." },
      { id: "draft-1", who: "you", text: "Write the first draft.", file: "paper1/" },
      { id: "referee-1", who: "claude", text: "Act as a tough referee: list what is unclear, wrong or unsupported, without rewriting anything." },
      { id: "refs-1", who: "both", text: "Check every reference against its source page.", file: "literature/references.bib" },
      { id: "ai-1", who: "you", text: "Write the AI-use statement from your log.", file: "AI_USE.md" },
      { id: "mentor-1", who: "you", text: "Have a mentor read it before it goes anywhere." },
    ],
    traps: ["Every number in the text must come from the build. Never type one by hand.", "Write “changed relative to Nifty around the reform”, not “the reform caused”.", "A preprint is not a publication. List it as a working paper."],
    doneWhen: ["You can explain every line without notes", "A mentor has read it", "The references and the rebuild both pass"],
    professor: ["Give me your paper in one minute.", "What is the weakest sentence in it?", "What would you do with another year of data?"],
    outline: [
      { section: "Introduction", ask: ["What happened in November 2024, in words a non-trader understands?", "What is the one question?", "What is the answer, with its uncertainty?", "Who came closest before, and what did they leave open?"] },
      { section: "The reform and the data", ask: ["Which rules changed, when, and for which index?", "What is one row of your data?", "What did each cleaning rule remove?", "What can closing prices not tell you?"] },
      { section: "Measuring the smile", ask: ["How do you get from a price to an implied volatility?", "What do level, skew and curvature mean in plain words?", "Why a fixed maturity?"] },
      { section: "The test", ask: ["What is the daily gap?", "Why are ordinary standard errors wrong here?", "What do the fake dates show?"] },
      { section: "Results", ask: ["What does each figure show, in one sentence?", "What is the main estimate and its range?", "Which checks weaken it?"] },
      { section: "What could fool us", ask: ["Where might the traders have gone?", "What else happened at the same time?", "What would you need in order to claim a cause?"] },
    ],
  },
  {
    slug: "freeze-plan-2",
    title: "Build the jump models and freeze Plan 2",
    gate: "Gate 3 again",
    weeks: "Weeks 7 to 8",
    papers: [2],
    settles: "Can your test tell jumps from diffusion before you point it at real prices?",
    opening: [
      "Take a put a fixed distance below the forward and watch its price as expiry gets closer. If the market fears a sudden crash, the price fades in step with the time left. If prices can only move smoothly, it collapses much faster, because there is no time left to get there.",
      "In the Decay lab you can see both, and you can see the traps: too close to the forward, the two look alike, and dropping the cheapest options throws away the evidence for diffusion.",
    ],
    learn: ["4.4", "7.4", "8.2", "8.4", "8.8", "14.7", "14.9", "15.8", "15.9"],
    practise: [
      { ...LABS.decay, why: "Find the distance at which the test can tell the models apart" },
      { ...LABS.smile, why: "At a fixed distance below the forward, watch a jump smile fade with time while a diffusion smile hardly changes" },
      { href: WORKSHOP, name: "Function workshop", why: "Write the Merton series" },
    ],
    tasks: [
      { id: "fn-merton", who: "you", text: "Write the Merton series and pass the project's tests.", file: "src/models.py" },
      { id: "heston", who: "claude", text: "Write the Heston price and both calibrations, explaining each piece.", file: "src/models.py" },
      { id: "recover", who: "both", text: "Show that each calibration finds known parameters in synthetic prices. If it cannot, it may not touch real data." },
      { id: "decay-script", who: "both", text: "Run the project's decay simulation with the noise you measured in the pilot.", file: "scripts/decay_simulation.py" },
      { id: "plan-2", who: "you", text: "Answer the seven questions in the plan file and freeze it.", file: "PLAN_2.md" },
      { id: "gate-3b", who: "both", text: "Take the Gate 3 quiz for Paper 2." },
    ],
    traps: [
      "At 3% below the forward, a diffusion with wild volatility can look more like jumps than real jumps do.",
      "Many small jumps look like diffusion. A steep line does not prove that there are no jumps.",
      "A lowest-price filter biases the result towards jumps. Paper 2 needs a filter of its own.",
      "A jump rate fitted to prices is badly pinned down. Report its range, never the number alone.",
    ],
    doneWhen: ["Merton with no jumps equals Black-76", "Both calibrations recover what they should", "The plan names one distance, one main number and one filter"],
    professor: ["Why must the distance below the forward stay the same across expiries?", "A flat line says that jumps are priced. Why does it not say that they happen that often?", "Which markets would fool your test?"],
  },
  {
    slug: "run-paper-2",
    title: "Run Paper 2, then try to break it",
    gate: "Gate 4 again",
    weeks: "Weeks 9 to 10",
    papers: [2],
    settles: "Do real Nifty prices fade like jumps or like diffusion?",
    opening: [
      "Compute the slope for each day, exactly as frozen. One day is too noisy to say much, so the evidence is in how the days line up. Neighbouring days are not independent, so combine them with the same care as in Paper 1.",
      "Then compare the real pattern with the two model curves. A result between them is a result.",
    ],
    learn: ["3.6", "3.7", "14.9", "15.9"],
    practise: [{ ...LABS.decay, why: "Compare the real slopes with markets where you know the truth" }],
    tasks: [
      { id: "slopes", who: "both", text: "Run the frozen test on every usable day, once.", file: "RESEARCH_LOG.md" },
      { id: "untraded", who: "both", text: "Report how many days and strikes had no trade, and what that does to the answer." },
      { id: "compare", who: "both", text: "Set the real slopes beside the Merton and Heston curves." },
      { id: "break-2", who: "both", text: "Change the filter and the distance within the limits named in the plan. Report every version." },
      { id: "gate-4b", who: "both", text: "Take the Gate 4 quiz for Paper 2." },
    ],
    traps: ["Days without a traded far put are not missing at random. They may be the calm days.", "If the slopes sit between the two models, say so. Do not pick a side.", "Fewer usable days than planned is a finding to report, not a reason to relax the filter."],
    doneWhen: ["One command rebuilds every number", "The share of unusable days is in the paper", "The conclusion holds in the range of filters you promised to try"],
    professor: ["How do you know that rounding of prices did not make this result?", "Would your conclusion survive losing your ten most extreme days?", "What does Paper 2 tell a trader that Paper 1 does not?"],
  },
  {
    slug: "write-paper-2",
    title: "Write Paper 2 and finish both",
    gate: "Gate 5 again",
    weeks: "Weeks 11 to 12",
    papers: [1, 2],
    settles: "Are two papers ready to submit?",
    opening: [
      "Write Paper 2 the way you wrote Paper 1: figures first, introduction last. Then rebuild both from nothing on a clean machine. If a number changes, find out why before anyone else does.",
      "Peer review takes months. The goal of week 12 is two finished papers, not two acceptances. If only one can be good, make it Paper 1.",
    ],
    learn: ["14.9", "21.4", "21.8"],
    practise: [],
    tasks: [
      { id: "draft-2", who: "you", text: "Write the first draft of Paper 2.", file: "paper2/" },
      { id: "referee-2", who: "claude", text: "Referee it: what is unclear, wrong or unsupported." },
      { id: "clean-build", who: "both", text: "Rebuild both papers from the raw files on a clean machine." },
      { id: "refs-2", who: "both", text: "Check every reference and every number one last time." },
      { id: "policies", who: "both", text: "Read the current AI policy of each place you will send it, before you send it." },
      { id: "venue", who: "you", text: "Choose where each paper goes, and check the editors, the indexing and the fees." },
    ],
    traps: ["Never pay a journal that promises quick acceptance.", "Do not send mass emails asking strangers for an endorsement.", "Check NSE's data policy before you publish even derived data."],
    doneWhen: ["Both papers rebuild from raw files on a clean machine", "You can defend every line in an interview", "A mentor has read both"],
    professor: ["What did you get wrong along the way, and how did you find out?", "What part did AI play in this work?", "What is the next paper?"],
    outline: [
      { section: "Introduction", ask: ["What is the difference between a jump and a fast move?", "Why can options tell you which one the market fears?", "What did Carr and Wu find, and for which market and years?"] },
      { section: "The test", ask: ["What is plotted against what?", "Why does the line go flat with jumps?", "Which markets could fool it?"] },
      { section: "Data and filters", ask: ["Which options does the test need, and how often do they trade?", "Why a different filter from Paper 1?", "How many days were unusable?"] },
      { section: "Results", ask: ["What does the typical day look like?", "How sure are you, once days are combined?", "Where do the two model curves fall?"] },
      { section: "Limits", ask: ["What can small, frequent jumps hide?", "Why is a priced jump not a forecast?", "What would better data change?"] },
    ],
  },
];

export const TASK_IDS = STAGES.flatMap((s) => s.tasks.map((t) => t.id));

export const LABS_LIST = [
  { slug: "smile", title: "Smile lab", line: "Compare the smiles of a jump market and a jump-free market as expiry approaches." },
  { slug: "decay", title: "Decay lab", line: "The Carr and Wu test on made-up markets, with every trap switched on or off." },
  { slug: "reform-test", title: "Reform test lab", line: "Hide an effect in noisy data and see how often your test finds it." },
] as const;
