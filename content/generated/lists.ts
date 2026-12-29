// Written by scripts/register.mjs. Do not edit.
import type { Formula } from "@/content/formulas";
import type { Term } from "@/content/glossary";
import type { Status } from "@/content/curriculum";

export const WRITTEN: Record<string, Status> = {
 "0.1": "ready",
 "0.2": "ready",
 "0.3": "ready",
 "0.4": "ready",
 "0.5": "ready",
 "0.6": "ready",
 "0.7": "ready",
 "0.8": "ready",
 "1.1": "ready",
 "1.2": "ready",
 "1.3": "ready",
 "1.4": "ready",
 "1.5": "ready",
 "1.6": "ready",
 "1.7": "ready",
 "1.8": "ready",
 "1.9": "ready",
 "2.1": "ready",
 "2.2": "ready",
 "2.3": "ready",
 "2.4": "ready",
 "2.5": "ready",
 "2.6": "ready",
 "2.7": "ready",
 "2.8": "ready",
 "2.9": "ready",
 "2.10": "ready",
 "2.11": "ready",
 "2.12": "ready",
 "2.13": "ready",
 "2.14": "ready",
 "2.15": "ready",
 "3.1": "ready",
 "3.2": "ready",
 "3.3": "ready",
 "3.4": "ready",
 "3.5": "ready",
 "3.6": "ready",
 "3.7": "ready",
 "3.8": "ready",
 "3.9": "ready",
 "3.10": "ready",
 "3.11": "ready",
 "3.12": "ready",
 "3.13": "ready",
 "3.14": "ready",
 "4.1": "ready",
 "4.2": "ready",
 "4.3": "ready",
 "4.4": "ready",
 "4.5": "ready",
 "4.6": "ready",
 "4.7": "ready",
 "5.1": "ready",
 "5.2": "ready",
 "5.3": "ready",
 "5.4": "ready",
 "5.5": "ready",
 "5.6": "ready",
 "5.7": "ready",
 "6.1": "ready",
 "6.2": "ready",
 "6.3": "ready",
 "6.4": "ready",
 "6.5": "ready",
 "6.6": "ready",
 "6.7": "ready",
 "6.8": "ready",
 "7.1": "ready",
 "7.2": "ready",
 "7.3": "ready",
 "7.4": "ready",
 "7.5": "ready",
 "7.6": "ready",
 "7.7": "ready",
 "7.8": "ready",
 "7.9": "ready",
 "8.1": "ready",
 "8.2": "ready",
 "8.3": "ready",
 "8.4": "ready",
 "8.5": "ready",
 "8.6": "ready",
 "8.7": "ready",
 "8.8": "ready",
 "8.9": "ready",
 "9.1": "ready",
 "9.2": "ready",
 "9.3": "ready",
 "9.4": "ready",
 "9.5": "ready",
 "9.6": "ready",
 "9.7": "ready",
 "9.8": "ready",
 "10.1": "ready",
 "10.2": "ready",
 "10.3": "ready",
 "10.4": "ready",
 "10.5": "ready",
 "10.6": "ready",
 "11.1": "ready",
 "11.2": "ready",
 "11.3": "ready",
 "11.4": "ready",
 "11.5": "ready",
 "11.6": "ready",
 "11.7": "ready",
 "11.8": "ready",
 "12.1": "ready",
 "12.2": "ready",
 "12.3": "ready",
 "12.4": "ready",
 "12.5": "ready",
 "12.6": "ready",
 "12.7": "ready",
 "13.1": "ready",
 "13.2": "ready",
 "13.3": "ready",
 "13.4": "ready",
 "13.5": "ready",
 "13.6": "ready",
 "14.1": "ready",
 "14.2": "ready",
 "14.3": "ready",
 "14.4": "ready",
 "14.5": "ready",
 "14.6": "ready",
 "14.7": "ready",
 "14.8": "ready",
 "14.9": "ready",
 "14.10": "ready",
 "14.11": "ready",
 "15.1": "ready",
 "15.2": "ready",
 "15.3": "ready",
 "15.4": "ready",
 "15.5": "ready",
 "15.6": "ready",
 "15.7": "ready",
 "15.8": "ready",
 "15.9": "ready",
 "15.10": "ready",
 "16.1": "ready",
 "16.2": "ready",
 "16.3": "ready",
 "16.4": "ready",
 "16.5": "ready",
 "16.6": "ready",
 "16.7": "ready",
 "16.8": "ready",
 "16.9": "ready",
 "17.1": "ready",
 "17.2": "ready",
 "17.3": "ready",
 "17.4": "ready",
 "17.5": "ready",
 "17.6": "ready",
 "18.1": "ready",
 "18.2": "ready",
 "18.3": "ready",
 "18.4": "ready",
 "18.5": "ready",
 "18.6": "ready",
 "18.7": "ready",
 "18.8": "ready",
 "18.9": "ready",
 "18.10": "ready",
 "18.11": "ready",
 "19.1": "ready",
 "19.2": "ready",
 "19.3": "ready",
 "19.4": "ready",
 "19.5": "ready",
 "19.6": "ready",
 "19.7": "ready",
 "19.8": "ready",
 "19.9": "ready",
 "19.10": "ready",
 "20.1": "ready",
 "20.2": "ready",
 "20.3": "ready",
 "20.4": "ready",
 "20.5": "ready",
 "20.6": "ready",
 "20.7": "ready",
 "20.8": "ready",
 "21.1": "ready",
 "21.2": "ready",
 "21.3": "ready",
 "21.4": "ready",
 "21.5": "ready",
 "21.6": "ready",
 "21.7": "ready",
 "21.8": "ready",
 "22.1": "ready",
 "22.2": "ready",
 "22.3": "ready",
 "22.4": "ready",
 "22.5": "ready",
 "22.6": "ready",
 "23.1": "ready",
 "23.2": "ready",
 "23.3": "ready",
 "23.4": "ready",
 "23.5": "ready",
 "23.6": "ready",
 "23.7": "ready",
 "23.8": "ready",
 "23.9": "ready",
 "23.10": "ready"
};
export const NEW_SCENES: { slug: string; title: string; line: string; lesson: string }[] = [
 {
  "slug": "there-and-back",
  "title": "Up 10%, down 10%",
  "line": "Equal moves up and down, and the money still drains away.",
  "lesson": "0.1"
 },
 {
  "slug": "compounding",
  "title": "Interest on interest",
  "line": "Pay interest more and more often, and the end value settles on e.",
  "lesson": "0.1"
 },
 {
  "slug": "two-returns",
  "title": "Two ways to count one move",
  "line": "Simple and log returns agree for a day and part company in a crash.",
  "lesson": "0.1"
 },
 {
  "slug": "braking-cars",
  "title": "Two cars brake",
  "line": "One extra km/h costs twice as many metres at 100 as it does at 50.",
  "lesson": "0.2"
 },
 {
  "slug": "zoom-until-straight",
  "title": "Zoom in until it is straight",
  "line": "A smooth curve turns into a line under the lens. A corner never does.",
  "lesson": "0.2"
 },
 {
  "slug": "slope-traced",
  "title": "The slope has a curve of its own",
  "line": "Roll a tangent along an option's price and its slope draws the hedge.",
  "lesson": "0.2"
 },
 {
  "slug": "bus-forecast",
  "title": "Where will the bus be?",
  "line": "Speed gives a rough forecast, acceleration a better one, and far ahead both are useless.",
  "lesson": "0.3"
 },
 {
  "slug": "terms-add-up",
  "title": "A curve built term by term",
  "line": "Slope, bend and twist wrap a polynomial around a curve, up to a point.",
  "lesson": "0.3"
 },
 {
  "slug": "squares-left-over",
  "title": "The squares that refuse to vanish",
  "line": "Smooth steps leave no squares behind. Random steps always leave the same amount.",
  "lesson": "0.3"
 },
 {
  "slug": "area-grows",
  "title": "The area is the distance",
  "line": "Shade the area under a bus's speed, and its growth draws the distance travelled.",
  "lesson": "0.4"
 },
 {
  "slug": "train-refund",
  "title": "What late trains cost",
  "line": "The average train is on time enough for no refund. The average refund is not zero.",
  "lesson": "0.4"
 },
 {
  "slug": "strips-squeeze",
  "title": "Strips that squeeze an area",
  "line": "One strip gives a floor and a cap. More strips leave no room in between.",
  "lesson": "0.4"
 },
 {
  "slug": "compass-walk",
  "title": "Two slopes give all the others",
  "line": "Turn around on a hillside. The slope you feel is a cosine, and its peak is the gradient.",
  "lesson": "0.5"
 },
 {
  "slug": "budget-line",
  "title": "Where the best plan touches the budget",
  "line": "Slide along a budget. The best point is where the contour line stops crossing it.",
  "lesson": "0.5"
 },
 {
  "slug": "pnl-parts",
  "title": "Where the money went",
  "line": "One bad day on an options book, split into the part of each input.",
  "lesson": "0.5"
 },
 {
  "slug": "canteen-order",
  "title": "A matrix is a table that works",
  "line": "Recipes times orders gives the shopping list, one product at a time.",
  "lesson": "0.6"
 },
 {
  "slug": "risk-arrows",
  "title": "Risks add like arrows",
  "line": "Two risks of 10% make 20%, 14% or nothing. The angle between them decides.",
  "lesson": "0.6"
 },
 {
  "slug": "two-lines-meet",
  "title": "Two hedges at once",
  "line": "Fixing one risk spoils the other. A matrix fixes both, if the two lines meet.",
  "lesson": "0.6"
 },
 {
  "slug": "keep-direction",
  "title": "Arrows that keep their direction",
  "line": "A matrix swings almost every arrow round. Two of them it only stretches.",
  "lesson": "0.7"
 },
 {
  "slug": "three-correlations",
  "title": "Two correlations limit the third",
  "line": "Correlations are angles between arrows, so three of them cannot be chosen freely.",
  "lesson": "0.7"
 },
 {
  "slug": "mixing-luck",
  "title": "Mixing luck to order",
  "line": "Stir one share's luck into another's, and watch the bad years multiply.",
  "lesson": "0.7"
 },
 {
  "slug": "coffee-rule",
  "title": "A rule for the next moment",
  "line": "A cup of coffee knows only its speed of cooling. That is enough for the whole curve.",
  "lesson": "0.8"
 },
 {
  "slug": "heat-neighbours",
  "title": "Every point follows its neighbours",
  "line": "Heat spreads along a bar and turns into a bell curve without being told to.",
  "lesson": "0.8"
 },
 {
  "slug": "kink-melts",
  "title": "The kink melts first",
  "line": "Give an option more time and its payoff spreads like heat, from the corner outwards.",
  "lesson": "0.8"
 },
 {
  "slug": "loop-at-work",
  "title": "What a loop does",
  "line": "Watch a computer run five lines of code, month after month, while a savings account fills up.",
  "lesson": "1.1"
 },
 {
  "slug": "small-fee",
  "title": "What a small fee eats",
  "line": "Two funds hold the same shares. One takes 1% a year, and after thirty years a quarter of the money is gone.",
  "lesson": "1.1"
 },
 {
  "slug": "row-by-row",
  "title": "One row, one profit",
  "line": "Ten days of returns meet one column of holdings, and a short sale takes away about half of the swings.",
  "lesson": "1.2"
 },
 {
  "slug": "stretch-to-fit",
  "title": "What NumPy does when shapes differ",
  "line": "Two tables of different shapes are copied until they match. Sometimes that is what you want.",
  "lesson": "1.2"
 },
 {
  "slug": "line-lets-go",
  "title": "Where the straight line lets go",
  "line": "A linear model says the hedged bank cannot lose. Move the share far enough and look again.",
  "lesson": "1.2"
 },
 {
  "slug": "speed-counter",
  "title": "A speed from the dashboard",
  "line": "Read a car's speed off a counter that jumps. Wait too short or too long, and you are wrong for two different reasons.",
  "lesson": "1.3"
 },
 {
  "slug": "zoom-breaks",
  "title": "Zoom in until the curve breaks",
  "line": "Enlarge a smooth curve a hundred million million times, and it turns into a staircase.",
  "lesson": "1.3"
 },
 {
  "slug": "three-prices",
  "title": "Three prices and a bump",
  "line": "Measure the bend of an option price from a list in whole cents. Too close, and the cents are all you see.",
  "lesson": "1.3"
 },
 {
  "slug": "one-wrong-price",
  "title": "One wrong price",
  "line": "Two swapped digits in one row of a price file more than double the volatility of the whole year.",
  "lesson": "1.4"
 },
 {
  "slug": "rows-out-of-step",
  "title": "Rows out of step",
  "line": "One file lacks one day. Pair the rows by position, and the link between two shares falls apart.",
  "lesson": "1.4"
 },
 {
  "slug": "pairs-in-order",
  "title": "Pairs in order",
  "line": "Give every sorted value a partner in the model. If the shape is right, the pairs lie on a straight line.",
  "lesson": "1.5"
 },
 {
  "slug": "how-many-bars",
  "title": "How many bars?",
  "line": "Wide bars blur a histogram and narrow bars fill it with luck. In between lies a best width.",
  "lesson": "1.5"
 },
 {
  "slug": "tail-in-hiding",
  "title": "A tail in hiding",
  "line": "Ten years of returns look like a bell in one chart and walk out of the band in the other.",
  "lesson": "1.5"
 },
 {
  "slug": "most-players-lose",
  "title": "Four hundred players of a good game",
  "line": "Every bet is in their favour. Two in three lose money, and the average climbs all the same.",
  "lesson": "1.6"
 },
 {
  "slug": "one-seed-one-list",
  "title": "One seed, one list of coins",
  "line": "Neighbouring seeds share nothing. The same seed gives the same luck, down to the last coin.",
  "lesson": "1.6"
 },
 {
  "slug": "two-questions-one-run",
  "title": "One simulation, two questions",
  "line": "Ten thousand players settle one question and leave the other one open.",
  "lesson": "1.6"
 },
 {
  "slug": "squares-on-a-line",
  "title": "Squares on a line",
  "line": "Turn a line until the squares on its misses are as small as they can be. The total area is a bowl with one lowest point.",
  "lesson": "1.7"
 },
 {
  "slug": "bells-on-a-line",
  "title": "Bells on a line",
  "line": "Put a bell curve on the line at every point and multiply the heights. The product collapses long before a bell looks wrong.",
  "lesson": "1.7"
 },
 {
  "slug": "one-strange-bill",
  "title": "One strange bill",
  "line": "One wrong value drags the least squares line along. A line with another idea about misses lets it go.",
  "lesson": "1.7"
 },
 {
  "slug": "halving-the-range",
  "title": "Halving the range",
  "line": "Ask \"too dear or too cheap?\" fourteen times, and you know a yield to a hundredth of a point.",
  "lesson": "1.8"
 },
 {
  "slug": "down-the-tangent",
  "title": "Down the tangent",
  "line": "Follow the slope to the price. Four steps give eleven correct decimals, and a flat start throws you to minus 62%.",
  "lesson": "1.8"
 },
 {
  "slug": "thrown-off-the-curve",
  "title": "Thrown off the curve",
  "line": "A start of 1.3 finds the answer. A start of 1.5 runs away from it for ever.",
  "lesson": "1.8"
 },
 {
  "slug": "growth-or-luck",
  "title": "One share, many possible histories",
  "line": "A share grows by 9% a year, and one in four of its four-year histories ends with a loss.",
  "lesson": "1.9"
 },
 {
  "slug": "the-same-history",
  "title": "The same history, read more often",
  "line": "Read a thousand times more prices. The volatility becomes sharp, and the drift stays as blurred as it was.",
  "lesson": "1.9"
 },
 {
  "slug": "luck-and-ignorance",
  "title": "Two reasons not to know the future",
  "line": "One fan counts the luck to come. A wider one also counts that the drift was only measured.",
  "lesson": "1.9"
 },
 {
  "slug": "shared-birthdays",
  "title": "One more person walks in",
  "line": "Drop birthdays on a calendar and see how soon two of them meet.",
  "lesson": "2.1"
 },
 {
  "slug": "every-selection",
  "title": "Every inspection that could happen",
  "line": "All 220 ways to check 3 stalls out of 12, sorted into those that find the fault and those that miss it.",
  "lesson": "2.1"
 },
 {
  "slug": "ten-good-years",
  "title": "Ten good years in a row",
  "line": "A thousand managers guess every year. One of them ends up looking like a genius.",
  "lesson": "2.1"
 },
 {
  "slug": "rain-and-late-buses",
  "title": "Look only at the late mornings",
  "line": "200 mornings sort themselves by rain, and then the ones that do not count disappear.",
  "lesson": "2.2"
 },
 {
  "slug": "bayes-areas",
  "title": "Bayes as areas",
  "line": "Keep the part of a square that fits what you saw, and stretch it back to full size.",
  "lesson": "2.2"
 },
 {
  "slug": "belief-each-day",
  "title": "How long until you believe it?",
  "line": "Real strategies and lucky ones, with the belief in each updated every day.",
  "lesson": "2.2"
 },
 {
  "slug": "thinner-bars",
  "title": "Nothing at a point, something in every stretch",
  "line": "Cut the bars of a histogram thinner and thinner, and a density appears.",
  "lesson": "2.3"
 },
 {
  "slug": "area-becomes-height",
  "title": "Area on the left, height on the right",
  "line": "A line sweeps over a distribution and draws its distribution function.",
  "lesson": "2.3"
 },
 {
  "slug": "uniform-to-loss",
  "title": "A machine for making random months",
  "line": "Evenly spread random numbers go in on one side, and option payouts come out on the other.",
  "lesson": "2.3"
 },
 {
  "slug": "own-name",
  "title": "Who draws their own name?",
  "line": "Names in a hat, round after round, and an average that never depends on the number of people.",
  "lesson": "2.4"
 },
 {
  "slug": "balance-point",
  "title": "The point where it balances",
  "line": "A beam tips until its support stands at the average, where the squared distances are smallest.",
  "lesson": "2.4"
 },
 {
  "slug": "good-limit",
  "title": "Same average, very different years",
  "line": "Bad days fall evenly or in clusters. The average count stays, and the spread does not.",
  "lesson": "2.4"
 },
 {
  "slug": "thin-slices",
  "title": "Cut the night into slices",
  "line": "Thinner and thinner slices of time, each with a tiny chance, and the Poisson distribution appears.",
  "lesson": "2.5"
 },
 {
  "slug": "no-memory",
  "title": "Ten failures later",
  "line": "Take out those who succeeded early, slide the rest back, and see whether waiting has helped.",
  "lesson": "2.5"
 },
 {
  "slug": "orders-a-minute",
  "title": "A trading day of orders",
  "line": "Random orders hit a system with a fixed capacity, first at a steady rate and then with a busy open and close.",
  "lesson": "2.5"
 },
 {
  "slug": "bus-wait",
  "title": "Ten minutes at the bus stop",
  "line": "Three bus lines with the same average wait, and three different futures once you have waited.",
  "lesson": "2.6"
 },
 {
  "slug": "uniform-machine",
  "title": "One machine, any shape",
  "line": "Equally likely heights fall through a curve and pile up as any distribution you like.",
  "lesson": "2.6"
 },
 {
  "slug": "add-or-multiply",
  "title": "Added or multiplied",
  "line": "The same random pushes make a bell when they add up and a lognormal when they multiply.",
  "lesson": "2.6"
 },
 {
  "slug": "one-event",
  "title": "How much does the largest one matter?",
  "line": "A hundred people make a straight line. A hundred floods make a staircase with one huge step.",
  "lesson": "2.7"
 },
 {
  "slug": "crash-days",
  "title": "The same volatility, two kinds of crash",
  "line": "Twenty years of days from a normal and from a Student t, with the large falls counted.",
  "lesson": "2.7"
 },
 {
  "slug": "moving-cutoff",
  "title": "Does the area ever end?",
  "line": "Count larger and larger moves, and see which averages settle and which never do.",
  "lesson": "2.7"
 },
 {
  "slug": "umbrellas-and-sunscreen",
  "title": "Umbrellas and sunscreen",
  "line": "The same two products, joined in three ways. The total is calm or wild, and only the joint table has changed.",
  "lesson": "2.8"
 },
 {
  "slug": "correlation-cloud",
  "title": "Correlation as an average of rectangles",
  "line": "Every point spans a rectangle that counts as plus or minus. The average area settles at the correlation.",
  "lesson": "2.8"
 },
 {
  "slug": "adding-risk",
  "title": "Adding the risky one",
  "line": "Move money into an asset that is twice as risky, and watch the total risk fall first.",
  "lesson": "2.8"
 },
 {
  "slug": "odd-pair",
  "title": "Ordinary, ordinary, and very strange",
  "line": "A child's height stays the same and its weight slides down. Both numbers are ordinary. The pair is not.",
  "lesson": "2.9"
 },
 {
  "slug": "the-slice",
  "title": "What one tells you about the other",
  "line": "A slice moves through a cloud. The best guess follows a line, and the spread never changes.",
  "lesson": "2.9"
 },
 {
  "slug": "two-bells",
  "title": "Two bells do not make a bell",
  "line": "The same two bells and the same correlation, but one link has a crash corner.",
  "lesson": "2.9"
 },
 {
  "slug": "arrival-updates",
  "title": "The arrival time keeps changing",
  "line": "Hundreds of estimates jump about as news comes in. Their average stays where it was.",
  "lesson": "2.10"
 },
 {
  "slug": "fair-price-now",
  "title": "The fair price now",
  "line": "A cone of possible futures shrinks day by day, and the price of a claim follows it.",
  "lesson": "2.10"
 },
 {
  "slug": "one-day-too-early",
  "title": "One day too early",
  "line": "A rule that peeks at today's close makes a fortune out of pure noise. Move it back a day and the fortune is gone.",
  "lesson": "2.10"
 },
 {
  "slug": "wrapped-draws",
  "title": "Arrows round a circle",
  "line": "Turn an arrow by each random number, and the average arrow draws the characteristic function.",
  "lesson": "2.11"
 },
 {
  "slug": "density-from-waves",
  "title": "A density built from waves",
  "line": "Add wave after wave, and the waiting time of three patients appears.",
  "lesson": "2.11"
 },
 {
  "slug": "markov-budget",
  "title": "How many can be late?",
  "line": "Push as many calls as you can past a line without moving the average.",
  "lesson": "2.12"
 },
 {
  "slug": "jensen-gap",
  "title": "The average of a curve",
  "line": "Spread two values apart, and the average outcome lifts off the outcome of the average.",
  "lesson": "2.12"
 },
 {
  "slug": "tail-caps",
  "title": "What a standard deviation can promise",
  "line": "Four shapes with one spread, and the cap that none of them can pass.",
  "lesson": "2.12"
 },
 {
  "slug": "galton-board",
  "title": "A thousand balls through the pegs",
  "line": "Every ball takes a random path, and together they build a bell.",
  "lesson": "2.14"
 },
 {
  "slug": "sum-finds-its-shape",
  "title": "A sum finds its shape",
  "line": "Add up vehicles, coins or claims, and watch the same curve appear at different speeds.",
  "lesson": "2.14"
 },
 {
  "slug": "many-small-bets",
  "title": "Losing half the trades, winning the year",
  "line": "A tiny edge, repeated 2,500 times a day, leaves only a few losing days.",
  "lesson": "2.14"
 },
 {
  "slug": "stretch-the-axis",
  "title": "Bend the axis, move the heap",
  "line": "Send evenly spread dots through a curve and watch where they pile up.",
  "lesson": "2.15"
 },
 {
  "slug": "last-to-arrive",
  "title": "Waiting for the last one",
  "line": "Ten friends who are ten minutes late on average keep the group waiting for half an hour.",
  "lesson": "2.15"
 },
 {
  "slug": "best-backtest",
  "title": "The best of 200 useless strategies",
  "line": "Try enough ideas without any skill in them, and one will look brilliant.",
  "lesson": "2.15"
 },
 {
  "slug": "estimate-cloud",
  "title": "Counting taxis from five numbers",
  "line": "Three rules look at the same five taxis. See which one is off, and which one is wild.",
  "lesson": "3.1"
 },
 {
  "slug": "n-minus-one",
  "title": "Why divide by n − 1",
  "line": "Three values always lie too close to their own average, and the squares show by how much.",
  "lesson": "3.1"
 },
 {
  "slug": "bias-variance-dial",
  "title": "How much of an average to believe",
  "line": "Turn an estimate down towards zero and watch the total error fall before it rises.",
  "lesson": "3.1"
 },
 {
  "slug": "which-lake",
  "title": "Which lake fits the catch?",
  "line": "Try every size of the lake. The one that makes your catch most likely is the estimate, and the width of the peak is the error.",
  "lesson": "3.2"
 },
 {
  "slug": "a-long-ridge",
  "title": "A long ridge",
  "line": "Fat tails with a small scale or thinner tails with a large one: one year of returns cannot tell, and the rare loss differs by a factor of 2.",
  "lesson": "3.2"
 },
 {
  "slug": "a-peak-at-the-edge",
  "title": "A peak at the edge",
  "line": "200 loans and no failure. The best estimate is zero, and everything up to about 1% fits almost as well.",
  "lesson": "3.2"
 },
 {
  "slug": "ranges-that-miss",
  "title": "What a 95% range promises",
  "line": "Survey after survey draws its bar. Count how many hold the truth, and how many the next average.",
  "lesson": "3.3"
 },
 {
  "slug": "tests-of-nothing",
  "title": "Twenty tests of nothing",
  "line": "Useless displays on twenty streets, and town after town that tests them all.",
  "lesson": "3.3"
 },
 {
  "slug": "a-real-edge",
  "title": "A real edge, tested on a short record",
  "line": "A strategy that works, five years of returns, and thousands of tests that look for it.",
  "lesson": "3.3"
 },
 {
  "slug": "one-review-at-a-time",
  "title": "One review at a time",
  "line": "A belief about a café starts from the whole town and moves with every review.",
  "lesson": "3.4"
 },
 {
  "slug": "where-the-beam-balances",
  "title": "Where the beam balances",
  "line": "Two weights on a beam: what is typical, and what the record says. The best guess is where it balances.",
  "lesson": "3.4"
 },
 {
  "slug": "ranges-of-the-winners",
  "title": "The ranges of the winners",
  "line": "Pick the best 20 of 400 managers, and their 95% ranges hold the truth 57% of the time.",
  "lesson": "3.4"
 },
 {
  "slug": "smallest-total-of-squares",
  "title": "Turn the line until the squares are smallest",
  "line": "A line turns through five dots. The area of the squares shrinks, reaches one lowest point, and grows again.",
  "lesson": "3.5"
 },
 {
  "slug": "seesaw-of-lines",
  "title": "A seesaw of lines",
  "line": "The same house in many months. The lines swing around the middle, and more so when all days are alike.",
  "lesson": "3.5"
 },
 {
  "slug": "junk-columns",
  "title": "Fifteen random columns explain your returns",
  "line": "Columns of pure chance bend a line towards pure chance, and new days expose it.",
  "lesson": "3.5"
 },
 {
  "slug": "own-news-fades",
  "title": "Own news fades, common news stays",
  "line": "Shares are added one by one. The cloud around the line shrinks, unless a factor is missing.",
  "lesson": "3.6"
 },
 {
  "slug": "whole-square",
  "title": "The square that the ordinary formula skips",
  "line": "The variance of an average is a sum over all pairs of days. Watch what each band of the square adds.",
  "lesson": "3.6"
 },
 {
  "slug": "bars-that-miss",
  "title": "Error bars that miss the truth",
  "line": "Linked days, ordinary 95% ranges, and a count of how many hold the truth.",
  "lesson": "3.6"
 },
 {
  "slug": "slips-from-a-hat",
  "title": "Nine slips in a hat",
  "line": "Draw nine deliveries with replacement, note the median, repeat. The spread of the medians is the error bar.",
  "lesson": "3.7"
 },
 {
  "slug": "blocks-of-days",
  "title": "Shuffle days, or move whole blocks",
  "line": "Single days destroy the waves of a linked series and give an error bar that is far too short. Blocks keep them.",
  "lesson": "3.7"
 },
 {
  "slug": "same-days-for-both",
  "title": "The same days for both funds",
  "line": "Draw the same days for two funds and their shared luck cancels. Draw different days and a real gap looks like nothing.",
  "lesson": "3.7"
 },
 {
  "slug": "one-number-per-worker",
  "title": "One number for each worker",
  "line": "Turn a line through a cloud of workers until their shadows on it spread out the most.",
  "lesson": "3.8"
 },
 {
  "slug": "ten-rates-three-moves",
  "title": "Ten rates, three moves",
  "line": "A day on which ten interest rates change is rebuilt from a level, a slope and a bend.",
  "lesson": "3.8"
 },
 {
  "slug": "a-direction-made-of-luck",
  "title": "A direction made of luck",
  "line": "Twenty shares have nothing in common, and a short sample still finds a strong first direction.",
  "lesson": "3.8"
 },
 {
  "slug": "pond-with-a-memory",
  "title": "A pond with a memory",
  "line": "Each day keeps 90% of yesterday's distance from the usual level. What are 100 measurements worth?",
  "lesson": "3.9"
 },
 {
  "slug": "shifted-copy",
  "title": "A series and its shifted copy",
  "line": "Slide a series over itself day by day. The bars of correlation show how it was made.",
  "lesson": "3.9"
 },
 {
  "slug": "will-it-come-back",
  "title": "Will the gap close?",
  "line": "A gap that keeps 90% a day closes step by step. One that keeps all of it has no level to come back to.",
  "lesson": "3.9"
 },
 {
  "slug": "two-strangers",
  "title": "Two strangers",
  "line": "Two random walks that never met give a t ratio of 22, and more data makes it worse.",
  "lesson": "3.10"
 },
 {
  "slug": "a-table-of-its-own",
  "title": "A table of its own",
  "line": "With the usual limit, almost half of all random walks are said to come back.",
  "lesson": "3.10"
 },
 {
  "slug": "many-pairs",
  "title": "190 pairs, none of them real",
  "line": "Test all pairs of 20 unrelated shares and you find about ten. Then follow the best one for a year.",
  "lesson": "3.10"
 },
 {
  "slug": "calm-and-wild",
  "title": "Calm times and wild times",
  "line": "The same daily moves, once in their order and once shuffled. Only one of the two has groups of wild days.",
  "lesson": "3.11"
 },
 {
  "slug": "one-wild-day",
  "title": "One wild day",
  "line": "A fall of 4% doubles the expected variance, and half of the jump is still there after 34 days.",
  "lesson": "3.11"
 },
 {
  "slug": "limits-that-move",
  "title": "Limits that move",
  "line": "A loss limit from the last 250 days is broken in groups. One that follows the model is not.",
  "lesson": "3.11"
 },
 {
  "slug": "the-safest-mix-on-paper",
  "title": "The safest mix on paper",
  "line": "With every share you add, the promised risk falls and the real risk of the safest mix rises.",
  "lesson": "3.12"
 },
 {
  "slug": "pulled-towards-the-average",
  "title": "Pulled towards the average",
  "line": "Fifty eigenvalues are pulled together, and the error of the table falls before it rises.",
  "lesson": "3.12"
 },
 {
  "slug": "the-weights-calm-down",
  "title": "The weights calm down",
  "line": "Replace 5% of the table, and more than half of the extra risk is gone.",
  "lesson": "3.12"
 },
 {
  "slug": "nothing-in-common",
  "title": "Two funds with nothing in common",
  "line": "The correlation is 0 on ordinary days, and still the terrible days can fall together.",
  "lesson": "3.13"
 },
 {
  "slug": "squeeze-the-bells-flat",
  "title": "Squeeze the bells flat",
  "line": "Replace every return by its rank. What is left in the square is the link alone.",
  "lesson": "3.13"
 },
 {
  "slug": "into-the-corner",
  "title": "Into the corner",
  "line": "Look at rarer and rarer days. One link fades away, and the other one stays.",
  "lesson": "3.13"
 },
 {
  "slug": "hive-on-a-scale",
  "title": "A beehive on a swinging scale",
  "line": "The weight moves, the scale errs, and a good belief takes a quarter of every surprise.",
  "lesson": "3.14"
 },
 {
  "slug": "predict-weigh-update",
  "title": "Predict, weigh, update",
  "line": "Three evenings, step by step: the belief widens, meets a reading, and comes out narrower.",
  "lesson": "3.14"
 },
 {
  "slug": "chasing-a-ratio",
  "title": "Chasing a hedge ratio",
  "line": "A ratio wanders. The filter learns most on the days when the index moves.",
  "lesson": "3.14"
 },
 {
  "slug": "score-on-the-door",
  "title": "The score on the kitchen door",
  "line": "Two equal players, a thousand games, and one of them is often ahead for most of it.",
  "lesson": "4.1"
 },
 {
  "slug": "edge-against-luck",
  "title": "Edge against luck",
  "line": "Skill grows with the number of games, luck only with its square root. Watch where they cross.",
  "lesson": "4.1"
 },
 {
  "slug": "steps-that-remember",
  "title": "Steps that remember",
  "line": "Let each step copy or undo the last one, and the square-root rule breaks.",
  "lesson": "4.1"
 },
 {
  "slug": "cafe-reserve",
  "title": "Six hundred cafés, one good day short",
  "line": "Reserves go up and down by one a day. A chance of 49% instead of 51% decides who is left.",
  "lesson": "4.2"
 },
 {
  "slug": "ask-the-neighbours",
  "title": "Ask the neighbours",
  "line": "Every place averages the two beside it. Repeat, and the exact chance of ruin appears.",
  "lesson": "4.2"
 },
 {
  "slug": "evaluation-and-size",
  "title": "Passing the evaluation",
  "line": "Gain 8% before you lose 5%. See how many pass by luck, and what the size of a day does.",
  "lesson": "4.2"
 },
 {
  "slug": "flock-settles",
  "title": "The flock settles",
  "line": "Five hundred sheep wander between three places. The counts come to rest, the sheep never do.",
  "lesson": "4.3"
 },
 {
  "slug": "four-chains",
  "title": "Four chains, one theorem",
  "line": "Break one condition at a time, and watch what happens to the promise.",
  "lesson": "4.3"
 },
 {
  "slug": "calm-and-storm",
  "title": "Calm days and stormy days",
  "line": "Storms are rare, but they last. In the long run one day in six is stormy, and it takes years to see it.",
  "lesson": "4.3"
 },
 {
  "slug": "weeks-of-calls",
  "title": "Twenty-four weeks at the fire station",
  "line": "Calls that fall at random come in clumps. Calls that keep their distance only look random.",
  "lesson": "4.4"
 },
 {
  "slug": "two-kinds-of-calls",
  "title": "Sorting the calls",
  "line": "Split one random stream into two, and neither stream knows anything about the other.",
  "lesson": "4.4"
 },
 {
  "slug": "jumps-over-a-horizon",
  "title": "All or nothing, or a bell",
  "line": "Two jumps a year: over a week almost nothing happens, over ten years the bell curve returns.",
  "lesson": "4.4"
 },
 {
  "slug": "worlds-still-possible",
  "title": "Sixteen ways the night can end",
  "line": "A tree of possible worlds. Reports come in, impossible branches fade, and the best guess moves.",
  "lesson": "4.5"
 },
 {
  "slug": "before-it-was-published",
  "title": "Filed under the wrong date",
  "line": "A figure is about March and comes out in May. See what a backtest earns when it confuses the two.",
  "lesson": "4.5"
 },
 {
  "slug": "average-of-the-year",
  "title": "Buy below the average",
  "line": "On prices of pure chance this rule wins in 96 of 100 years, if the average contains the future.",
  "lesson": "4.5"
 },
 {
  "slug": "martingale-fan",
  "title": "Freeze the path, see the futures",
  "line": "Stop a fair price anywhere, let hundreds of futures burst out, and watch their average stay level.",
  "lesson": "4.6"
 },
 {
  "slug": "waiting-for-the-moment",
  "title": "Waiting for a better moment",
  "line": "Buy your ticket only when the chances look good. Then count how often you win over all evenings.",
  "lesson": "4.6"
 },
 {
  "slug": "rules-and-shapes",
  "title": "A rule changes the shape",
  "line": "Take profits early, cut losses, buy the fall: many shapes of risk, and one average.",
  "lesson": "4.6"
 },
 {
  "slug": "doubling-trap",
  "title": "A thousand small wins, and one collapse",
  "line": "Double the stake after each loss. A ladder of small gains climbs for months, until one evening takes it all back.",
  "lesson": "4.7"
 },
 {
  "slug": "one-more-round",
  "title": "One more round",
  "line": "Stop when you are one ahead. A balance shows where the losses go, and how they slip away if play never ends.",
  "lesson": "4.7"
 },
 {
  "slug": "faster-clock",
  "title": "A faster clock, the same chance",
  "line": "Will the price touch 125 before 90? Double the volatility, and watch the chance stay where it was.",
  "lesson": "4.7"
 },
 {
  "slug": "parcel-questions",
  "title": "Which questions can the page answer?",
  "line": "Eight places, 256 yes-or-no questions, and a tracking page that settles only a few of them.",
  "lesson": "5.1"
 },
 {
  "slug": "wheel-copies",
  "title": "A piece that cannot have a size",
  "line": "Turned copies of one scattered piece fill a wheel. Ask for infinitely many copies, and no size fits.",
  "lesson": "5.1"
 },
 {
  "slug": "between-the-closes",
  "title": "Same closes, different weeks",
  "line": "Hundreds of weeks with identical closing prices. Some of them touched the level in between, and some did not.",
  "lesson": "5.1"
 },
 {
  "slug": "fractions-covered",
  "title": "A tile on every fraction",
  "line": "Fractions are everywhere on the line, and tiles of any total width you like can cover them all.",
  "lesson": "5.2"
 },
 {
  "slug": "flips-on-a-line",
  "title": "Every series of coin flips lives on one line",
  "line": "Read a point of a line as heads and tails, and probabilities turn into lengths.",
  "lesson": "5.2"
 },
 {
  "slug": "ever-closed",
  "title": "Closed one day",
  "line": "Desks with a small edge and a loss limit. The chance of being closed grows, and then it stops growing.",
  "lesson": "5.2"
 },
 {
  "slug": "sort-the-coins",
  "title": "Three ways to count a heap of coins",
  "line": "Count coins one by one, by value, or in layers. The last two ways are the Lebesgue integral.",
  "lesson": "5.3"
 },
 {
  "slug": "strips-or-layers",
  "title": "Strips or layers",
  "line": "The area under a curve, cut both ways, and a function on which only one of them works.",
  "lesson": "5.3"
 },
 {
  "slug": "call-in-layers",
  "title": "A call is a stack of layers",
  "line": "Each layer of a call pays 1 if the price ends above its level. The option costs the area under a curve.",
  "lesson": "5.3"
 },
 {
  "slug": "mass-escapes",
  "title": "The chance vanishes, the average stays",
  "line": "A block of area 1 grows thinner and taller until no single future can see it. The average still can.",
  "lesson": "5.4"
 },
 {
  "slug": "slower-cleaner",
  "title": "Ever rarer, and never over",
  "line": "A cleaning machine passes your house less and less often. The chance goes to zero, and the visits never end.",
  "lesson": "5.4"
 },
 {
  "slug": "last-paths",
  "title": "The last paths that react",
  "line": "Move the starting price by a cent, and 20 futures in 100,000 change. Those 20 carry the whole hedge.",
  "lesson": "5.4"
 },
 {
  "slug": "one-grey-per-block",
  "title": "One grey for each block",
  "line": "Paint a picture with one grey per block. The average is the best grey, and blurring twice is blurring once.",
  "lesson": "5.5"
 },
 {
  "slug": "foot-on-the-plane",
  "title": "The best guess is the foot of a perpendicular",
  "line": "Three futures make a payoff a point in space. What you know is a plane, and the best guess lies right below the point.",
  "lesson": "5.5"
 },
 {
  "slug": "price-from-noise",
  "title": "A price curve out of noise",
  "line": "Single futures tell you nearly nothing. Their averages, group by group, are the value of the option.",
  "lesson": "5.5"
 },
 {
  "slug": "weights-on-patients",
  "title": "The same patients, counted differently",
  "line": "Two hospitals and their success rates. Give each patient a weight for your town, and the better one changes.",
  "lesson": "5.6"
 },
 {
  "slug": "tilt-the-bell",
  "title": "Tilt the bell",
  "line": "A thousand draws that never move describe another bell curve as soon as they are weighted.",
  "lesson": "5.6"
 },
 {
  "slug": "simulate-the-crash",
  "title": "Go where the crash is",
  "line": "Simulate the rare event itself, weight each future back, and a price that would not settle settles.",
  "lesson": "5.6"
 },
 {
  "slug": "kettle-and-candle",
  "title": "The kettle and the candle",
  "line": "Water that boils and a candle that goes out. One moment announces itself, the other never does.",
  "lesson": "5.7"
 },
 {
  "slug": "covered-in-time",
  "title": "Covered in time, or at the same instant",
  "line": "Decide just before the gust, and the game is fair. Decide at the gust, and you win every time.",
  "lesson": "5.7"
 },
 {
  "slug": "one-instant-later",
  "title": "One instant later",
  "line": "Zoom in on one moment. For a car at a fork your knowledge jumps just after it, at every magnification.",
  "lesson": "5.7"
 },
 {
  "slug": "pollen-in-water",
  "title": "A grain in water",
  "line": "Hundreds of tiny hits from all sides, and a rough path that leads nowhere in particular.",
  "lesson": "6.1"
 },
 {
  "slug": "one-divisor-works",
  "title": "Only one divisor works",
  "line": "Divide a long walk by n and it vanishes, by the cube root and it explodes. The square root keeps it alive.",
  "lesson": "6.1"
 },
 {
  "slug": "boat-in-the-fog",
  "title": "A boat in the fog",
  "line": "The search area widens like a square root, shrinks to a point when somebody sees the boat, and starts again.",
  "lesson": "6.2"
 },
 {
  "slug": "same-bell-other-paths",
  "title": "Same bell, different paths",
  "line": "At every single moment two processes look the same. Their paths have nothing in common.",
  "lesson": "6.2"
 },
 {
  "slug": "the-part-they-share",
  "title": "The part they share",
  "line": "Slide one moment towards another. The shared history grows, and the correlation with it.",
  "lesson": "6.2"
 },
 {
  "slug": "speed-never-settles",
  "title": "The speed that never settles",
  "line": "Measure a train over shorter and shorter times and its speed settles. Do the same with a wandering dog.",
  "lesson": "6.3"
 },
 {
  "slug": "zoom-without-end",
  "title": "Zoom without end",
  "line": "A smooth curve turns into a line under the microscope. A Brownian path stays as wild as it was, down to a millionth of the time.",
  "lesson": "6.3"
 },
 {
  "slug": "twenty-hikes-one-clock",
  "title": "Twenty hikes, one clock",
  "line": "Twenty walks with nothing in common. The squares of their ups and downs all add up to the time.",
  "lesson": "6.4"
 },
 {
  "slug": "too-close-to-see",
  "title": "Too close to see",
  "line": "Measure volatility from prices that lie closer and closer together. At first it gets better. Then it goes badly wrong.",
  "lesson": "6.4"
 },
 {
  "slug": "two-pasts-one-present",
  "title": "Two pasts, one present",
  "line": "One machine crept up, the other came down, and today they stand at the same point. Whose future is higher?",
  "lesson": "6.5"
 },
 {
  "slug": "which-of-these-is-fair",
  "title": "Which of these is fair?",
  "line": "Freeze a path, let its futures burst out, and see which quantities keep their average.",
  "lesson": "6.5"
 },
 {
  "slug": "few-carry-the-average",
  "title": "Few carry the average",
  "line": "The average stays at 1 for ever, while almost every path sinks towards 0.",
  "lesson": "6.5"
 },
 {
  "slug": "full-or-empty",
  "title": "Full or empty, sooner or later",
  "line": "Bike stations wander until they are empty or full. Double the size, and it takes four times as long.",
  "lesson": "6.6"
 },
 {
  "slug": "reflection-pairs",
  "title": "The mirror image splits off",
  "line": "A path touches a level, and its mirror image leaves in the other direction. Counting pairs gives the chance of a touch.",
  "lesson": "6.6"
 },
 {
  "slug": "looks-miss-touches",
  "title": "What happens between two looks",
  "line": "The price touches the barrier and comes back before anybody looks. One touch in ten is missed by a daily check.",
  "lesson": "6.6"
 },
 {
  "slug": "home-by-six",
  "title": "Home by six",
  "line": "A cat is seen at two and again at six. In between, its possible places form a lens.",
  "lesson": "6.7"
 },
 {
  "slug": "path-by-halving",
  "title": "A path by halving",
  "line": "Put a random point in the middle of every gap, again and again, until a Brownian path stands there.",
  "lesson": "6.7"
 },
 {
  "slug": "between-two-closes",
  "title": "Between two closing prices",
  "line": "Both closes are above the barrier. Was it touched in between?",
  "lesson": "6.7"
 },
 {
  "slug": "drift-against-chance",
  "title": "Drift against chance",
  "line": "The average grows like the time, the swing like its root. It takes decades until the first one wins.",
  "lesson": "6.8"
 },
 {
  "slug": "cloud-and-paths",
  "title": "One factor, a cloud and two paths",
  "line": "A round cloud is stretched into an ellipse, and at the same moment two paths begin to move together.",
  "lesson": "6.8"
 },
 {
  "slug": "not-a-leash",
  "title": "Correlation is not a leash",
  "line": "Two shares with a correlation of 0.9. The gap between them grows for sixteen years and never stops.",
  "lesson": "6.8"
 },
 {
  "slug": "square-corners",
  "title": "Strips and corners",
  "line": "A square rink grows and melts. The corners of its moves are small, all of one sign, and nobody counts them.",
  "lesson": "7.1"
 },
 {
  "slug": "smooth-or-rough",
  "title": "The gap that closes and the gap that stays",
  "line": "Slope times move rebuilds a smooth curve. On a Brownian path it stays behind, however finely you cut.",
  "lesson": "7.1"
 },
 {
  "slug": "seller-of-squares",
  "title": "Trading more often makes the loss certain",
  "line": "A thousand hedged traders close in on one result, and it is not zero.",
  "lesson": "7.1"
 },
 {
  "slug": "decide-then-move",
  "title": "Decide first, then the price moves",
  "line": "One rule for holding grain, read in the evening, halfway and in the morning. It earns minus 5, 4.5 and 14.",
  "lesson": "7.2"
 },
 {
  "slug": "left-middle-right",
  "title": "Left, middle, right",
  "line": "Thousands of thin bars under a Brownian path. Where each bar reads its height still changes the total.",
  "lesson": "7.2"
 },
 {
  "slug": "steps-close-in",
  "title": "Steps that close in on a strategy",
  "line": "A staircase of positions hugs the wish more and more tightly, and the gains follow.",
  "lesson": "7.2"
 },
 {
  "slug": "any-rule-zero",
  "title": "Any rule, average zero",
  "line": "Change the rule and the fan of gains changes its width and shape. Its average stays where it is.",
  "lesson": "7.3"
 },
 {
  "slug": "what-survives",
  "title": "What survives the average",
  "line": "Sixty-four products, averaged over more and more paths. Only the diagonal is left.",
  "lesson": "7.3"
 },
 {
  "slug": "always-wins-late",
  "title": "The rule that always wins in the end",
  "line": "Nearly eight traders in ten are up by one. The average of all is still zero, because of the others.",
  "lesson": "7.3"
 },
 {
  "slug": "wander-on-a-bend",
  "title": "Wandering on a bend",
  "line": "The wind speed has no direction. Its power has one, because the curve bends.",
  "lesson": "7.4"
 },
 {
  "slug": "same-gap-every-path",
  "title": "The same gap on every path",
  "line": "Stocks that end at 55 or at 190 leave the same gap between two ways of counting a gain.",
  "lesson": "7.4"
 },
 {
  "slug": "corner-that-remains",
  "title": "The corner that remains",
  "line": "Catch and price wander without a trend. Their product has one, because the two are linked.",
  "lesson": "7.5"
 },
 {
  "slug": "nine-products",
  "title": "Nine products of two small steps",
  "line": "Time and two random paths, multiplied with each other in every way. Four of the nine boxes keep something.",
  "lesson": "7.5"
 },
 {
  "slug": "three-pieces",
  "title": "Three pieces of one change",
  "line": "A stock returns to where it began. What time took from the option, the bend has given back.",
  "lesson": "7.5"
 },
 {
  "slug": "pond-and-stakes",
  "title": "The pond and the stakes",
  "line": "Good and bad weeks in equal number. Duckweed grows on average, and stakes of the same size do not.",
  "lesson": "7.6"
 },
 {
  "slug": "smooth-noise",
  "title": "Noise that is smooth but very fast",
  "line": "Two ways to follow the same noise, both finer and finer. They settle on two different answers.",
  "lesson": "7.6"
 },
 {
  "slug": "better-scheme",
  "title": "The better scheme is further off",
  "line": "A scheme that is excellent for smooth equations adds eight per cent a year to an average price. More steps do not help.",
  "lesson": "7.6"
 },
 {
  "slug": "change-the-moves",
  "title": "Change the moves by a rule",
  "line": "Flip the moves of a Brownian path by a rule and it stays Brownian. Pause them, and it does not, although mean and variance still agree.",
  "lesson": "7.7"
 },
 {
  "slug": "double-until-the-hour",
  "title": "Double or nothing until the hour",
  "line": "Infinitely many fair rounds in one hour. After each round the average is 100, and when the hour is over it is 0.",
  "lesson": "7.7"
 },
 {
  "slug": "average-that-leaks",
  "title": "The average that leaks away",
  "line": "Every move is fair, and after a while a third of the average is gone. Freeze the highest paths, and you find it again.",
  "lesson": "7.7"
 },
 {
  "slug": "paths-never-move",
  "title": "The paths never move",
  "line": "Weights come on, low paths grow bright, high ones fade, and the average line tilts until the drift is gone.",
  "lesson": "7.8"
 },
 {
  "slug": "two-worlds-part",
  "title": "How long until the two worlds part?",
  "line": "One world has a drift and the other has none. Watching a single path, it takes a lifetime to tell which one you are in.",
  "lesson": "7.8"
 },
 {
  "slug": "variance-counted-twice",
  "title": "One variance for each path, two averages",
  "line": "Both worlds agree on the variance of every single year, and still expect different variances.",
  "lesson": "7.8"
 },
 {
  "slug": "bets-copy-a-series",
  "title": "A promise about a series, kept with bets on single games",
  "line": "You owe 100 or are owed 100 when the series ends. Bets on single games get you there after every possible course.",
  "lesson": "7.9"
 },
 {
  "slug": "payoffs-climb-the-line",
  "title": "Every payoff climbs onto the line",
  "line": "Four hundred paths, one trading rule. During the year each dot finds the place where the rule has earned what the contract pays.",
  "lesson": "7.9"
 },
 {
  "slug": "one-asset-is-not-enough",
  "title": "What one asset cannot copy",
  "line": "A second source of chance leaves a cloud that no trading closes. Jumps leave parallel lines.",
  "lesson": "7.9"
 },
 {
  "slug": "herd-follows-a-rule",
  "title": "A herd that follows a rule",
  "line": "The rule knows only how many deer there are today. A push and some luck, step after step, make a path.",
  "lesson": "8.1"
 },
 {
  "slug": "same-noise-finer-steps",
  "title": "The same noise, read more and more finely",
  "line": "One rule settles on one path. For the other, the distance settles and the side of the street never does.",
  "lesson": "8.1"
 },
 {
  "slug": "path-leaves-the-page",
  "title": "A path that leaves the page",
  "line": "A rule that pushes harder the higher it gets. Some paths are at infinity before the year is over.",
  "lesson": "8.1"
 },
 {
  "slug": "volatility-drag",
  "title": "Volatility drag",
  "line": "A thousand owners of shares that all grow 8% a year on average. The average owner more than doubles the money, and the middle owner gets nothing.",
  "lesson": "8.2"
 },
 {
  "slug": "share-the-bees",
  "title": "Ten beekeepers share",
  "line": "Alone, most of them lose most of their bees. If they share every autumn, all of them grow.",
  "lesson": "8.2"
 },
 {
  "slug": "one-long-step",
  "title": "One long step, or many short ones",
  "line": "The exact recipe lands in the right place with a single step of ten years. Small percentage steps need patience.",
  "lesson": "8.2"
 },
 {
  "slug": "mean-reversion",
  "title": "Mean reversion",
  "line": "A ball between two springs is pulled away and let go. It comes back, and then it keeps trembling, always equally wide.",
  "lesson": "8.3"
 },
 {
  "slug": "same-width-other-speed",
  "title": "Equally wide, not equally fast",
  "line": "Two gaps stand at the same height above their level. One trade is over in weeks, the other in years.",
  "lesson": "8.3"
 },
 {
  "slug": "speed-from-one-year",
  "title": "A half-life from one year of data",
  "line": "Hundreds of people measure how fast a gap closes. Even a gap that never closes gets a half-life.",
  "lesson": "8.3"
 },
 {
  "slug": "luck-with-the-root",
  "title": "Few members, little luck",
  "line": "A small running club and a large one grow and shrink. Chance shakes the large one more, but far less than its size suggests.",
  "lesson": "8.4"
 },
 {
  "slug": "does-it-touch-zero",
  "title": "Does it ever touch zero?",
  "line": "Four hundred variances wander above zero. Change the size of the luck, and at one exact value they stop touching the ground.",
  "lesson": "8.4"
 },
 {
  "slug": "root-of-a-negative",
  "title": "The root of a negative number",
  "line": "A computer walks in steps and lands below zero. Three repairs, and only one of them keeps the average right.",
  "lesson": "8.4"
 },
 {
  "slug": "cloud-becomes-density",
  "title": "A cloud of particles becomes a density",
  "line": "A thousand marbles jump about in a shaken tray. An equation that knows no marble draws the shape of their heap.",
  "lesson": "8.5"
 },
 {
  "slug": "calm-half-fills-up",
  "title": "Where the steps are small, people pile up",
  "line": "Nobody is pushed anywhere, and still one half of the hall fills and the other half empties.",
  "lesson": "8.5"
 },
 {
  "slug": "same-chance-two-ways",
  "title": "One chance, found two ways",
  "line": "An area on the left, a height on the right. One belongs to a single start, the other to a single question.",
  "lesson": "8.5"
 },
 {
  "slug": "average-flies-back",
  "title": "Paths fly out, their average flies back",
  "line": "Pick a point, send paths to the end, bring back the average. Do it sixty times, and a surface appears.",
  "lesson": "8.6"
 },
 {
  "slug": "melt-or-steal",
  "title": "Ice that melts, trays that are stolen",
  "line": "In one market the sun takes a little from every tray. In the other a thief takes whole trays. The same amount of ice arrives.",
  "lesson": "8.6"
 },
 {
  "slug": "which-solution",
  "title": "Two solutions, one average",
  "line": "Two curves solve one equation and end in the same place. The paths know only one of them.",
  "lesson": "8.6"
 },
 {
  "slug": "three-copies-one-noise",
  "title": "Three copies of one path",
  "line": "The exact path, Euler's copy and Milstein's copy get the same luck. Beside them the misses line up, each on its own slope.",
  "lesson": "8.7"
 },
 {
  "slug": "copy-or-crowd",
  "title": "The copy and the crowd",
  "line": "Each path of a simulation may be wrong while their average is right. Replace the luck by coin flips, and it becomes extreme.",
  "lesson": "8.7"
 },
 {
  "slug": "spend-the-budget",
  "title": "Fine steps or many paths?",
  "line": "Forty desks get the same number of random numbers to spend. Both the careful ones and the hasty ones do badly.",
  "lesson": "8.7"
 },
 {
  "slug": "jumps",
  "title": "Jumps",
  "line": "Drops fall onto a wandering price and throw it to another level. The tails of its monthly returns grow fat.",
  "lesson": "8.8"
 },
 {
  "slug": "rent-against-gifts",
  "title": "Rent against gifts",
  "line": "A street musician pays by the hour and is paid by surprise. One rent makes it a fair game, from every moment on.",
  "lesson": "8.8"
 },
 {
  "slug": "tangent-misses-the-jump",
  "title": "The tangent misses the jump",
  "line": "An option is hedged perfectly against small moves. Then the share jumps, and the curve leaves its tangent behind.",
  "lesson": "8.8"
 },
 {
  "slug": "aim-beside-the-mark",
  "title": "Aim beside the mark",
  "line": "Thirty drones come down in gusty wind. The best rule for steering them does not even try to hit the mark.",
  "lesson": "8.9"
 },
 {
  "slug": "level-that-fits",
  "title": "The level that fits",
  "line": "Slide the price at which you act. At the best one the value touches the payoff without a corner.",
  "lesson": "8.9"
 },
 {
  "slug": "more-years-to-wait",
  "title": "More years to wait",
  "line": "The value of a put grows with the years, and the price at which one should act falls. Both come to rest.",
  "lesson": "8.9"
 },
 {
  "slug": "first-in-line",
  "title": "Orders meet in a queue",
  "line": "Orders arrive, wait in line and trade. The last price is only the last place where two of them met.",
  "lesson": "9.1"
 },
 {
  "slug": "walk-the-book",
  "title": "Buy, and sell again a second later",
  "line": "A large order eats its way through the queue, and the area between two staircases is what it cost.",
  "lesson": "9.1"
 },
 {
  "slug": "clearing-house",
  "title": "From a web of debts to one payment each",
  "line": "Sixty debts between eight banks collapse into one line for each bank.",
  "lesson": "9.1"
 },
 {
  "slug": "back-to-today",
  "title": "Bring the money back to today",
  "line": "Payments slide back along a time line and shrink on the way. What arrives is the price.",
  "lesson": "9.2"
 },
 {
  "slug": "bond-seesaw",
  "title": "Rates up, prices down",
  "line": "Three bonds, one interest rate. The longer the bond, the harder it falls.",
  "lesson": "9.2"
 },
 {
  "slug": "pull-to-par",
  "title": "Certain at the end, uncertain on the way",
  "line": "Sixty futures of the interest rate spread the price of a safe bond apart, and the last payment brings them together.",
  "lesson": "9.2"
 },
 {
  "slug": "harvest-day",
  "title": "The price drops, the owner does not",
  "line": "Once a year the price of a share jumps down, and its owner loses nothing. The number of shares climbs like a staircase.",
  "lesson": "9.3"
 },
 {
  "slug": "index-weights",
  "title": "Adding up an index",
  "line": "Five of six companies rise and the index falls. Width times height shows why.",
  "lesson": "9.3"
 },
 {
  "slug": "two-currencies",
  "title": "Two prices at once",
  "line": "A foreign share is a rectangle: its price abroad times the exchange rate. Both sides wander.",
  "lesson": "9.3"
 },
 {
  "slug": "cash-and-carry",
  "title": "Sell later, buy now",
  "line": "Two positions that swing wildly, and a sum that hardly moves. That sum fixes the forward price.",
  "lesson": "9.4"
 },
 {
  "slug": "daily-settlement",
  "title": "Paid every evening",
  "line": "Sixty days in the account of somebody who bought a future. They are right at the end, and it may not help.",
  "lesson": "9.4"
 },
 {
  "slug": "closing-gap",
  "title": "The gap closes on the last day",
  "line": "An index drops on dividend days and its future does not. On the last day they are the same number.",
  "lesson": "9.4"
 },
 {
  "slug": "right-or-duty",
  "title": "The same price, with and without the duty",
  "line": "Twelve hundred possible years fall on two contracts. One takes them all, the other only the good ones.",
  "lesson": "9.5"
 },
 {
  "slug": "option-melts",
  "title": "How an option melts",
  "line": "The value curve sinks onto the payoff as time runs out. For one kind of put it starts out below.",
  "lesson": "9.5"
 },
 {
  "slug": "strike-distance",
  "title": "A strike that runs away",
  "line": "The strike does not move, and with every week it is further out of reach.",
  "lesson": "9.5"
 },
 {
  "slug": "stack-the-legs",
  "title": "Stack the legs",
  "line": "Add simple options one on top of another, and a V, a step, a tent or a ramp appears.",
  "lesson": "9.6"
 },
 {
  "slug": "fair-straddle",
  "title": "A fair price, and most buyers lose",
  "line": "Hundreds of futures of the same bet. The average is zero, and more than half of the buyers lose.",
  "lesson": "9.6"
 },
 {
  "slug": "bend-the-line",
  "title": "Bend a line into any shape",
  "line": "Each call bends a straight line at its strike. A few of them build a bank's product, many of them a curve.",
  "lesson": "9.6"
 },
 {
  "slug": "two-baskets",
  "title": "Two baskets, one content",
  "line": "A coin you may return, and money that may buy a coin. Their parts change every week, their totals never differ.",
  "lesson": "9.7"
 },
 {
  "slug": "same-profit",
  "title": "The same profit in every future",
  "line": "Seventy futures of a share, and one trade that ends at the same height in all of them.",
  "lesson": "9.7"
 },
 {
  "slug": "gaps-tell",
  "title": "The gaps tell you what is wrong",
  "line": "An old price, a wrong rate, a forgotten dividend and a spread each leave their own pattern.",
  "lesson": "9.7"
 },
 {
  "slug": "loan-with-a-swap",
  "title": "A loan that moves, and a swap that steadies it",
  "line": "The interest on the loan changes every year. With the swap beside it, the yearly bill does not.",
  "lesson": "9.8"
 },
 {
  "slug": "level-that-balances",
  "title": "The level that balances",
  "line": "Slide a fixed rate through the stairs of the forward rates until the two shaded areas are equal.",
  "lesson": "9.8"
 },
 {
  "slug": "zero-on-day-one",
  "title": "Zero on the first day only",
  "line": "Every forward rate comes true, and still the swap is worth money after the first payment.",
  "lesson": "9.8"
 },
 {
  "slug": "build-the-copy",
  "title": "Two outcomes, one line",
  "line": "Tilt a line until its slope is right, slide it until its height is right, and you have built an option.",
  "lesson": "10.1"
 },
 {
  "slug": "sold-and-covered",
  "title": "One hundred calls, sold with and without the copy",
  "line": "One seller is made and ruined by the share. The other earns the same in every year.",
  "lesson": "10.1"
 },
 {
  "slug": "third-outcome",
  "title": "A third outcome",
  "line": "A line cannot pass through three points that are not in line, and one price becomes a range.",
  "lesson": "10.1"
 },
 {
  "slug": "shift-the-weights",
  "title": "Shift the weights until nothing is better than the bank",
  "line": "Share, call, put and bank earn very different averages, until one set of weights makes them all equal.",
  "lesson": "10.2"
 },
 {
  "slug": "two-jobs",
  "title": "Two jobs, two numbers",
  "line": "Forecast with the pricing weight and you are wrong. Price with the real chance and you are robbed.",
  "lesson": "10.2"
 },
 {
  "slug": "reweigh-real-years",
  "title": "Real years, corrected weights",
  "line": "The same draws from the real world give an average payoff or a price, depending on what each one counts.",
  "lesson": "10.2"
 },
 {
  "slug": "tree-folds-back",
  "title": "The tree folds back",
  "line": "Share prices grow to the right. Values come back from the last day, pair by pair, until one number is left.",
  "lesson": "10.3"
 },
 {
  "slug": "along-a-path",
  "title": "Follow the hedge along one path",
  "line": "Buy after a rise, sell after a fall, and arrive with exactly what the call pays. All eight times.",
  "lesson": "10.3"
 },
 {
  "slug": "size-not-chance",
  "title": "The chance does not matter, the size does",
  "line": "Ninety years of a hedged seller. Change how often the share rises, then change how far it moves.",
  "lesson": "10.3"
 },
 {
  "slug": "miss-the-corner",
  "title": "A line that must miss a corner",
  "line": "All trades lie on one line. When it enters the corner without losses, a weight turns negative.",
  "lesson": "10.4"
 },
 {
  "slug": "weights-in-a-triangle",
  "title": "All weights in one triangle",
  "line": "The share leaves a whole line of weights. A second option leaves one point, or none.",
  "lesson": "10.4"
 },
 {
  "slug": "every-quote",
  "title": "Every quote rules out some worlds",
  "line": "Six quotes squeeze the range of a seventh price from 30 down to 2.5, and not to zero.",
  "lesson": "10.4"
 },
 {
  "slug": "now-or-later",
  "title": "Use it now, or wait?",
  "line": "Fold a tree back and take the larger of two numbers at each node. Three nodes of the put say: now.",
  "lesson": "10.5"
 },
 {
  "slug": "payoff-or-wait",
  "title": "The payoff now against a promise for later",
  "line": "The value of a waiting call never sinks below its payoff. That of a waiting put does.",
  "lesson": "10.5"
 },
 {
  "slug": "where-to-stop",
  "title": "Where to stop",
  "line": "Forty paths and one line. Touch it, and take the money. The best line rises as time runs out.",
  "lesson": "10.5"
 },
 {
  "slug": "the-right-step",
  "title": "How large must a short step be?",
  "line": "Let the moves shrink like the root of the step, and the tree fills a bell. Any other rule ends in a spike or in chaos.",
  "lesson": "10.6"
 },
 {
  "slug": "corner-between-nodes",
  "title": "The corner between two nodes",
  "line": "A tree sees the payoff only at its nodes. Where the corner falls between them decides whether the price is too high or too low.",
  "lesson": "10.6"
 },
 {
  "slug": "better-steps",
  "title": "More steps, or better steps",
  "line": "With strike and share at 100, the plain tree needs 2,000 steps for an error of 0.001. Two smoothed trees with 24 and 48 steps do it too.",
  "lesson": "10.6"
 },
 {
  "slug": "plate-in-the-lift",
  "title": "The plate in the lift",
  "line": "Two false assumptions about eight people. One changes nothing, the other stops the lift.",
  "lesson": "11.1"
 },
 {
  "slug": "which-is-the-model",
  "title": "Which of these is the model?",
  "line": "Three shares with the same volatility. The price chart hides the difference and the daily moves show it.",
  "lesson": "11.1"
 },
 {
  "slug": "one-broken-assumption",
  "title": "Break one assumption at a time",
  "line": "Three hundred sellers trust the model while one line of it is false. Some errors are free and some are not.",
  "lesson": "11.1"
 },
 {
  "slug": "rain-cancels",
  "title": "Buy gas plants until the rain does not matter",
  "line": "A hydro plant likes rain and a gas plant does not. At the right ratio the income is certain, and the price follows.",
  "lesson": "11.2"
 },
 {
  "slug": "swap-adds-nothing",
  "title": "A swap adds nothing",
  "line": "Shares and loan grow and shrink together. What is left moves only when the price does.",
  "lesson": "11.2"
 },
 {
  "slug": "bend-against-clock",
  "title": "The bend against the clock",
  "line": "Each day a dot lands on a cup that sinks. Over many days, what the bend earns and what the clock takes come out even.",
  "lesson": "11.2"
 },
 {
  "slug": "tailwind-rides",
  "title": "Two ways to take out the wind",
  "line": "Move every ride by two minutes, or leave the rides alone and count them differently. The answer is the same.",
  "lesson": "11.3"
 },
 {
  "slug": "weigh-the-futures",
  "title": "A thousand years of the real world, weighed",
  "line": "The weights change from week to week, and the average of a fast-growing share runs along the line of the bank.",
  "lesson": "11.3"
 },
 {
  "slug": "slide-the-bell",
  "title": "The bell that slides",
  "line": "Count each future by the share price it brings, and the bell moves. That is why the formula has two different numbers.",
  "lesson": "11.3"
 },
 {
  "slug": "ink-in-a-river",
  "title": "Ink in a river, seen from a bridge and from a boat",
  "line": "From the bridge the ink drifts, spreads and fades. From a boat it only spreads, if you count the faded part.",
  "lesson": "11.4"
 },
 {
  "slug": "four-changes",
  "title": "Four changes, and what is left",
  "line": "Price curves change their coordinates one step at a time, until they lie on the solution of the heat equation.",
  "lesson": "11.4"
 },
 {
  "slug": "payoff-melts-back",
  "title": "A payoff melts back through time",
  "line": "The payoff stands at the back as a sharp tent. The surface grows towards you, and the tent melts.",
  "lesson": "11.4"
 },
 {
  "slug": "ships-and-cargo",
  "title": "Counting ships, counting cargo",
  "line": "4 of 10 ships are large, and they bring 73% of the cargo. The two numbers in the formula differ for the same reason.",
  "lesson": "11.5"
 },
 {
  "slug": "hundred-futures",
  "title": "One hundred futures of a share",
  "line": "Sort a hundred futures by height and count those above the strike, once by number and once by share price.",
  "lesson": "11.5"
 },
 {
  "slug": "delta-and-chance-part-ways",
  "title": "Delta and chance part ways",
  "line": "For a long expiry and a high volatility, the delta climbs to one while the chance of ending above the strike falls.",
  "lesson": "11.5"
 },
 {
  "slug": "one-appointment",
  "title": "Two prices with one appointment",
  "line": "A share falls on every dividend day. Its forward price knew the days long ago, and the two meet at expiry.",
  "lesson": "11.6"
 },
 {
  "slug": "three-markets-one-curve",
  "title": "Three markets, one curve",
  "line": "Three calls with three prices. Change the axis from today's price to the forward price, and one curve is left.",
  "lesson": "11.6"
 },
 {
  "slug": "price-passes-zero",
  "title": "A price that may pass zero",
  "line": "Two models agree on one call. One of them lets a price difference fall below zero, and the other never does.",
  "lesson": "11.6"
 },
 {
  "slug": "fair-in-which-unit",
  "title": "Fair in which unit?",
  "line": "One share, counted in money and counted in another share. Each unit needs its own weights to look like a fair game.",
  "lesson": "11.7"
 },
 {
  "slug": "volatility-triangle",
  "title": "The triangle of volatilities",
  "line": "Two volatilities are two sides, and the correlation is the angle. The third side prices the right to swap.",
  "lesson": "11.7"
 },
 {
  "slug": "two-units-one-price",
  "title": "Two units, one price",
  "line": "A thousand futures counted in money, a thousand counted in shares. Turn the interest rate, and the price does not move.",
  "lesson": "11.7"
 },
 {
  "slug": "one-formula-two-planes",
  "title": "Two planes, one wrong formula",
  "line": "Both instruments are wrong by more than 400 metres. The planes are safe from each other, and not from the mountain.",
  "lesson": "11.8"
 },
 {
  "slug": "ledger-of-a-seller",
  "title": "The seller's ledger",
  "line": "A share breaks three rules of the formula. Watch each broken rule write its own line into the account.",
  "lesson": "11.8"
 },
 {
  "slug": "wrong-formula-right-price",
  "title": "One number for each strike",
  "line": "Give every strike its own volatility, and the wrong formula reproduces every price. What is left over is a curve.",
  "lesson": "11.8"
 },
 {
  "slug": "next-hundred",
  "title": "How much of the next hundred is yours?",
  "line": "The amount to put aside for tax changes gently in January and jumps in December, if the year is still open.",
  "lesson": "12.1"
 },
 {
  "slug": "gamma-ridge",
  "title": "A hill turns into a ridge",
  "line": "The gamma of an option over price and time. As expiry comes closer, a low hill draws together and rises at the strike.",
  "lesson": "12.1"
 },
 {
  "slug": "two-hedgers",
  "title": "Two hedgers, one share",
  "line": "Same share, same strike, two expiries. In the last days one of the hedges runs back and forth between 100 shares and 900.",
  "lesson": "12.1"
 },
 {
  "slug": "soup-and-ice",
  "title": "Soup on cold days, ice on hot ones",
  "line": "A stall pays rent every day and earns on strange days only. It loses on 68 days out of 100, and the year is fair.",
  "lesson": "12.2"
 },
 {
  "slug": "mirror-of-the-bend",
  "title": "The mirror of the bend",
  "line": "What the clock takes is the bend, turned upside down. Interest bends the mirror, and some puts gain by waiting.",
  "lesson": "12.2"
 },
 {
  "slug": "twelve-rents-or-one",
  "title": "Twelve rents or one",
  "line": "One seller collects 16 in a year, the other 55. After the hedge both have nothing on average, and one of them swings three times as much.",
  "lesson": "12.2"
 },
 {
  "slug": "gust-and-compass",
  "title": "One gust, or a compass that is off",
  "line": "A gust pushes a boat once. A wrong compass pushes it on every kilometre that is left. Which one matters depends on the way to go.",
  "lesson": "12.3"
 },
 {
  "slug": "two-hills",
  "title": "Two hills that move against each other",
  "line": "As expiry comes closer the hill of the gamma grows, and the hill of the vega sinks into the ground.",
  "lesson": "12.3"
 },
 {
  "slug": "same-vega-other-gamma",
  "title": "The same vega and twelve times the gamma",
  "line": "A book with a vega of zero looks safe on one screen. The other screen shows what the hedge has brought in.",
  "lesson": "12.3"
 },
 {
  "slug": "deltas-lean-to-the-middle",
  "title": "Deltas that lean to the middle",
  "line": "Nobody touches the share. Only the volatility goes up, and every hedge is wrong. In which direction?",
  "lesson": "12.4"
 },
 {
  "slug": "hole-between-two-greeks",
  "title": "A hole between two Greeks",
  "line": "A position with no delta, no gamma and no vega. The share moves: nearly nothing. The volatility moves: nothing. Then both move.",
  "lesson": "12.4"
 },
 {
  "slug": "hedge-over-the-weekend",
  "title": "The hedge over the weekend",
  "line": "The share closes at 100 on Friday and opens at 100 on Monday. How many of your 2,525 shares do you still need?",
  "lesson": "12.4"
 },
 {
  "slug": "one-look-or-each-box",
  "title": "One look, or each box",
  "line": "Guess the weight of a household at a glance or box by box. Each guess is just as bad, and the total is ten times better.",
  "lesson": "12.5"
 },
 {
  "slug": "hedge-by-hand",
  "title": "Hedge by hand",
  "line": "You have sold a hundred calls. Choose your shares four times a year, then see what the rule would have done.",
  "lesson": "12.5"
 },
 {
  "slug": "fees-against-error",
  "title": "Fees against error",
  "line": "Trade often and the fees eat you. Trade rarely and the error does. Between them lies a wide, flat valley.",
  "lesson": "12.5"
 },
 {
  "slug": "sun-and-shade",
  "title": "The same sun, two results",
  "line": "Two solar panels, one sky, and exactly as much sun as the forecast said. What is left for the two owners?",
  "lesson": "12.6"
 },
 {
  "slug": "same-volatility-other-result",
  "title": "Sixty years with the same volatility",
  "line": "Every share moves with exactly 25%, and every option was paid for at 20%. Do all buyers earn the same?",
  "lesson": "12.6"
 },
 {
  "slug": "which-volatility-to-hedge-with",
  "title": "Which volatility goes into the delta?",
  "line": "The volatility you paid, the one that comes, or your own forecast: watch what each does to forty buyers.",
  "lesson": "12.6"
 },
 {
  "slug": "zero-made-of-large-numbers",
  "title": "A zero made of large numbers",
  "line": "The report says gamma 0. The share takes a walk, and the zero does not come along.",
  "lesson": "12.7"
 },
 {
  "slug": "map-of-bad-days",
  "title": "A map of bad days",
  "line": "Twenty-eight days that might come, and what each of them costs. The Greeks draw one map, the prices another.",
  "lesson": "12.7"
 },
 {
  "slug": "hedge-that-is-never-finished",
  "title": "A hedge that is never finished",
  "line": "A thousand sold calls, and a price on the last day that will not leave the strike.",
  "lesson": "12.7"
 },
 {
  "slug": "last-day-at-the-strike",
  "title": "The last day at the strike",
  "line": "One trading day, one strike, and a hedge that trades more shares with every hour.",
  "lesson": "13.1"
 },
 {
  "slug": "cliff-out-of-a-slope",
  "title": "A curve that wants to be a cliff",
  "line": "The value steepens as time runs out. Its slope becomes a spike with the same area.",
  "lesson": "13.1"
 },
 {
  "slug": "who-gets-the-extra",
  "title": "Who gets the extra money?",
  "line": "A cover that pays a little too much costs more. Now and then the difference comes back.",
  "lesson": "13.1"
 },
 {
  "slug": "killed-on-the-way",
  "title": "Killed on the way",
  "line": "More than half of all paths kill the call. Most of them would have paid nothing anyway.",
  "lesson": "13.2"
 },
 {
  "slug": "twin-behind-the-barrier",
  "title": "The twin behind the barrier",
  "line": "Each path that touches the level has a twin from the other side. Take the twins away, and the survivors are left.",
  "lesson": "13.2"
 },
 {
  "slug": "two-legs-meet",
  "title": "Two legs that meet at the barrier",
  "line": "A call and some puts are worth the same at the moment of the touch, so the hedge can be closed for nothing.",
  "lesson": "13.2"
 },
 {
  "slug": "average-swings-less",
  "title": "The average swings less than the price",
  "line": "Twelve month-end prices, one average. It moves three fifths as far as the last price.",
  "lesson": "13.3"
 },
 {
  "slug": "months-that-count",
  "title": "How many months count?",
  "line": "The first move of the year is in every price of the average, the last one in only one.",
  "lesson": "13.3"
 },
 {
  "slug": "hedge-falls-asleep",
  "title": "A hedge that falls asleep",
  "line": "Near the end the ordinary call must be hedged harder and harder. The average call hardly at all.",
  "lesson": "13.3"
 },
 {
  "slug": "best-price-in-hindsight",
  "title": "The best price in hindsight",
  "line": "Buy at the lowest price of the year, chosen when the year is over. What is that worth today?",
  "lesson": "13.4"
 },
 {
  "slug": "same-today-different-tomorrow",
  "title": "Same today, different tomorrow",
  "line": "Two worlds agree on every option that trades today. They disagree on an option that starts in a year.",
  "lesson": "13.4"
 },
 {
  "slug": "cap-hides-the-volatility",
  "title": "A cap hides the volatility",
  "line": "A capped rise hardly cares how high the volatility is. It cares a lot about the slope of the smile.",
  "lesson": "13.4"
 },
 {
  "slug": "cable-over-a-hill",
  "title": "A cable pulled tight over a hill",
  "line": "It finds on its own where to leave the ground, and it leaves without a corner.",
  "lesson": "13.5"
 },
 {
  "slug": "one-of-two-is-zero",
  "title": "One of the two is always zero",
  "line": "Value above payoff, or a cost of waiting: never both. The line runs between them, backward from the last minute.",
  "lesson": "13.5"
 },
 {
  "slug": "interest-below-the-line",
  "title": "Interest lost below the line",
  "line": "What the right to act early is worth, collected day by day where a path is below the line.",
  "lesson": "13.5"
 },
 {
  "slug": "turn-the-cloud",
  "title": "Turn the cloud",
  "line": "One number turns a cloud of futures. The option on the average gains, the right to exchange loses.",
  "lesson": "13.6"
 },
 {
  "slug": "leak-at-the-counter",
  "title": "The leak at the exchange counter",
  "line": "Each day a tiny product of two moves. After a year it is one percent, almost for certain.",
  "lesson": "13.6"
 },
 {
  "slug": "count-each-future-at-home",
  "title": "Count each future at home",
  "line": "No dot moves. Only the weights change, and the average share price goes from 103 to 104.",
  "lesson": "13.6"
 },
 {
  "slug": "fair-quote-wrong-month",
  "title": "The right quote, the wrong month",
  "line": "The option is priced perfectly, and the month that follows still disagrees by three points.",
  "lesson": "14.1"
 },
 {
  "slug": "four-prices-one-scale",
  "title": "Four prices on one scale",
  "line": "Each price runs into the curve of its own option and drops onto the volatility axis. The order changes.",
  "lesson": "14.1"
 },
 {
  "slug": "windows-that-overlap",
  "title": "Neighbours share their days",
  "line": "A year of daily gaps between quoted and measured volatility holds only about twelve separate numbers.",
  "lesson": "14.1"
 },
 {
  "slug": "one-tick-other-axis",
  "title": "One tick, seen from the other axis",
  "line": "The same step in price is a hairline of volatility at the forward and a whole range of it far away.",
  "lesson": "14.2"
 },
 {
  "slug": "quotes-out-of-reach",
  "title": "Two quotes that no volatility reaches",
  "line": "A line of prices rises from the floor to the cap and touches each possible quote exactly once.",
  "lesson": "14.2"
 },
 {
  "slug": "solver-on-trial",
  "title": "Three hundred contracts, one solver",
  "line": "A solver without protection is tried on a whole market. The map shows where it is thrown out and where it creeps.",
  "lesson": "14.2"
 },
 {
  "slug": "one-market-four-rulers",
  "title": "One market, four rulers",
  "line": "Three smiles slide from one axis to the next. The heights never change, and the steepest becomes the flattest.",
  "lesson": "14.3"
 },
 {
  "slug": "jumps-or-random-volatility",
  "title": "Two causes, one approaching expiry",
  "line": "Two smiles that look alike at three months part ways as the calendar runs down.",
  "lesson": "14.3"
 },
 {
  "slug": "nothing-happened-here",
  "title": "Nothing happened here",
  "line": "A market stands still for five months, and the chart of its nearest expiry shows five crises.",
  "lesson": "14.3"
 },
 {
  "slug": "every-curve-fits",
  "title": "All of these curves fit",
  "line": "More than a hundred curves pass the same eight quotes and part where there are none. Most of them give away free money.",
  "lesson": "14.4"
 },
 {
  "slug": "five-numbers-test-line",
  "title": "Five numbers and a test line",
  "line": "Each number of an SVI curve changes its shape in its own way. A second line shows at once when free money appears.",
  "lesson": "14.4"
 },
 {
  "slug": "more-time-costs-less",
  "title": "When more time costs less",
  "line": "A surface of total variance sinks at its far edge until 60 days of insurance cost less than the first 30.",
  "lesson": "14.4"
 },
 {
  "slug": "calls-build-a-distribution",
  "title": "Three neighbouring calls build a distribution",
  "line": "The slope of a line of call prices is a chance, and its bend is a density. Bars from three prices each draw it.",
  "lesson": "14.5"
 },
 {
  "slug": "small-errors-large-errors",
  "title": "Small errors in prices, large errors in chances",
  "line": "Errors that nobody can see in the prices turn the density into noise. Strikes that lie closer make it worse.",
  "lesson": "14.5"
 },
 {
  "slug": "whose-probability",
  "title": "Whose probability is it?",
  "line": "Two worlds with the same option prices and different chances of a crash.",
  "lesson": "14.5"
 },
 {
  "slug": "average-on-the-way-down",
  "title": "An average over the way down",
  "line": "The quote at 90 is an average over all places between 100 and 90. The place itself is much louder.",
  "lesson": "14.6"
 },
 {
  "slug": "closer-strikes-worse-answer",
  "title": "Closer strikes, worse answer",
  "line": "Prices that look perfect. One rounding to a tick, and half of the volatilities do not exist.",
  "lesson": "14.6"
 },
 {
  "slug": "smile-that-melts",
  "title": "The smile that melts",
  "line": "One model fits every option of today. Then watch what it says about the smile of next year.",
  "lesson": "14.6"
 },
 {
  "slug": "cloud-that-leans",
  "title": "The cloud that leans",
  "line": "Nine hundred futures of price and volatility. Give the two a correlation, and the smile tilts with the cloud.",
  "lesson": "14.7"
 },
 {
  "slug": "five-knobs",
  "title": "Five knobs on one sheet",
  "line": "Today, the usual level, the speed, the luck and the correlation. See which knob moves which part of the surface.",
  "lesson": "14.7"
 },
 {
  "slug": "twins-for-three-months",
  "title": "Twins for three months",
  "line": "One share jumps, the other has a restless volatility. Their smiles agree for three months and part in the last week.",
  "lesson": "14.7"
 },
 {
  "slug": "four-numbers-one-smile",
  "title": "Four numbers, one smile",
  "line": "Turn one knob at a time and watch what it does to the smile, and to the law behind it.",
  "lesson": "14.8"
 },
 {
  "slug": "same-smile-other-habits",
  "title": "The same smile today, another one tomorrow",
  "line": "Two models agree on every price. Then the forward price starts to walk.",
  "lesson": "14.8"
 },
 {
  "slug": "fewer-than-nobody",
  "title": "A chance that falls when the line rises",
  "line": "How likely is a rate below 0.5% in ten years? A famous formula gives an answer that cannot be.",
  "lesson": "14.8"
 },
 {
  "slug": "thrown-ones-stay",
  "title": "The cloud shrinks, the thrown ones stay",
  "line": "The last weeks of an option, with two thousand futures. The bell closes, and the shares that jumped stay out.",
  "lesson": "14.9"
 },
 {
  "slug": "sheet-curls-up",
  "title": "A sheet that curls up at the front",
  "line": "Implied volatilities over strikes and expiries. Jumps lift the edge of the last weeks, and you can see which way they go.",
  "lesson": "14.9"
 },
 {
  "slug": "two-ways-to-fade",
  "title": "Two ways to fade",
  "line": "Price divided by time, on logarithmic axes. One line runs level into expiry, the other falls off the chart.",
  "lesson": "14.9"
 },
 {
  "slug": "a-row-of-lamps",
  "title": "One option lights one place",
  "line": "Add option after option, and watch the light become even. But how many do you need of each?",
  "lesson": "14.10"
 },
 {
  "slug": "squares-against-the-hedge",
  "title": "The squares, and the hedge that pays them",
  "line": "One share, one month, two running totals. Then one day goes wrong.",
  "lesson": "14.10"
 },
 {
  "slug": "index-from-a-price-list",
  "title": "A volatility index, strike by strike",
  "line": "Watch an index grow out of a price list, and see what happens when the list is short.",
  "lesson": "14.10"
 },
 {
  "slug": "one-day-and-a-hundred",
  "title": "One day and a hundred",
  "line": "Turn one number, and the same luck makes a calm hill or a nervous band. The number is a slope.",
  "lesson": "14.11"
 },
 {
  "slug": "smooth-but-badly-measured",
  "title": "Smooth, but badly measured",
  "line": "A volatility that is not rough at all, seen through a few returns a day. The estimate says: very rough.",
  "lesson": "14.11"
 },
 {
  "slug": "steeper-every-week",
  "title": "Steeper every week",
  "line": "The slope of the smile while expiry comes near: for an ordinary volatility, for a rough one, and for a rough one that ignores the price.",
  "lesson": "14.11"
 },
 {
  "slug": "busiest-minute",
  "title": "The busiest minute of the day",
  "line": "A guard counts once an hour and misses the peak. After 400 days the average is as wrong as after 40.",
  "lesson": "15.1"
 },
 {
  "slug": "price-of-an-average",
  "title": "A price for an average",
  "line": "Twelve month ends, one average, one payoff. Path by path a price without a formula closes in.",
  "lesson": "15.1"
 },
 {
  "slug": "one-budget-two-errors",
  "title": "One budget, two errors",
  "line": "More looks per path miss less and leave fewer paths. The best split makes both errors about equal.",
  "lesson": "15.1"
 },
 {
  "slug": "wool-from-sheep",
  "title": "What the sheep know about the wool",
  "line": "Five farms were too large. A known number of sheep repairs the estimate of the wool.",
  "lesson": "15.2"
 },
 {
  "slug": "path-and-mirror",
  "title": "Each path and its mirror image",
  "line": "For a call the luck of the two halves cancels. For a straddle it adds up.",
  "lesson": "15.2"
 },
 {
  "slug": "send-the-paths",
  "title": "Send the paths where the money is",
  "line": "Only 1.4% of the paths pay. Move the bell, weight the payoffs, and 101 times fewer paths will do.",
  "lesson": "15.2"
 },
 {
  "slug": "seed-for-every-plot",
  "title": "A seed for every plot",
  "line": "72 random seeds leave 26 of 72 plots empty. 72 Halton points leave none, unless the base is too large.",
  "lesson": "15.3"
 },
 {
  "slug": "even-points",
  "title": "Two ways to fill a line",
  "line": "The same number of points, a ninth of the error. And sixteen random shifts to find out how large it is.",
  "lesson": "15.3"
 },
 {
  "slug": "first-number-decides",
  "title": "The first number decides",
  "line": "Fix the end of the path first, then the middle, and 95% of the average's luck is settled.",
  "lesson": "15.3"
 },
 {
  "slug": "ten-seconds-late",
  "title": "Ten seconds late",
  "line": "On 179 of 180 days nothing changes. On one day the cable car is gone. The average is still exactly ten seconds.",
  "lesson": "15.4"
 },
 {
  "slug": "how-small-a-bump",
  "title": "How small may the bump be?",
  "line": "Two prices with luck of their own ruin a delta. The same luck twice repairs it, unless the payoff jumps.",
  "lesson": "15.4"
 },
 {
  "slug": "what-each-path-says",
  "title": "What each path says",
  "line": "One method asks the payoff for its slope, the other asks the density. For a bet only one of them gets an answer.",
  "lesson": "15.4"
 },
 {
  "slug": "evenings-from-a-notebook",
  "title": "Eight evenings from a notebook",
  "line": "A line through past days decides whether the shop stays open. It is a good rule, and wrong on two of eight days.",
  "lesson": "15.5"
 },
 {
  "slug": "learned-from-the-last-date",
  "title": "A rule learned from the last date",
  "line": "One curve per date, fitted to what waiting brought on each path. Only the place where it crosses the payoff counts.",
  "lesson": "15.5"
 },
 {
  "slug": "two-sides-of-the-truth",
  "title": "Two sides of the truth",
  "line": "With few paths the average price is too high on the paths that taught the rule, and too low on new ones.",
  "lesson": "15.5"
 },
 {
  "slug": "prices-on-a-ring-road",
  "title": "Prices on a ring road",
  "line": "Every station moves towards its neighbours. If all go a little too far, a zigzag takes over.",
  "lesson": "15.6"
 },
 {
  "slug": "one-step-on-every-wave",
  "title": "One step on every wave",
  "line": "What the scheme does to long and short waves. The shortest one decides whether the grid holds.",
  "lesson": "15.6"
 },
 {
  "slug": "one-grid-holds-one-breaks",
  "title": "One grid holds, one breaks",
  "line": "The same put on two grids, one with enough time steps and one with a few too few.",
  "lesson": "15.6"
 },
 {
  "slug": "medicine-in-long-steps",
  "title": "Medicine in long steps",
  "line": "The speed at the start of a step, at its end, or the average of both. Only one of them explodes.",
  "lesson": "15.7"
 },
 {
  "slug": "three-schemes-on-every-wave",
  "title": "Long steps on every wave",
  "line": "Two schemes that never explode. One of them forgets the zigzag, the other keeps it.",
  "lesson": "15.7"
 },
 {
  "slug": "the-kink-that-stays",
  "title": "The kink that stays",
  "line": "The price looks right, and gamma jumps from node to node. Four implicit half steps repair it.",
  "lesson": "15.7"
 },
 {
  "slug": "sweep-by-node",
  "title": "Sweep by sweep to the right value",
  "line": "Early exercise inside the time step, against the maximum taken afterwards.",
  "lesson": "15.7"
 },
 {
  "slug": "density-in-a-tub",
  "title": "A density in a tub",
  "line": "Standing waves between two walls add up to the density of a share. Move the walls, and see what the price loses.",
  "lesson": "15.8"
 },
 {
  "slug": "damped-price",
  "title": "A price that has to be damped",
  "line": "A call price does not die out for low strikes. A factor repairs that, until it lifts the other side.",
  "lesson": "15.8"
 },
 {
  "slug": "two-roads-one-price",
  "title": "Two roads to one price",
  "line": "Simulated futures and waves race to the same price. One road is a gentle slope, the other a cliff.",
  "lesson": "15.8"
 },
 {
  "slug": "line-on-a-pivot",
  "title": "A line on a pivot",
  "line": "Three bills fix the price of a usual job, and leave the fee open.",
  "lesson": "15.9"
 },
 {
  "slug": "valley-of-good-fits",
  "title": "The valley of good fits",
  "line": "The parameters wander far, and the fitted curve hardly moves.",
  "lesson": "15.9"
 },
 {
  "slug": "fit-with-a-memory",
  "title": "A fit with a memory",
  "line": "A penalty on change makes the pull calm, and late.",
  "lesson": "15.9"
 },
 {
  "slug": "trip-sheet-backwards",
  "title": "The trip sheet, read backwards",
  "line": "Six inputs, one price. Forwards, each walk gives one slope. Backwards, one walk gives all six.",
  "lesson": "15.10"
 },
 {
  "slug": "which-end-first",
  "title": "Which end first?",
  "line": "The same product of thirteen tables, for 120 thousand multiplications or for 11 million.",
  "lesson": "15.10"
 },
 {
  "slug": "all-slopes-at-once",
  "title": "All slopes at once",
  "line": "With bumps the slopes come one by one. The walk back brings all of them for the work of about four prices.",
  "lesson": "15.10"
 },
 {
  "slug": "three-calendars",
  "title": "Three ways to count a year",
  "line": "The same 5% on the same loan, and three calendars that do not agree on what a day is worth.",
  "lesson": "16.1"
 },
 {
  "slug": "three-curves-from-one",
  "title": "Three curves from one",
  "line": "Zero, forward and par rates are drawn from a single curve of discount factors.",
  "lesson": "16.1"
 },
 {
  "slug": "yield-is-a-mixture",
  "title": "One yield, ten rates",
  "line": "Raise the coupon of a fairly priced bond, and its yield moves although no rate has changed.",
  "lesson": "16.1"
 },
 {
  "slug": "ruler-through-averages",
  "title": "Two trains that keep the same notes",
  "line": "Both have the right average speed at every station. In between, one drives steadily and the other races and brakes.",
  "lesson": "16.2"
 },
 {
  "slug": "six-quotes-one-curve",
  "title": "Six quotes, one curve",
  "line": "A curve grows contract by contract, and two ways to fill the gaps draw a staircase and a saw.",
  "lesson": "16.2"
 },
 {
  "slug": "who-notices-a-quote",
  "title": "One quote moves, and who notices",
  "line": "Raise one market rate by ten basis points and watch which years of the curve move, and how far.",
  "lesson": "16.2"
 },
 {
  "slug": "payments-on-a-plank",
  "title": "Payments on a plank",
  "line": "Drop the payments of a bond onto a time line and move the support until the plank is level. That place is the duration.",
  "lesson": "16.3"
 },
 {
  "slug": "roads-cross-at-duration",
  "title": "A fund for a new mirror",
  "line": "The rate jumps the day after a bond is bought. Seven futures drift apart, meet again, and drift apart once more.",
  "lesson": "16.3"
 },
 {
  "slug": "barbell-against-bullet",
  "title": "The same duration, twice",
  "line": "Two portfolios with one duration. Lift the curve, twist it, let a year pass, and watch who gains.",
  "lesson": "16.3"
 },
 {
  "slug": "floating-side-and-its-extra",
  "title": "What the short cut leaves out",
  "line": "The payments of a floating side come back to today one by one. The part that the overnight rate explains adds up to 1 minus the last discount factor. The rest does not.",
  "lesson": "16.4"
 },
 {
  "slug": "old-swap-two-curves",
  "title": "New swaps agree, old swaps do not",
  "line": "Two ways to value a swap give the same fair rate. Turn the fixed rate of the contract away from it, and they drift apart.",
  "lesson": "16.4"
 },
 {
  "slug": "extra-walks-away",
  "title": "A hedge on the wrong rate",
  "line": "Two hundred and fifty made-up days. For half of them the hedge looks perfect.",
  "lesson": "16.4"
 },
 {
  "slug": "two-rates-near-zero",
  "title": "The same luck near the floor",
  "line": "Two rates are pulled to the same level by the same luck. One of them walks through zero, the other one cannot.",
  "lesson": "16.5"
 },
 {
  "slug": "flat-average-falling-curve",
  "title": "The average stays, the curve falls",
  "line": "Rates over thirty years that stay at 4% on average. The bond says less than 4%.",
  "lesson": "16.5"
 },
 {
  "slug": "one-rate-moves-all",
  "title": "One handle for the whole curve",
  "line": "Pull at the short end and watch how far each year follows.",
  "lesson": "16.5"
 },
 {
  "slug": "kiln-behind-its-plan",
  "title": "A kiln that lags behind its plan",
  "line": "A potter sets the kiln to the temperature that the plan asks for. The kiln never gets there in time.",
  "lesson": "16.6"
 },
 {
  "slug": "through-every-dot",
  "title": "One curve misses, one curve fits",
  "line": "Six quoted dates. The best model with a constant level misses all of them, the other one hits them whatever its luck is.",
  "lesson": "16.6"
 },
 {
  "slug": "kink-becomes-spike",
  "title": "A small kink, a wrong price",
  "line": "Today's curve has a few corners. Follow them into the level of the rate, and into the price of a ten-year bond.",
  "lesson": "16.6"
 },
 {
  "slug": "full-tank-on-average",
  "title": "A full tank, and an average",
  "line": "The consumption is uncertain, up or down by the same amount. The range of a full tank is not: on average it grows.",
  "lesson": "16.7"
 },
 {
  "slug": "bonds-stop-being-fair",
  "title": "Bonds that stop being fair",
  "line": "Shake a whole forward curve and give it no direction. Within five years the long bonds give away a fifth of their price.",
  "lesson": "16.7"
 },
 {
  "slug": "one-hand-or-two",
  "title": "One hand or two",
  "line": "Two models give every single rate the same luck. In one the curve can tilt, in the other it cannot.",
  "lesson": "16.7"
 },
 {
  "slug": "per-day-or-per-skier",
  "title": "Per day or per skier",
  "line": "The average price on the board is 40, and the average skier pays 44. No price has been changed.",
  "lesson": "16.8"
 },
 {
  "slug": "ten-rates-one-at-home",
  "title": "Ten rates, one of them at home",
  "line": "Ten rates stand at 5%. Choose the bond in which you count, and see which one keeps its average.",
  "lesson": "16.8"
 },
 {
  "slug": "known-first-or-last-day",
  "title": "Known on the first day, known on the last",
  "line": "One rate is fixed when the year begins. The other goes on moving until the year is over, a little less every day.",
  "lesson": "16.8"
 },
 {
  "slug": "coupons-or-a-pass",
  "title": "Five coupons or one pass",
  "line": "Five coupons save 20 on average. One pass for the same five trips saves less than half of that, until the prices move together.",
  "lesson": "16.9"
 },
 {
  "slug": "where-cap-meets-floor",
  "title": "Where the cap meets the floor",
  "line": "Slide the limit until protection for the borrower and protection for the lender cost the same. No volatility is needed to find it.",
  "lesson": "16.9"
 },
 {
  "slug": "rates-near-zero",
  "title": "When the rate comes near zero",
  "line": "A forward rate sinks from 3% to below zero. One model gives a floor away, another prices it, and one falls silent.",
  "lesson": "16.9"
 },
 {
  "slug": "mugs-in-the-kitchen",
  "title": "A hundred mugs in the office kitchen",
  "line": "A tenth of what is left goes missing each month. What is left after a year depends only on the area under the hazard rate.",
  "lesson": "17.1"
 },
 {
  "slug": "first-deadly-shock",
  "title": "The first deadly shock",
  "line": "Shocks hit every firm at the same rate. The first deadly one ends it, and a survival curve appears.",
  "lesson": "17.1"
 },
 {
  "slug": "spread-and-losses",
  "title": "What the spread brings and what defaults cost",
  "line": "Thirty years with a thousand bonds: a steady income, small losses in most years, and a few very bad ones.",
  "lesson": "17.1"
 },
 {
  "slug": "fee-until-theft",
  "title": "A fee until the bike is gone",
  "line": "Fees and claims shrink together, because both come from the bikes that are left. So the fair fee is hazard rate times loss.",
  "lesson": "17.2"
 },
 {
  "slug": "two-legs",
  "title": "Two legs of a default swap",
  "line": "Many small payments one way, one large payment the other way. On average over all futures they must balance.",
  "lesson": "17.2"
 },
 {
  "slug": "quotes-to-hazard",
  "title": "From four quotes to a hazard curve",
  "line": "Each quote fixes one more step of the hazard rate. The steps rise faster than the quotes, and a bad quote makes one of them negative.",
  "lesson": "17.2"
 },
 {
  "slug": "who-gets-the-boat",
  "title": "Who gets the boat?",
  "line": "The lender gets the smaller of loan and boat. The owner holds a call, and gains when the boat's price becomes more uncertain.",
  "lesson": "17.3"
 },
 {
  "slug": "shares-feel-it-more",
  "title": "The shares feel it more",
  "line": "The firm's volatility is constant. The volatility of its shares is about twice as high, and it climbs when the firm loses value.",
  "lesson": "17.3"
 },
 {
  "slug": "shorter-loans",
  "title": "Shorter and shorter loans",
  "line": "As a loan gets shorter, a sound firm with a continuous value becomes perfectly safe. Only sudden blows keep some danger.",
  "lesson": "17.3"
 },
 {
  "slug": "wave-of-absence",
  "title": "A hundred teachers and the flu",
  "line": "The average number of absent teachers is five with and without flu waves. Only with waves does the school close.",
  "lesson": "17.4"
 },
 {
  "slug": "loans-fall-together",
  "title": "Loans that fail together",
  "line": "Default times in eighty pools of loans. As the correlation rises, most pools lose less and a few lose a great part.",
  "lesson": "17.4"
 },
 {
  "slug": "two-slices",
  "title": "One correlation, two opposite wishes",
  "line": "The same rise in correlation helps the investor in the low slice and hurts the one in the safe slice.",
  "lesson": "17.4"
 },
 {
  "slug": "running-tab",
  "title": "Two friends and a running tab",
  "line": "A tab that is zero on average, and what is lost if one of the two disappears.",
  "lesson": "17.5"
 },
 {
  "slug": "exposure-profile",
  "title": "From exposure to CVA",
  "line": "The value of a swap in many futures, the average amount owed to you, and the price of the danger that it is not paid.",
  "lesson": "17.5"
 },
 {
  "slug": "wrong-way-risk",
  "title": "When trouble comes at the worst time",
  "line": "The same number of failures costs more when they come while much is owed to you. With the link of this example, more than twice as much.",
  "lesson": "17.5"
 },
 {
  "slug": "paid-three-months-later",
  "title": "Paid three months later",
  "line": "A caterer spends today and is paid later. The gap never closes, and somebody has to lend it.",
  "lesson": "17.6"
 },
 {
  "slug": "one-price-two-answers",
  "title": "One price, two answers",
  "line": "A bank buys a sure promise with borrowed money. Its owners and all its claimants together do not agree on the price.",
  "lesson": "17.6"
 },
 {
  "slug": "money-for-a-swap",
  "title": "Money for a swap",
  "line": "A client without margin, a hedge with margin, and the interest on the money in between.",
  "lesson": "17.6"
 },
 {
  "slug": "sure-price",
  "title": "A price for the rain",
  "line": "A concert brings 60,000 on average. Its organiser should sell it for 46,603, and an insurer with deep pockets should buy.",
  "lesson": "18.1"
 },
 {
  "slug": "same-variance",
  "title": "Same variance, other price",
  "line": "Two bets with the same average and the same standard deviation. One costs you 9% of your wealth in comfort, the other 35%.",
  "lesson": "18.1"
 },
 {
  "slug": "how-much-to-hold",
  "title": "How much to hold",
  "line": "More of a good fund is better, up to a point. At twice that point you might as well hold cash.",
  "lesson": "18.1"
 },
 {
  "slug": "two-crops-one-mix",
  "title": "Two crops, one mix",
  "line": "Tomatoes swing by 6 and cabbage by 3. Mixed in the right way they swing by less than 2.",
  "lesson": "18.2"
 },
 {
  "slug": "frontier-and-tangent",
  "title": "The line that touches the frontier",
  "line": "Hundreds of random portfolios fill a shape. A line from cash turns upwards until it touches the edge at one point.",
  "lesson": "18.2"
 },
 {
  "slug": "how-much-of-the-mix",
  "title": "One mix, two clients",
  "line": "A careful and a bold client hold the same funds in the same proportions. Only the amount of cash differs.",
  "lesson": "18.2"
 },
 {
  "slug": "barrels-and-vines",
  "title": "Two workshops in a wine valley",
  "line": "Both bring in 20 on average and swing by the same amount. One is worth 18 and the other 22.",
  "lesson": "18.3"
 },
 {
  "slug": "prices-find-the-line",
  "title": "Prices find the line",
  "line": "Four funds start with the same average return. People trade until somebody wants every share, and the dots land on one line.",
  "lesson": "18.3"
 },
 {
  "slug": "alpha-and-its-error",
  "title": "Alpha and its error bar",
  "line": "Twenty-four funds with no skill at all. Watch how many years pass before their alphas stop looking like something.",
  "lesson": "18.3"
 },
 {
  "slug": "forty-places-two-influences",
  "title": "Forty places, two influences",
  "line": "Every place has its own good and bad days. Put forty together, and only the sun and the holidays are left.",
  "lesson": "18.4"
 },
 {
  "slug": "table-from-few-numbers",
  "title": "A big table from few numbers",
  "line": "Forty shares and sixty days. One table is measured pair by pair, the other is built from three factors.",
  "lesson": "18.4"
 },
 {
  "slug": "risk-with-a-sign",
  "title": "Risk with a minus sign",
  "line": "A fund sells a second factor short. The risk report gives this position a negative share, until it is too large.",
  "lesson": "18.4"
 },
 {
  "slug": "promise-and-truth",
  "title": "What the mix promises and what it keeps",
  "line": "The best mix is computed from ten years of data, again and again. Each time it promises more than exists.",
  "lesson": "18.5"
 },
 {
  "slug": "one-opinion-moves-all",
  "title": "One opinion, four averages",
  "line": "You have a view on property only. Watch what it does to the averages of all funds, and to what you hold.",
  "lesson": "18.5"
 },
 {
  "slug": "how-much-to-believe",
  "title": "How much of the best mix to hold",
  "line": "The formula says 100%. With ten years of data, a third of that is better on average.",
  "lesson": "18.5"
 },
 {
  "slug": "equal-sliders-unequal-sound",
  "title": "Who makes the sound",
  "line": "Drums, bass and flute with their sliders at the same height. One of them makes most of the sound.",
  "lesson": "18.6"
 },
 {
  "slug": "bowl-with-two-walls",
  "title": "Downhill to the only solution",
  "line": "Three walkers start in different places. All of them end at the one portfolio whose risk is split as asked.",
  "lesson": "18.6"
 },
 {
  "slug": "cutting-the-ordered-list",
  "title": "Eight assets, one tree, three rounds of cuts",
  "line": "The hierarchical method sorts eight assets into families and hands the money down, half by half.",
  "lesson": "18.6"
 },
 {
  "slug": "jar-and-field",
  "title": "The jar and the field",
  "line": "Every spring a share of the beans goes into the ground. The bet is good, and too much of it empties the jar.",
  "lesson": "18.7"
 },
 {
  "slug": "hill-of-growth",
  "title": "The hill of growth",
  "line": "Growth rises with the share, turns round and falls below zero. One weather record finds the top very slowly.",
  "lesson": "18.7"
 },
 {
  "slug": "how-long-is-the-long-run",
  "title": "How long is the long run?",
  "line": "The rule with the fastest growth is ahead in the end. After 25 years it is behind in almost one history of three.",
  "lesson": "18.7"
 },
 {
  "slug": "ten-seasons-to-go",
  "title": "Ten seasons to go",
  "line": "Solve the last season first, then the last two. The curves grow, and their tops stay above the same share.",
  "lesson": "18.8"
 },
 {
  "slug": "one-half-means-trading",
  "title": "One half means trading all the time",
  "line": "A constant share buys after falls and sells after rises. With borrowed money it is the other way round.",
  "lesson": "18.8"
 },
 {
  "slug": "share-from-a-short-history",
  "title": "The best share, from a short history",
  "line": "The formula is exact and the average return is a guess. Twenty-five years of data waste most of the gain.",
  "lesson": "18.8"
 },
 {
  "slug": "sea-wall",
  "title": "A wall for 99 days out of 100",
  "line": "The wall is right on 99 days out of 100. That it gets passed at least once a year has a chance of 92%.",
  "lesson": "18.9"
 },
 {
  "slug": "three-ways",
  "title": "Three ways, one position",
  "line": "Sold options, hedged against small moves. The formula sees no risk at all, the simulation sees 56,349.",
  "lesson": "18.9"
 },
 {
  "slug": "limit-with-luck",
  "title": "Two years, two limits",
  "line": "The same position and the same risk in two years. The two limits differ by 11%, from luck alone.",
  "lesson": "18.9"
 },
 {
  "slug": "behind-the-limit",
  "title": "The loss behind the limit",
  "line": "A rare loss grows four times as large, and the 99% limit does not move. The average of the worst days does.",
  "lesson": "18.10"
 },
 {
  "slug": "same-days",
  "title": "Together they must choose the same days",
  "line": "Each desk has its own worst days. The pair must agree on them, and so its average is never larger than the two added.",
  "lesson": "18.10"
 },
 {
  "slug": "wrong-limit-found-out",
  "title": "How long until a wrong limit is found out?",
  "line": "Breaks come twice as often as promised. Counting them finds the error after about five years.",
  "lesson": "18.10"
 },
 {
  "slug": "how-much-worse",
  "title": "Once it is bad, how much worse?",
  "line": "A threshold moves out into the tail. The losses beyond it settle on one family of curves.",
  "lesson": "18.11"
 },
 {
  "slug": "three-hundred-answers",
  "title": "Three hundred honest answers",
  "line": "Everybody uses the right method on ten years of data. The answers for one day in forty years are far apart.",
  "lesson": "18.11"
 },
 {
  "slug": "which-move-breaks-us",
  "title": "Which move breaks us?",
  "line": "The set of equally likely moves grows until it touches the loss that ends the desk.",
  "lesson": "18.11"
 },
 {
  "slug": "known-at-six",
  "title": "What the kiosk knows at six",
  "line": "The best column of the file is filled in after the order has gone out. The second best is a signal.",
  "lesson": "19.1"
 },
 {
  "slug": "same-bet-every-day",
  "title": "The same bet every day",
  "line": "Three versions of one rule. In the first, one day in ten carries nearly all of the risk.",
  "lesson": "19.1"
 },
 {
  "slug": "a-cloud-with-money",
  "title": "A cloud with money in it",
  "line": "A correlation of 0.03 cannot be seen in any picture of the data. Added up over years, it can be.",
  "lesson": "19.1"
 },
 {
  "slug": "league-of-equals",
  "title": "A league of equals",
  "line": "Every match is a coin flip. The final table still picks 59% of the winners, because it already contains them.",
  "lesson": "19.2"
 },
 {
  "slug": "wrong-date-stamp",
  "title": "One day early",
  "line": "Two shares, no forecast anywhere. One file is dated a day too early, and noise earns 120% a year.",
  "lesson": "19.2"
 },
 {
  "slug": "who-is-still-here",
  "title": "Who is still here",
  "line": "Nobody gains on average. Look only at the shares that are still in the file, and everybody seems to.",
  "lesson": "19.2"
 },
 {
  "slug": "snail-race",
  "title": "The fastest snail",
  "line": "A hundred equal snails race for a hundred hours. The winner climbs 351 cm, and then 100 like everybody else.",
  "lesson": "19.3"
 },
 {
  "slug": "under-water",
  "title": "Below the high",
  "line": "A good strategy spends nine days out of ten below its own best day. That is not a sign that it is broken.",
  "lesson": "19.3"
 },
 {
  "slug": "picked-then-lived",
  "title": "Picked, then lived",
  "line": "Many tries, one winner, and what is left of its result in the next four years.",
  "lesson": "19.3"
 },
 {
  "slug": "follow-or-fade",
  "title": "Follow or fade",
  "line": "One series, two opposite bets. Count how often a move continues, and you know who wins.",
  "lesson": "19.4"
 },
 {
  "slug": "rank-or-follow",
  "title": "Rank or follow",
  "line": "Four made-up markets. In one of them following works and ranking earns nothing, in another it is the other way round.",
  "lesson": "19.4"
 },
 {
  "slug": "winners-after-a-fall",
  "title": "Winners after a fall",
  "line": "Buy last year's winners after a falling market, and you hold a hidden bet against the rebound.",
  "lesson": "19.4"
 },
 {
  "slug": "same-moves-other-gap",
  "title": "Same moves, other gap",
  "line": "Two pairs with the same correlation of 0.9. One gap stays within two percent, the other wanders off.",
  "lesson": "19.5"
 },
 {
  "slug": "wait-for-the-band",
  "title": "Wait for the band",
  "line": "A far band earns more per trade and less per year. The best one depends on the cost, not on the speed.",
  "lesson": "19.5"
 },
 {
  "slug": "when-the-rope-breaks",
  "title": "When the rope breaks",
  "line": "A gap loses its pull and nobody notices. The average stays near zero, and a long tail of losses grows.",
  "lesson": "19.5"
 },
 {
  "slug": "weak-forecast-many-shares",
  "title": "One weak forecast, many shares",
  "line": "A rating that is hardly better than a coin, on one share, on 100 and on 400.",
  "lesson": "19.6"
 },
 {
  "slug": "breadth-has-a-ceiling",
  "title": "Breadth has a ceiling",
  "line": "Add shares up to 500. If the bets are linked a little, they are worth no more than 20.",
  "lesson": "19.6"
 },
 {
  "slug": "one-wild-share",
  "title": "One wild share",
  "line": "One of forty shares jumps. The ordinary correlation follows it, the ranks hardly notice.",
  "lesson": "19.6"
 },
 {
  "slug": "a-live-order-book",
  "title": "A live order book",
  "line": "Orders arrive, trade and are withdrawn. Follow your own order through the queue, and see it left behind.",
  "lesson": "19.7"
 },
 {
  "slug": "price-jumps-on-the-spot",
  "title": "The price that jumps on the spot",
  "line": "Nothing happens to the value, and the trade price never rests. Read the spread from the jumps.",
  "lesson": "19.7"
 },
 {
  "slug": "one-order-calls-the-next",
  "title": "One order calls the next",
  "line": "The same number of orders on average, one by one or in bursts. More than half are answers to other orders.",
  "lesson": "19.7"
 },
 {
  "slug": "prices-that-learn",
  "title": "Prices that learn from orders",
  "line": "Some customers know the value. Each trade moves the quotes, the maker breaks even, and the others pay.",
  "lesson": "19.8"
 },
 {
  "slug": "a-maker-managing-inventory",
  "title": "A market maker managing inventory",
  "line": "The same day with quotes that stay and with quotes that lean against the shelf.",
  "lesson": "19.8"
 },
 {
  "slug": "how-far-to-lean",
  "title": "How far to lean",
  "line": "The well-known formula and the exact solution agree in the evening and part in the morning.",
  "lesson": "19.8"
 },
 {
  "slug": "fast-or-slow",
  "title": "Fast is dear, slow is dangerous",
  "line": "The same shares, sold in one day and in five. The bills of many weeks pile up in two heaps.",
  "lesson": "19.9"
 },
 {
  "slug": "patience-to-hurry",
  "title": "From patience to hurry",
  "line": "The straight plan bends, and its average bill and risk trace the curve of the best plans.",
  "lesson": "19.9"
 },
 {
  "slug": "two-rules-of-impact",
  "title": "Nine times as large, three times as dear",
  "line": "Two rules agree for a small order. For a large one they disagree about the cost and about the plan.",
  "lesson": "19.9"
 },
 {
  "slug": "close-part-of-the-gap",
  "title": "Close a part of the gap",
  "line": "A roster follows a target that wanders. Every part of the gap is tried at once, and one of them is cheapest.",
  "lesson": "19.10"
 },
 {
  "slug": "aim-ahead",
  "title": "Aim at where the target will be",
  "line": "Two signals ask for 100 today. One fades quickly, and the aim for it is only 32.",
  "lesson": "19.10"
 },
 {
  "slug": "what-costs-leave",
  "title": "What the costs leave",
  "line": "Three rules with the same forecasts. After costs, one keeps 83 of each 100 earned and one keeps 30.",
  "lesson": "19.10"
 },
 {
  "slug": "greenhouse-worlds",
  "title": "The same afternoon, sixty times",
  "line": "A straight line misses in the same way every time. A curve through every point misses in a new way every time.",
  "lesson": "20.1"
 },
 {
  "slug": "one-more-column",
  "title": "One more column",
  "line": "Each added column lifts the result on old days and lowers it on new ones, even if it holds nothing but random numbers.",
  "lesson": "20.1"
 },
 {
  "slug": "years-until-it-pays",
  "title": "Years until it pays",
  "line": "Thirty teams fit the same true signals. For the first fifteen years, forecasting zero is better.",
  "lesson": "20.1"
 },
 {
  "slug": "suitcase-fees",
  "title": "Two fees for one suitcase",
  "line": "A fee per kilo leaves small things at home. A fee on the square makes everything smaller and drops nothing.",
  "lesson": "20.2"
 },
 {
  "slug": "days-that-say-zero",
  "title": "Days that say zero",
  "line": "Mix made-up days with a return of zero into the data. The best number of them is the break-even record.",
  "lesson": "20.2"
 },
 {
  "slug": "signal-twins",
  "title": "Two signals that are nearly one",
  "line": "Least squares sets twins against each other, the lasso drops one of them, and ridge lets them share.",
  "lesson": "20.2"
 },
 {
  "slug": "car-park-questions",
  "title": "One question after the other",
  "line": "Adding up effects gives minus ten cars on a quiet day. Two questions in a row get every day right.",
  "lesson": "20.3"
 },
 {
  "slug": "crowd-of-trees",
  "title": "A crowd of trees",
  "line": "Averaging many trees calms them, but only down to what they have in common.",
  "lesson": "20.3"
 },
 {
  "slug": "boosting-rounds",
  "title": "Learning from what is left",
  "line": "Each round repairs a bit of the last misses. With weak signals it soon repairs luck.",
  "lesson": "20.3"
 },
 {
  "slug": "shared-days",
  "title": "Rows that share days with the test",
  "line": "Each bar is the time span of one label. Every bar that touches the test period has seen part of the answers.",
  "lesson": "20.4"
 },
 {
  "slug": "copy-the-neighbour",
  "title": "Copying the neighbour",
  "line": "On pure noise, the average of two neighbouring labels explains 95%. Move the neighbours away, and the skill is gone.",
  "lesson": "20.4"
 },
 {
  "slug": "memory-after-the-purge",
  "title": "What memory leaves behind",
  "line": "Past the last shared day, only the memory of the data can still leak. That is what an embargo is for.",
  "lesson": "20.4"
 },
 {
  "slug": "answer-in-the-average",
  "title": "The answer inside the average",
  "line": "An average that contains the row's own result knows a part of it, however harmless the average looks.",
  "lesson": "20.5"
 },
 {
  "slug": "first-wall",
  "title": "The first wall that is reached",
  "line": "Labels that end when a wall is reached last longer than you expect, and each one has its own last day.",
  "lesson": "20.5"
 },
 {
  "slug": "rewritten-prices",
  "title": "A price list that knows the winners",
  "line": "Later splits are worked into old prices. So a low old price tells you who did well afterwards.",
  "lesson": "20.5"
 },
 {
  "slug": "groups-in-one-hill",
  "title": "Two groups in one hill",
  "line": "k-means looks for groups and always finds them, also in numbers that have none.",
  "lesson": "20.6"
 },
 {
  "slug": "belief-and-hindsight",
  "title": "Belief and hindsight",
  "line": "A storm begins. The belief of the day needs time to see it. The later one knew it all along.",
  "lesson": "20.6"
 },
 {
  "slug": "moods-in-noise",
  "title": "Moods in pure noise",
  "line": "Returns without any pattern, cut into good and bad spells with hindsight. The backtest looks wonderful.",
  "lesson": "20.6"
 },
 {
  "slug": "straight-panels",
  "title": "Straight panels, curved path",
  "line": "A fence of straight panels follows a curved path. Ten times the panels leave a hundredth of the gap.",
  "lesson": "20.7"
 },
 {
  "slug": "outside-the-box",
  "title": "Outside the box",
  "line": "Four networks learn the same prices. Where they had examples they agree, and beyond that they invent.",
  "lesson": "20.7"
 },
 {
  "slug": "hedge-learns-to-wait",
  "title": "A hedge learns to wait",
  "line": "A policy that has only seen made-up months and their bills finds out by itself that small trades are not worth their fee.",
  "lesson": "20.7"
 },
 {
  "slug": "place-before-the-theatre",
  "title": "A place before the theatre",
  "line": "Take this free parking place, or drive on? The answer comes from the end, or from many evenings.",
  "lesson": "20.8"
 },
 {
  "slug": "sixty-years-of-practice",
  "title": "Sixty years of practice",
  "line": "Four learners sell the same position thousands of times. Whether they learn depends on what they are shown.",
  "lesson": "20.8"
 },
 {
  "slug": "wrong-teacher",
  "title": "The best pupil of a wrong teacher",
  "line": "A perfect rule for a simulator meets the real market. One error in the simulator is harmless, another is not.",
  "lesson": "20.8"
 },
 {
  "slug": "rows-or-columns",
  "title": "Rows or columns",
  "line": "The same 384 numbers and the same sum. One order needs 48 trips to memory, the other 384.",
  "lesson": "21.1"
 },
 {
  "slug": "room-to-grow",
  "title": "A block that runs out of room",
  "line": "Every full block moves house. Double the room each time, and all the moves together stay cheap.",
  "lesson": "21.1"
 },
 {
  "slug": "thirty-two-bits",
  "title": "A dial with 4.3 billion places",
  "line": "A position grows lot by lot until its stored value jumps from plus two billion to minus two billion.",
  "lesson": "21.1"
 },
 {
  "slug": "one-seed-for-all",
  "title": "One seed for all threads",
  "line": "Four threads, one seed, and a 95% range that holds the price two times in three.",
  "lesson": "21.2"
 },
 {
  "slug": "mean-never-recomputed",
  "title": "A mean that is never recomputed",
  "line": "Each payoff arrives, moves the average a little, adds one rectangle to the spread and is forgotten.",
  "lesson": "21.2"
 },
 {
  "slug": "two-threads-one-generator",
  "title": "Two threads and one generator",
  "line": "Two threads reach for the same list of random numbers. Without a guard, many numbers are handed out twice.",
  "lesson": "21.2"
 },
 {
  "slug": "rows-that-multiply",
  "title": "Rows that multiply",
  "line": "Four fees add up to 100. After one join they add up to 170, and no error message appears.",
  "lesson": "21.3"
 },
 {
  "slug": "last-known-quote",
  "title": "The last quote that was known",
  "line": "Join each trade with the next quote in the place of the last one, and more than half of the cost disappears.",
  "lesson": "21.3"
 },
 {
  "slug": "what-was-known",
  "title": "What the table knew that day",
  "line": "A strategy without any skill earns 1.9% a month, because the database has corrected its past.",
  "lesson": "21.3"
 },
 {
  "slug": "bugs-against-tests",
  "title": "Eight mistakes against six tests",
  "line": "Four of eight broken pricers print the right answer for the usual example.",
  "lesson": "21.4"
 },
 {
  "slug": "tests-that-cry-wolf",
  "title": "Tests that cry wolf",
  "line": "85 right functions, new random numbers every night, and one night in five with a false alarm.",
  "lesson": "21.4"
 },
 {
  "slug": "chain-of-fingerprints",
  "title": "A chain of fingerprints",
  "line": "Change one digit in commit 4, and nine fingerprints change. Yet only a note outside the folder can prove it.",
  "lesson": "21.4"
 },
 {
  "slug": "best-of-a-hundred",
  "title": "The best of a hundred offers",
  "line": "Look at 37 offers, then take the first that beats them. It finds the very best in 37 of 100 searches.",
  "lesson": "21.5"
 },
 {
  "slug": "stick-in-three",
  "title": "A stick in three pieces",
  "line": "Two random breaks make a triangle one time in four. Break the longer piece again, and it is 39%.",
  "lesson": "21.5"
 },
 {
  "slug": "hth-against-htt",
  "title": "HTH against HTT",
  "line": "Two patterns of the same length. One takes two tosses longer, and still wins half of the races.",
  "lesson": "21.5"
 },
 {
  "slug": "half-a-share",
  "title": "Half a share",
  "line": "A contract pays 1 when a share at 100 first stands at 200. Change the volatility, and the price of the contract does not move.",
  "lesson": "21.6"
 },
 {
  "slug": "average-that-fools",
  "title": "The average that fools you",
  "line": "The third power of a Brownian path is zero on average, always. Stand at 1, and the forecast climbs to 4.",
  "lesson": "21.6"
 },
 {
  "slug": "volatility-without-limit",
  "title": "Volatility without limit",
  "line": "Turn the volatility up to 500%. The call stops below the price of the share, and the digital dies.",
  "lesson": "21.6"
 },
 {
  "slug": "corner-you-forget",
  "title": "The corner you forget",
  "line": "Add two percentages and you count one corner of a square wrongly. Watch how fast it grows.",
  "lesson": "21.7"
 },
 {
  "slug": "how-far-a-shortcut-carries",
  "title": "How far a shortcut carries",
  "line": "Three rules for the head beside the true curves, and the point at which each of them lets go.",
  "lesson": "21.7"
 },
 {
  "slug": "a-market-in-sweets",
  "title": "A market in sweets",
  "line": "Twelve visitors, two prices and a number that you do not know. Watch three rules play, then play yourself.",
  "lesson": "21.7"
 },
 {
  "slug": "wind-at-the-cable-car",
  "title": "Wind at the cable car",
  "line": "One number on a screen, and four people who each ask it something else.",
  "lesson": "21.8"
 },
 {
  "slug": "one-trade-four-people",
  "title": "One trade, four people",
  "line": "The same sale of options in 400 quarters. Let one of the four be wrong, and see what is left of the money.",
  "lesson": "21.8"
 },
 {
  "slug": "how-many-may-we-sell",
  "title": "How many may we sell?",
  "line": "The profit grows with the size of the position. So does the worst day, and the limit decides.",
  "lesson": "21.8"
 },
 {
  "slug": "two-ways-to-be-paid",
  "title": "Two ways to be paid",
  "line": "One bond is safe in money, the other one is safe in goods. Change the unit, and they swap places.",
  "lesson": "22.1"
 },
 {
  "slug": "season-in-the-breakeven",
  "title": "A season in the breakeven",
  "line": "The breakeven of a short bond swings with the calendar, although nobody expects anything new.",
  "lesson": "22.1"
 },
 {
  "slug": "a-floor-that-fades",
  "title": "A floor that fades",
  "line": "The promise to pay back at least 100 is worth something on the first day, and nothing after a few years of rising prices.",
  "lesson": "22.1"
 },
 {
  "slug": "price-and-tank",
  "title": "The price and the tank",
  "line": "A store takes away the low prices. The high ones stay, for the months in which it is empty.",
  "lesson": "22.2"
 },
 {
  "slug": "shock-along-the-curve",
  "title": "A shock along the curve",
  "line": "The price for tomorrow falls by 30%. The price for delivery in two years hardly notices.",
  "lesson": "22.2"
 },
 {
  "slug": "a-few-hours-a-year",
  "title": "A few hours a year",
  "line": "A power plant that is too dear for an average hour lives on a handful of wild ones.",
  "lesson": "22.2"
 },
 {
  "slug": "one-contract-two-views",
  "title": "One contract, two views",
  "line": "The right to buy euros is the right to sell dollars. Each side sees its own kink.",
  "lesson": "22.3"
 },
 {
  "slug": "strikes-that-move",
  "title": "Strikes that move",
  "line": "A strike quoted in delta is a place in the distribution. If the luck grows, the strike walks away.",
  "lesson": "22.3"
 },
 {
  "slug": "three-quotes-a-smile",
  "title": "Three quotes, a whole smile",
  "line": "The middle, a tilt and a bend. Three options carry the price of every other one, until the tilt is too strong.",
  "lesson": "22.3"
 },
 {
  "slug": "where-the-payment-goes",
  "title": "Where the payment goes",
  "line": "Equal payments for thirty years. At first they are nearly all interest, and the debt hardly moves.",
  "lesson": "22.4"
 },
 {
  "slug": "the-price-that-stops-rising",
  "title": "The price that stops rising",
  "line": "Rates fall, every bond gets dearer, and the pool of mortgages stays where it is.",
  "lesson": "22.4"
 },
 {
  "slug": "a-pool-that-tires",
  "title": "A pool that tires",
  "line": "The first fall of rates takes the quick borrowers away. The next one meets only the slow ones.",
  "lesson": "22.4"
 },
 {
  "slug": "bond-below-share-above",
  "title": "Bond below, share above",
  "line": "On the left the convertible is a bond, on the right it is a share. In between it is worth more than both.",
  "lesson": "22.5"
 },
 {
  "slug": "a-hedged-holder",
  "title": "A hedged holder",
  "line": "Hold the bond, sell some shares, and the direction stops mattering. What is left is how much the share moves, and whether the firm survives.",
  "lesson": "22.5"
 },
 {
  "slug": "the-floor-gives-way",
  "title": "The floor gives way",
  "line": "The bond was supposed to hold you when the share falls. But a falling share is bad news for the bond as well.",
  "lesson": "22.5"
 },
 {
  "slug": "a-future-without-an-end",
  "title": "A future without an end",
  "line": "Small payments every eight hours tie the contract to the coin. Over a year they add up, and with little money of your own you may not live to see the year.",
  "lesson": "22.6"
 },
 {
  "slug": "a-pool-with-no-dealer",
  "title": "A pool with no dealer",
  "line": "Two heaps and one rule: the product stays the same. Each coin you sell gets a lower price than the one before.",
  "lesson": "22.6"
 },
 {
  "slug": "a-race-for-the-lender",
  "title": "A race for the lender",
  "line": "One loss comes back when the price comes back. The other one never does, and the fees must outrun it.",
  "lesson": "22.6"
 },
 {
  "slug": "a-walker-who-compares",
  "title": "A walker who compares",
  "line": "It sees only two heights at a time, and still it spends the right share of its life at every place.",
  "lesson": "23.1"
 },
 {
  "slug": "three-sizes-of-step",
  "title": "How long should a step be?",
  "line": "Tiny steps are nearly all accepted and lead nowhere. Huge steps are nearly all refused. The best walk is refused more than half of the time.",
  "lesson": "23.1"
 },
 {
  "slug": "a-cloud-and-not-a-point",
  "title": "A cloud and not a point",
  "line": "The walk ends in a cloud of parameters that all fit the data. Each of them has its own worst day.",
  "lesson": "23.1"
 },
 {
  "slug": "noise-has-a-shape",
  "title": "Noise has a shape",
  "line": "A hundred assets that have nothing to do with each other. The measured matrix finds large and small eigenvalues all the same, and always in the same pattern.",
  "lesson": "23.2"
 },
 {
  "slug": "a-signal-climbs-out",
  "title": "A signal climbs out",
  "line": "A weak common factor hides inside the noise. Above a sharp limit it steps out, and only then can its direction be seen.",
  "lesson": "23.2"
 },
 {
  "slug": "the-promise-of-a-matrix",
  "title": "The promise of a matrix",
  "line": "The portfolio with the least risk promises too much, because it bets on the errors. Fewer days, larger promise.",
  "lesson": "23.2"
 },
 {
  "slug": "a-clock-that-runs-unevenly",
  "title": "A clock that runs unevenly",
  "line": "The same daily spread, and moves above 4% are 55 times as frequent, only because the clock of the market runs far on some days.",
  "lesson": "23.3"
 },
 {
  "slug": "a-path-of-jumps",
  "title": "A path of jumps",
  "line": "Put in the jumps from the largest down. Thirty of them nearly make the path, and the rest have no end.",
  "lesson": "23.3"
 },
 {
  "slug": "heavy-tails-that-fade",
  "title": "Heavy tails that fade",
  "line": "Independent days forget their heavy tails. The smile of a week is deep, and that of a year is nearly flat.",
  "lesson": "23.3"
 },
 {
  "slug": "events-that-cause-events",
  "title": "Events that cause events",
  "line": "One order a minute comes by itself, and each calls 0.8 others. That makes five a minute, in bursts.",
  "lesson": "23.4"
 },
 {
  "slug": "a-family-of-orders",
  "title": "A family of orders",
  "line": "One order and all that follows from it, as a tree. Most families have one member, and a few are very large.",
  "lesson": "23.4"
 },
 {
  "slug": "closer-to-one-child",
  "title": "Closer to one child",
  "line": "The average stays at 50 orders in ten minutes. The spread grows from 7 to 86 while the number of children goes to 0.95.",
  "lesson": "23.4"
 },
 {
  "slug": "a-push-at-one-moment",
  "title": "A push at one moment",
  "line": "Push the path at one moment and see what changes: the last price, the average, the largest price. Three curves come out.",
  "lesson": "23.5"
 },
 {
  "slug": "a-weight-from-the-whole-path",
  "title": "A weight from the whole path",
  "line": "Weights from the first step explode when the grid becomes fine. Weights from the whole path do not.",
  "lesson": "23.5"
 },
 {
  "slug": "the-expected-derivative-is-the-hedge",
  "title": "The expected derivative is the hedge",
  "line": "Hold what you expect of the derivative, given today. The copy ends where the contract ends.",
  "lesson": "23.5"
 },
 {
  "slug": "back-from-the-end",
  "title": "Back from the end",
  "line": "The bank pays 2% and asks 6%. Solve the price of a call backwards, and see how much its copy owes on the way.",
  "lesson": "23.6"
 },
 {
  "slug": "two-prices-for-one-contract",
  "title": "Two prices for one contract",
  "line": "The seller needs 11.0, and the buyer can pay 8.9. And two deals hedged together cost less than one by one.",
  "lesson": "23.6"
 },
 {
  "slug": "start-with-too-little",
  "title": "Start with too little",
  "line": "Two sellers, the same shares, the same year. The one who used the usual formula ends 2.2 short.",
  "lesson": "23.6"
 },
 {
  "slug": "one-rule-finds-the-right-kink",
  "title": "One rule finds the right kink",
  "line": "Many functions have slope 1 or −1. A rule that only compares neighbours ends at the right one from any start.",
  "lesson": "23.7"
 },
 {
  "slug": "touch-the-kink",
  "title": "Touch the kink",
  "line": "Smooth curves touch a peak and a valley. Their slopes decide which kink is allowed.",
  "lesson": "23.7"
 },
 {
  "slug": "the-worst-volatility",
  "title": "The worst volatility",
  "line": "The volatility stays between 15% and 25%. The safe price of a butterfly is higher than the price at either end.",
  "lesson": "23.7"
 },
 {
  "slug": "everybody-sells-first",
  "title": "Everybody sells first",
  "line": "Each fund looks for its best plan against all others. After a few rounds nobody can gain, and each pays 0.75 instead of 0.60.",
  "lesson": "23.8"
 },
 {
  "slug": "from-one-fund-to-very-many",
  "title": "From one fund to very many",
  "line": "One fund sells evenly. Two begin to race. With ten the plan is close to the limit of very many.",
  "lesson": "23.8"
 },
 {
  "slug": "a-crowd-of-different-sizes",
  "title": "A crowd of different sizes",
  "line": "Four hundred funds with orders of different size. Each looks only at the average, and together they make it.",
  "lesson": "23.8"
 },
 {
  "slug": "uncross-the-pairs",
  "title": "Uncross the pairs",
  "line": "Two rows of points and lines between them. Remove one crossing after the other, and the way gets shorter.",
  "lesson": "23.9"
 },
 {
  "slug": "carry-one-distribution-to-the-other",
  "title": "Carry one distribution to the other",
  "line": "Six hundred returns move to a new distribution. The average way is the distance between the two.",
  "lesson": "23.9"
 },
 {
  "slug": "all-prices-that-fit",
  "title": "All prices that fit",
  "line": "The same option prices, very different worlds. The price of a contract can be anything from 3.6 to 9.8.",
  "lesson": "23.9"
 },
 {
  "slug": "the-order-of-a-walk",
  "title": "The order of a walk",
  "line": "Three blocks east and two north, in any order. The end is the same, but two numbers remember the way.",
  "lesson": "23.10"
 },
 {
  "slug": "who-moves-first",
  "title": "Who moves first?",
  "line": "One share follows another with a delay. The area between their paths shows who leads.",
  "lesson": "23.10"
 },
 {
  "slug": "a-straight-rule-for-a-crooked-payoff",
  "title": "A straight rule for a crooked payoff",
  "line": "Fourteen numbers of the signature, added up with fixed weights, explain 97% of a call on the average price.",
  "lesson": "23.10"
 }
];
export const NEW_TERMS: Term[] = [
 {
  "id": "simple-return",
  "term": "Simple return",
  "meaning": "The change in a price as a share of where it started. From 100 to 110 is a simple return of 10%.",
  "lesson": "0.1"
 },
 {
  "id": "log-return",
  "term": "Log return",
  "meaning": "The natural logarithm of the new price over the old one. Log returns add up over time.",
  "lesson": "0.1"
 },
 {
  "id": "compounding",
  "term": "Compounding",
  "meaning": "Earning a return on earlier returns, because each one is a share of what you hold by then.",
  "lesson": "0.1"
 },
 {
  "id": "natural-logarithm",
  "term": "Natural logarithm",
  "meaning": "The power to which e = 2.718… must be raised to give a number. It turns multiplying into adding.",
  "lesson": "0.1"
 },
 {
  "id": "geometric-mean",
  "term": "Geometric average return",
  "meaning": "The one steady return that would have led to the same end value as the returns that happened.",
  "lesson": "0.1"
 },
 {
  "id": "leveraged-fund",
  "term": "Leveraged fund",
  "meaning": "A fund that aims to return a multiple, such as three times, of what an index does each day.",
  "lesson": "0.1"
 },
 {
  "id": "derivative",
  "term": "Derivative (of a function)",
  "meaning": "How fast the output changes per unit of input, right at one point. The slope of the curve there.",
  "lesson": "0.2"
 },
 {
  "id": "tangent",
  "term": "Tangent line",
  "meaning": "The straight line that touches a curve at a point and has the same slope there. Close to the point the two can hardly be told apart.",
  "lesson": "0.2"
 },
 {
  "id": "delta",
  "term": "Delta",
  "meaning": "How much an option's price moves when the stock moves by one. It is the derivative of the option price with respect to the stock price.",
  "lesson": "0.2"
 },
 {
  "id": "hedge",
  "term": "Hedge",
  "meaning": "A second position chosen so that its gains cancel the losses of the first when some input moves.",
  "lesson": "0.2"
 },
 {
  "id": "basis-point",
  "term": "Basis point",
  "meaning": "One hundredth of one percentage point, or 0.0001. Interest rates are quoted and hedged in basis points.",
  "lesson": "0.2"
 },
 {
  "id": "taylor-series",
  "term": "Taylor series",
  "meaning": "A curve rebuilt from what can be measured at one point: its value, its slope, its bend and so on, each multiplied by a higher power of the distance.",
  "lesson": "0.3"
 },
 {
  "id": "second-derivative",
  "term": "Second derivative",
  "meaning": "The slope of the slope. It says how strongly a curve bends, and in which direction.",
  "lesson": "0.3"
 },
 {
  "id": "gamma",
  "term": "Gamma",
  "meaning": "How much an option's delta changes when the stock moves by one. It is the second derivative of the option price.",
  "lesson": "0.3"
 },
 {
  "id": "convexity",
  "term": "Convexity",
  "meaning": "An upward bend. A convex position gains a little more, or loses a little less, than its slope predicts, whichever way the input moves.",
  "lesson": "0.3"
 },
 {
  "id": "delta-hedged",
  "term": "Delta-hedged",
  "meaning": "Holding just enough stock against an option that a small move of the stock changes nothing.",
  "lesson": "0.3"
 },
 {
  "id": "integral",
  "term": "Integral",
  "meaning": "The area under a curve between two points, with the parts below zero counted as negative. It adds up something that keeps changing.",
  "lesson": "0.4"
 },
 {
  "id": "midpoint-rule",
  "term": "Midpoint rule",
  "meaning": "Computing an area with strips whose height is taken in the middle. Twice the strips give a quarter of the error on a smooth curve.",
  "lesson": "0.4"
 },
 {
  "id": "antiderivative",
  "term": "Antiderivative",
  "meaning": "A function whose slope is the function you started with. It turns the search for an area into a subtraction.",
  "lesson": "0.4"
 },
 {
  "id": "tail",
  "term": "Tail",
  "meaning": "The part of a distribution far from the middle: rare outcomes, often the expensive ones.",
  "lesson": "0.4"
 },
 {
  "id": "partial-derivative",
  "term": "Partial derivative",
  "meaning": "The slope in one input while all the others are held still. Written with a round ∂.",
  "lesson": "0.5"
 },
 {
  "id": "gradient",
  "term": "Gradient",
  "meaning": "All partial derivatives side by side. It points in the direction in which the function grows fastest, and its length is the slope in that direction.",
  "lesson": "0.5"
 },
 {
  "id": "contour-line",
  "term": "Contour line",
  "meaning": "A line on a map along which a function keeps the same value.",
  "lesson": "0.5"
 },
 {
  "id": "total-derivative",
  "term": "Total derivative",
  "meaning": "The slope when one input moves and the others move with it, as they usually do. It adds the indirect effects to the partial derivative.",
  "lesson": "0.5"
 },
 {
  "id": "lagrange-multiplier",
  "term": "Lagrange multiplier",
  "meaning": "The number λ that makes the gradient of the goal equal to λ times the gradient of the constraint. It says about how much the best result improves if the constraint is loosened by one unit.",
  "lesson": "0.5"
 },
 {
  "id": "vega",
  "term": "Vega",
  "meaning": "The slope of an option's price in the volatility. Quoted here per 1.00, so one percentage point is one hundredth of it.",
  "lesson": "0.5"
 },
 {
  "id": "theta",
  "term": "Theta",
  "meaning": "The slope of an option's price as time passes, everything else held still. Here per year. It is negative for most options you own.",
  "lesson": "0.5"
 },
 {
  "id": "pnl-explain",
  "term": "P&L explain",
  "meaning": "Splitting the profit or loss of a day into the part that each input caused, and the part that stays unexplained.",
  "lesson": "0.5"
 },
 {
  "id": "minimum-variance",
  "term": "Minimum-variance portfolio",
  "meaning": "The mix of investments with the lowest variance. If they are independent, each gets a share in proportion to 1/σ².",
  "lesson": "0.5"
 },
 {
  "id": "vector",
  "term": "Vector",
  "meaning": "An ordered list of numbers, such as the amounts of money in each investment. It can also be drawn as an arrow.",
  "lesson": "0.6"
 },
 {
  "id": "dot-product",
  "term": "Dot product",
  "meaning": "Multiply two lists entry by entry and add up. The result is one number.",
  "lesson": "0.6"
 },
 {
  "id": "matrix",
  "term": "Matrix",
  "meaning": "A table of numbers with rows and columns. Multiplying it by a vector gives one dot product for each row.",
  "lesson": "0.6"
 },
 {
  "id": "transpose",
  "term": "Transpose",
  "meaning": "The matrix with its rows and columns swapped, written with a small T at the top.",
  "lesson": "0.6"
 },
 {
  "id": "determinant",
  "term": "Determinant",
  "meaning": "For a 2×2 matrix with rows (a, b) and (c, d) it is ad − bc. If it is zero, the two equations describe lines in the same direction and there is no single solution.",
  "lesson": "0.6"
 },
 {
  "id": "eigenvector",
  "term": "Eigenvector",
  "meaning": "A direction that a matrix does not turn. It only stretches, shrinks or flips it.",
  "lesson": "0.7"
 },
 {
  "id": "eigenvalue",
  "term": "Eigenvalue",
  "meaning": "The factor by which a matrix stretches one of its eigenvectors. For a covariance matrix it is the variance in that direction.",
  "lesson": "0.7"
 },
 {
  "id": "positive-semi-definite",
  "term": "Positive semi-definite",
  "meaning": "Describes a symmetric matrix that never gives any mix a negative variance. All its eigenvalues are zero or more.",
  "lesson": "0.7"
 },
 {
  "id": "cholesky",
  "term": "Cholesky factor",
  "meaning": "A triangular matrix that gives a covariance matrix when multiplied by its own transpose. It turns independent draws into correlated ones.",
  "lesson": "0.7"
 },
 {
  "id": "differential-equation",
  "term": "Differential equation",
  "meaning": "An equation for an unknown function that involves its rate of change. You are given the speed and look for the path.",
  "lesson": "0.8"
 },
 {
  "id": "pde",
  "term": "Partial differential equation",
  "meaning": "A differential equation for a function of several inputs, such as place and time.",
  "lesson": "0.8"
 },
 {
  "id": "euler-method",
  "term": "Euler's method",
  "meaning": "Solving a differential equation in small steps: take the speed now, keep it for a short time, move, and look again.",
  "lesson": "0.8"
 },
 {
  "id": "heat-equation",
  "term": "Heat equation",
  "meaning": "The rule that every point moves in proportion to the bend of the curve at that point. It describes heat in a bar and the value of an option over time.",
  "lesson": "0.8"
 },
 {
  "id": "variable",
  "term": "Variable (in a program)",
  "meaning": "A name for a value that the computer remembers. The same name can hold a new value later.",
  "lesson": "1.1"
 },
 {
  "id": "loop",
  "term": "Loop",
  "meaning": "A block of code that the computer repeats, once for every item in a list or as long as a condition holds.",
  "lesson": "1.1"
 },
 {
  "id": "python-function",
  "term": "Function (in a program)",
  "meaning": "A named piece of code with inputs that gives back a result. You write it once and use it with many inputs.",
  "lesson": "1.1"
 },
 {
  "id": "recursion",
  "term": "Recursion",
  "meaning": "A rule that makes the next value from the last one, such as next month's balance from this month's.",
  "lesson": "1.1"
 },
 {
  "id": "closed-form",
  "term": "Closed form",
  "meaning": "A formula that gives the answer in one go, without following every step.",
  "lesson": "1.1"
 },
 {
  "id": "array",
  "term": "Array",
  "meaning": "A row, a table or a block of numbers that the computer treats as one thing.",
  "lesson": "1.2"
 },
 {
  "id": "array-shape",
  "term": "Shape (of an array)",
  "meaning": "How many rows and columns an array has, such as (250, 3).",
  "lesson": "1.2"
 },
 {
  "id": "vectorised",
  "term": "Vectorised code",
  "meaning": "Code that works on whole arrays at once, with no loop written out.",
  "lesson": "1.2"
 },
 {
  "id": "broadcasting",
  "term": "Broadcasting",
  "meaning": "NumPy's rule for arrays of different shapes: sides of length 1 are copied until both shapes agree.",
  "lesson": "1.2"
 },
 {
  "id": "pnl",
  "term": "P&L",
  "meaning": "Profit and loss: how much the value of what you hold has changed.",
  "lesson": "1.2"
 },
 {
  "id": "short-sale",
  "term": "Short sale",
  "meaning": "Selling a share you have borrowed, to buy it back later. It earns money when the price falls and loses when it rises.",
  "lesson": "1.2"
 },
 {
  "id": "finite-difference",
  "term": "Finite difference",
  "meaning": "An estimate of a derivative from values of the function at points a small step apart.",
  "lesson": "1.3"
 },
 {
  "id": "truncation-error",
  "term": "Truncation error",
  "meaning": "The error of a formula that leaves out the higher terms of a Taylor series. It shrinks with the step.",
  "lesson": "1.3"
 },
 {
  "id": "rounding-error",
  "term": "Rounding error",
  "meaning": "The error from storing a number with a limited count of digits.",
  "lesson": "1.3"
 },
 {
  "id": "machine-epsilon",
  "term": "Machine epsilon",
  "meaning": "The gap between 1 and the next number a computer can store, about 2.2 × 10⁻¹⁶ in Python.",
  "lesson": "1.3"
 },
 {
  "id": "cancellation",
  "term": "Cancellation",
  "meaning": "What happens when two nearly equal numbers are subtracted: the leading digits vanish, and the errors in the last digits are what remains.",
  "lesson": "1.3"
 },
 {
  "id": "bump",
  "term": "Bump",
  "meaning": "A small change of one input, used to see how a price reacts to it.",
  "lesson": "1.3"
 },
 {
  "id": "data-frame",
  "term": "DataFrame",
  "meaning": "A table in pandas: named columns, and a label for every row.",
  "lesson": "1.4"
 },
 {
  "id": "pandas-series",
  "term": "Series (in pandas)",
  "meaning": "One column of a table together with its row labels, such as prices labelled by date.",
  "lesson": "1.4"
 },
 {
  "id": "index-labels",
  "term": "Index (in pandas)",
  "meaning": "The labels of the rows. For prices these are the dates. pandas matches rows by label and not by position.",
  "lesson": "1.4"
 },
 {
  "id": "nan",
  "term": "NaN",
  "meaning": "Not a number: the mark for a value that is missing. Any sum with a NaN in it is NaN, unless the program leaves it out.",
  "lesson": "1.4"
 },
 {
  "id": "alignment",
  "term": "Alignment",
  "meaning": "Matching the rows of two tables by their labels, so that each day meets the same day.",
  "lesson": "1.4"
 },
 {
  "id": "stock-split",
  "term": "Share split",
  "meaning": "A company swaps each share for several new ones. The price falls by about that factor, and nobody has lost anything.",
  "lesson": "1.4"
 },
 {
  "id": "volatility-target",
  "term": "Volatility target",
  "meaning": "A rule that sets the size of a position so that it swings by a fixed amount a year. Twice the volatility means half the position.",
  "lesson": "1.4"
 },
 {
  "id": "histogram",
  "term": "Histogram",
  "meaning": "Bars that show how many values fall into each range. With a total area of 1 it can be compared with a density.",
  "lesson": "1.5"
 },
 {
  "id": "qq-plot",
  "term": "QQ plot",
  "meaning": "A chart of the sorted data against the quantiles where a model expects them. A straight line means that the shape of the model fits.",
  "lesson": "1.5"
 },
 {
  "id": "fat-tails",
  "term": "Fat tails",
  "meaning": "Values far from the middle come much more often than in a bell curve with the same spread.",
  "lesson": "1.5"
 },
 {
  "id": "pointwise-band",
  "term": "95% band (for each point)",
  "meaning": "A range that holds each single point in 95 of 100 samples. All points together lie inside much less often.",
  "lesson": "1.5"
 },
 {
  "id": "random-number-generator",
  "term": "Random number generator",
  "meaning": "A rule that turns one starting number, the seed, into a long list of numbers that look random. The same start always gives the same list.",
  "lesson": "1.6"
 },
 {
  "id": "random-stream",
  "term": "Random stream",
  "meaning": "A list of random numbers of its own for one part of a program, so that the parts do not use up each other's luck.",
  "lesson": "1.6"
 },
 {
  "id": "common-random-numbers",
  "term": "Common random numbers",
  "meaning": "Testing two rules on the same random numbers, so that the difference between them comes from the rules and not from luck.",
  "lesson": "1.6"
 },
 {
  "id": "residual",
  "term": "Miss (residual)",
  "meaning": "What the data says minus what the fitted model says, for one point.",
  "lesson": "1.7"
 },
 {
  "id": "least-squares",
  "term": "Least squares",
  "meaning": "Choosing the parameters that make the sum of the squared misses as small as possible. Also called ordinary least squares, OLS.",
  "lesson": "1.7"
 },
 {
  "id": "likelihood",
  "term": "Likelihood",
  "meaning": "The probability, or the density, that a model gives to the data that came, read as a function of the model's parameters.",
  "lesson": "1.7"
 },
 {
  "id": "log-likelihood",
  "term": "Log-likelihood",
  "meaning": "The logarithm of the likelihood. Products become sums, and the best parameters stay the same.",
  "lesson": "1.7"
 },
 {
  "id": "maximum-likelihood",
  "term": "Maximum likelihood",
  "meaning": "Choosing the parameters under which the data that came is most likely.",
  "lesson": "1.7"
 },
 {
  "id": "gradient-descent",
  "term": "Gradient descent",
  "meaning": "Finding a lowest point by many small steps, each against the direction in which the function rises fastest.",
  "lesson": "1.7"
 },
 {
  "id": "laplace-distribution",
  "term": "Laplace distribution",
  "meaning": "A distribution shaped like a tent with a sharp peak. Its tails are fatter than those of the normal distribution.",
  "lesson": "1.7"
 },
 {
  "id": "outlier",
  "term": "Outlier",
  "meaning": "A value far away from what the others suggest. It may be a mistake or the most important value of all.",
  "lesson": "1.7"
 },
 {
  "id": "market-impact",
  "term": "Market impact",
  "meaning": "The amount by which an order moves the price against the one who trades. Large orders move it more.",
  "lesson": "1.7"
 },
 {
  "id": "root",
  "term": "Root",
  "meaning": "A place where a function is zero.",
  "lesson": "1.8"
 },
 {
  "id": "bracket",
  "term": "Bracket",
  "meaning": "A range that is known to contain the answer, because the function has different signs at its two ends.",
  "lesson": "1.8"
 },
 {
  "id": "bisection",
  "term": "Halving (bisection)",
  "meaning": "Finding a root by cutting a bracket in half again and again and keeping the half with the change of sign.",
  "lesson": "1.8"
 },
 {
  "id": "newton-method",
  "term": "Newton's method",
  "meaning": "Finding a root by following the tangent to zero, and starting again from there.",
  "lesson": "1.8"
 },
 {
  "id": "stopping-rule",
  "term": "Stopping rule",
  "meaning": "The test that ends a search. It should say how far the answer can still be from the truth.",
  "lesson": "1.8"
 },
 {
  "id": "current-yield",
  "term": "Current yield",
  "meaning": "The coupon divided by the price. It ignores what you gain or lose when the bond pays back 100.",
  "lesson": "1.8"
 },
 {
  "id": "log-price",
  "term": "Log price",
  "meaning": "The logarithm of a price. Its changes are the log returns, so it grows by adding and not by multiplying.",
  "lesson": "1.9"
 },
 {
  "id": "forecast-error",
  "term": "Forecast error",
  "meaning": "What happens minus what was forecast. Part of it is luck still to come, and part is an input that was measured badly.",
  "lesson": "1.9"
 },
 {
  "id": "sample-space",
  "term": "Sample space",
  "meaning": "The list of everything that could happen, written so that exactly one entry does happen. Its entries are called outcomes.",
  "lesson": "2.1"
 },
 {
  "id": "event",
  "term": "Event",
  "meaning": "A set of outcomes that you give a name to, such as \"at least one fault is found\". It happens when the outcome is in the set.",
  "lesson": "2.1"
 },
 {
  "id": "complement",
  "term": "Complement",
  "meaning": "Everything in the sample space that is not in the event. Its probability is 1 minus that of the event.",
  "lesson": "2.1"
 },
 {
  "id": "permutation",
  "term": "Permutation",
  "meaning": "A choice of things in which the order counts, such as first, second and third place.",
  "lesson": "2.1"
 },
 {
  "id": "combination",
  "term": "Combination",
  "meaning": "A choice of things in which the order does not count, such as three stalls to check. Written C(n, k), read \"n choose k\".",
  "lesson": "2.1"
 },
 {
  "id": "factorial",
  "term": "Factorial",
  "meaning": "The number of ways to put n things in order: n × (n − 1) × … × 1, written n!. By agreement 0! = 1.",
  "lesson": "2.1"
 },
 {
  "id": "track-record",
  "term": "Track record",
  "meaning": "The list of past results that a manager or a strategy shows to investors.",
  "lesson": "2.1"
 },
 {
  "id": "conditional-probability",
  "term": "Conditional probability",
  "meaning": "The probability of A once you know that B has happened. Written P(A | B): of all the cases where B holds, the share where A holds too.",
  "lesson": "2.2"
 },
 {
  "id": "independent",
  "term": "Independent events",
  "meaning": "Events where knowing one does not change the probability of the other. Then the chance of both is the product of the two chances.",
  "lesson": "2.2"
 },
 {
  "id": "bayes-rule",
  "term": "Bayes' rule",
  "meaning": "The rule that turns P(evidence | claim) into P(claim | evidence). It needs the probability of the claim before the evidence.",
  "lesson": "2.2"
 },
 {
  "id": "prior",
  "term": "Prior",
  "meaning": "Your probability for a claim before you see the new evidence.",
  "lesson": "2.2"
 },
 {
  "id": "posterior",
  "term": "Posterior",
  "meaning": "Your probability for a claim after the evidence. It is the prior for the next piece of evidence.",
  "lesson": "2.2"
 },
 {
  "id": "false-alarm",
  "term": "False alarm rate",
  "meaning": "How often a test is positive when there is nothing to find. Also called the false positive rate.",
  "lesson": "2.2"
 },
 {
  "id": "power",
  "term": "Power",
  "meaning": "How often a test is positive when there is something to find. Also called the hit rate.",
  "lesson": "2.2"
 },
 {
  "id": "odds",
  "term": "Odds",
  "meaning": "The probability of a claim divided by the probability that it is false. A probability of 20% is odds of 1 to 4.",
  "lesson": "2.2"
 },
 {
  "id": "edge",
  "term": "Edge",
  "meaning": "A real advantage that makes money on average, as opposed to a lucky result.",
  "lesson": "2.2"
 },
 {
  "id": "backtest",
  "term": "Backtest",
  "meaning": "Running a trading rule on past data to see how it would have done.",
  "lesson": "2.2"
 },
 {
  "id": "random-variable",
  "term": "Random variable",
  "meaning": "A number attached to each outcome, such as the total of two dice or the payout of an option. Which number you get depends on chance.",
  "lesson": "2.3"
 },
 {
  "id": "distribution-function",
  "term": "Distribution function",
  "meaning": "F(x), the probability that the result is at most x. It exists for every random variable. Also called the cumulative distribution function, or CDF.",
  "lesson": "2.3"
 },
 {
  "id": "mass-function",
  "term": "Probability mass function",
  "meaning": "The list of probabilities of single values, for quantities that can only take separate values.",
  "lesson": "2.3"
 },
 {
  "id": "density",
  "term": "Density",
  "meaning": "Probability per unit of the axis, for quantities that can take any value. Areas under it are probabilities. Its height is not, and may exceed 1.",
  "lesson": "2.3"
 },
 {
  "id": "quantile",
  "term": "Quantile",
  "meaning": "The value that a given share of results stays at or below. The 99% quantile of a loss covers 99 cases out of 100.",
  "lesson": "2.3"
 },
 {
  "id": "value-at-risk",
  "term": "Value at Risk",
  "meaning": "A quantile of the loss over a set time. The 99% Value at Risk is the loss that 99 periods out of 100 do not exceed.",
  "lesson": "2.3"
 },
 {
  "id": "inverse-transform",
  "term": "Inverse transform sampling",
  "meaning": "Making draws from a distribution by feeding evenly spread random numbers between 0 and 1 into its quantile function.",
  "lesson": "2.3"
 },
 {
  "id": "indicator",
  "term": "Indicator",
  "meaning": "A random variable that is 1 if an event happens and 0 if not. Its expected value is the probability of the event.",
  "lesson": "2.4"
 },
 {
  "id": "linearity",
  "term": "Linearity of expectation",
  "meaning": "The expected value of a sum is the sum of the expected values, whether or not the parts depend on each other.",
  "lesson": "2.4"
 },
 {
  "id": "risk-limit-breach",
  "term": "Breach",
  "meaning": "A day on which the loss is larger than the risk limit. With a correct 99% limit, 1 day in 100 is a breach on average.",
  "lesson": "2.4"
 },
 {
  "id": "clustering",
  "term": "Clustering",
  "meaning": "Events that come in groups, such as large losses in a wild month. It leaves the average count alone and widens its spread.",
  "lesson": "2.4"
 },
 {
  "id": "newsvendor",
  "term": "Newsvendor problem",
  "meaning": "How much to stock when demand is random and leftovers are worth nothing. The best amount depends on the whole distribution of demand, not only on its average.",
  "lesson": "2.4"
 },
 {
  "id": "bernoulli",
  "term": "Bernoulli variable",
  "meaning": "The result of one try: 1 with probability p, 0 otherwise.",
  "lesson": "2.5"
 },
 {
  "id": "binomial",
  "term": "Binomial distribution",
  "meaning": "The number of successes in a fixed number of independent tries with the same chance.",
  "lesson": "2.5"
 },
 {
  "id": "geometric",
  "term": "Geometric distribution",
  "meaning": "The number of independent tries up to and including the first success.",
  "lesson": "2.5"
 },
 {
  "id": "poisson",
  "term": "Poisson distribution",
  "meaning": "The number of events in a stretch of time, when they come independently at a steady rate. Its average and its variance are equal.",
  "lesson": "2.5"
 },
 {
  "id": "memoryless",
  "term": "Memoryless",
  "meaning": "Having waited already tells you nothing about how much longer it will take. Counted in tries, only the geometric distribution is like this, and in continuous time only the exponential.",
  "lesson": "2.5"
 },
 {
  "id": "rate",
  "term": "Rate",
  "meaning": "The expected number of events per unit of time, such as 3 orders a minute.",
  "lesson": "2.5"
 },
 {
  "id": "overdispersion",
  "term": "Overdispersion",
  "meaning": "Counts that vary more than a Poisson model allows. Their variance is larger than their average.",
  "lesson": "2.5"
 },
 {
  "id": "uniform-distribution",
  "term": "Uniform distribution",
  "meaning": "Every value in a range is equally likely, and nothing outside it can happen.",
  "lesson": "2.6"
 },
 {
  "id": "exponential-distribution",
  "term": "Exponential distribution",
  "meaning": "The waiting time for something that is equally likely to happen at every moment, however long you have waited already.",
  "lesson": "2.6"
 },
 {
  "id": "normal-distribution",
  "term": "Normal distribution",
  "meaning": "The bell curve. It appears when many small independent effects are added up. Two numbers fix it: the mean and the standard deviation.",
  "lesson": "2.6"
 },
 {
  "id": "median",
  "term": "Median",
  "meaning": "The middle outcome: half of the outcomes lie below it and half above.",
  "lesson": "2.6"
 },
 {
  "id": "arrival-rate",
  "term": "Arrival rate",
  "meaning": "How many events happen per unit of time on average. One bus every 10 minutes is a rate of 0.1 per minute.",
  "lesson": "2.6"
 },
 {
  "id": "heavy-tail",
  "term": "Heavy tail",
  "meaning": "The chance of a value beyond x shrinks only like a power of x. Outcomes many times larger than usual then happen now and again.",
  "lesson": "2.7"
 },
 {
  "id": "tail-exponent",
  "term": "Tail exponent",
  "meaning": "The power α in a tail that falls like 1/x^α. The smaller it is, the heavier the tail, and the fewer averages exist.",
  "lesson": "2.7"
 },
 {
  "id": "pareto",
  "term": "Pareto distribution",
  "meaning": "A distribution with a smallest value and a pure power tail. Doubling the size always divides the chance by the same number.",
  "lesson": "2.7"
 },
 {
  "id": "student-t",
  "term": "Student t distribution",
  "meaning": "A bell with heavy tails. One way to make it is a normal whose volatility is itself random.",
  "lesson": "2.7"
 },
 {
  "id": "degrees-of-freedom",
  "term": "Degrees of freedom",
  "meaning": "The number ν that sets how heavy the tails of a Student t are. It is the tail exponent. Large ν means nearly normal.",
  "lesson": "2.7"
 },
 {
  "id": "moment",
  "term": "Moment",
  "meaning": "The average of a power of a random variable: the first gives the mean, the second the variance, the fourth the kurtosis.",
  "lesson": "2.7"
 },
 {
  "id": "kurtosis",
  "term": "Kurtosis",
  "meaning": "The average fourth power of the distance from the mean, counted in standard deviations. It is 3 for a normal and larger when tails are heavy.",
  "lesson": "2.7"
 },
 {
  "id": "expected-shortfall",
  "term": "Expected shortfall",
  "meaning": "The average loss on the days that are worse than the Value at Risk.",
  "lesson": "2.7"
 },
 {
  "id": "joint-distribution",
  "term": "Joint distribution",
  "meaning": "The chances of all pairs of values of two random quantities. It holds more than the two separate distributions.",
  "lesson": "2.8"
 },
 {
  "id": "marginal-distribution",
  "term": "Marginal distribution",
  "meaning": "The distribution of one quantity alone, found by adding up the joint chances over all values of the other.",
  "lesson": "2.8"
 },
 {
  "id": "covariance",
  "term": "Covariance",
  "meaning": "The average product of two distances from the mean. Positive when the two tend to be high together.",
  "lesson": "2.8"
 },
 {
  "id": "correlation",
  "term": "Correlation",
  "meaning": "Covariance counted in standard deviations. It lies between −1 and 1 and measures how well a straight line describes the link.",
  "lesson": "2.8"
 },
 {
  "id": "diversification",
  "term": "Diversification",
  "meaning": "The risk that disappears when assets that do not move in perfect step are held together.",
  "lesson": "2.8"
 },
 {
  "id": "long-short",
  "term": "Long-short trade",
  "meaning": "Buying one asset and selling another short for the same amount. What they have in common cancels.",
  "lesson": "2.8"
 },
 {
  "id": "multivariate-normal",
  "term": "Multivariate normal",
  "meaning": "Several quantities are jointly normal when every weighted sum of them is normal. Means and a covariance matrix then say everything.",
  "lesson": "2.9"
 },
 {
  "id": "covariance-matrix",
  "term": "Covariance matrix",
  "meaning": "A square table with the variance of each quantity on the diagonal and the covariance of each pair beside it.",
  "lesson": "2.9"
 },
 {
  "id": "mahalanobis",
  "term": "Mahalanobis distance",
  "meaning": "Distance from the middle of a cloud, measured in the cloud's own shape. It is the length of the independent draws behind a point.",
  "lesson": "2.9"
 },
 {
  "id": "conditional-distribution",
  "term": "Conditional distribution",
  "meaning": "The distribution of one quantity once you know the value of another.",
  "lesson": "2.9"
 },
 {
  "id": "regression-to-the-mean",
  "term": "Regression to the mean",
  "meaning": "When one of two linked quantities is extreme, the other is on average less extreme, because the link is not perfect.",
  "lesson": "2.9"
 },
 {
  "id": "hedge-ratio",
  "term": "Hedge ratio",
  "meaning": "How much of one asset to sell to cancel as much as possible of the risk of another.",
  "lesson": "2.9"
 },
 {
  "id": "stale-price",
  "term": "Stale price",
  "meaning": "An old price that is shown again because no new one has arrived. It looks like a move of zero.",
  "lesson": "2.9"
 },
 {
  "id": "conditional-expectation",
  "term": "Conditional expectation",
  "meaning": "The average over all outcomes that are still possible, given what you know. When the news changes, it changes.",
  "lesson": "2.10"
 },
 {
  "id": "tower-property",
  "term": "Tower property",
  "meaning": "The average of updated averages is the first average. You cannot expect your own best guess to move in one direction.",
  "lesson": "2.10"
 },
 {
  "id": "conditional-variance",
  "term": "Conditional variance",
  "meaning": "The variance that is still open once you know something.",
  "lesson": "2.10"
 },
 {
  "id": "total-variance",
  "term": "Law of total variance",
  "meaning": "Total variance is the average variance still open plus the variance of the updated guesses.",
  "lesson": "2.10"
 },
 {
  "id": "claim",
  "term": "Claim",
  "meaning": "A contract that pays an amount that depends on something not yet known, such as a price on a later day.",
  "lesson": "2.10"
 },
 {
  "id": "look-ahead",
  "term": "Look-ahead",
  "meaning": "The mistake of letting a test use information that was not yet known at the time. Its results are far too good.",
  "lesson": "2.10"
 },
 {
  "id": "moment-generating-function",
  "term": "Moment generating function",
  "meaning": "The average of e raised to s times a random quantity, for every number s. Its slopes at zero are the moments. It can be infinite.",
  "lesson": "2.11"
 },
 {
  "id": "characteristic-function",
  "term": "Characteristic function",
  "meaning": "The average of e raised to i times u times a random quantity: the average arrow when each value turns an arrow by u times itself. It always exists and fixes the distribution completely.",
  "lesson": "2.11"
 },
 {
  "id": "convolution",
  "term": "Convolution",
  "meaning": "The direct way to find the distribution of a sum: pair every value of one part with every value of the other and add up the probabilities.",
  "lesson": "2.11"
 },
 {
  "id": "imaginary-unit",
  "term": "Imaginary unit",
  "meaning": "The number i with i² = −1. Multiplying by e raised to iθ turns an arrow by the angle θ.",
  "lesson": "2.11"
 },
 {
  "id": "markov-inequality",
  "term": "Markov's inequality",
  "meaning": "For a quantity that is never negative: the chance of reaching a level is at most the average divided by that level.",
  "lesson": "2.12"
 },
 {
  "id": "chebyshev-inequality",
  "term": "Chebyshev's inequality",
  "meaning": "Whatever the shape, the chance of landing k or more standard deviations from the mean is at most 1 in k squared.",
  "lesson": "2.12"
 },
 {
  "id": "cantelli-inequality",
  "term": "Cantelli's inequality",
  "meaning": "Chebyshev for one side only: the chance of landing k or more standard deviations above the mean is at most 1 in 1 + k squared.",
  "lesson": "2.12"
 },
 {
  "id": "convex",
  "term": "Convex",
  "meaning": "Curved upwards, like a bowl. A straight line between two points of the graph never passes below the graph.",
  "lesson": "2.12"
 },
 {
  "id": "concave",
  "term": "Concave",
  "meaning": "Curved downwards, like a hill. The mirror image of convex.",
  "lesson": "2.12"
 },
 {
  "id": "jensen-inequality",
  "term": "Jensen's inequality",
  "meaning": "For a convex function, the average of the outcomes is at least the outcome of the average. For a concave one it is at most that.",
  "lesson": "2.12"
 },
 {
  "id": "time-value",
  "term": "Time value",
  "meaning": "The part of an option's price above what it would pay at the forward price. It is the value of not knowing where the price will end. Many people measure it from today's price instead.",
  "lesson": "2.12"
 },
 {
  "id": "central-limit-theorem",
  "term": "Central limit theorem",
  "meaning": "The sum of many independent draws from one distribution with a finite variance is close to normal, whatever the draws themselves look like.",
  "lesson": "2.14"
 },
 {
  "id": "converge-in-distribution",
  "term": "Convergence in distribution",
  "meaning": "The chance of ending at or below any level gets closer and closer to that chance under one fixed distribution. Levels that the fixed distribution hits exactly with positive chance do not count.",
  "lesson": "2.14"
 },
 {
  "id": "standardise",
  "term": "Standardise",
  "meaning": "Take away the mean and divide by the standard deviation, so that the result has mean 0 and standard deviation 1.",
  "lesson": "2.14"
 },
 {
  "id": "skewness",
  "term": "Skewness",
  "meaning": "How lopsided a distribution is: the average cube of the standardised value. Zero for a symmetric shape, negative when large losses are the rare extreme.",
  "lesson": "2.14"
 },
 {
  "id": "coverage",
  "term": "Coverage",
  "meaning": "How often a range that claims to hold the truth 95% of the time really does.",
  "lesson": "2.14"
 },
 {
  "id": "order-statistic",
  "term": "Order statistic",
  "meaning": "The value at a given place after sorting a sample: the smallest, the second smallest, up to the largest.",
  "lesson": "2.15"
 },
 {
  "id": "jacobian",
  "term": "Jacobian",
  "meaning": "The factor by which a change of variables stretches a small piece of length, area or volume.",
  "lesson": "2.15"
 },
 {
  "id": "sharpe-ratio",
  "term": "Sharpe ratio",
  "meaning": "The average yearly return above cash, divided by the yearly standard deviation of the returns.",
  "lesson": "2.15"
 },
 {
  "id": "estimator",
  "term": "Estimator",
  "meaning": "A rule that turns data into a guess for an unknown number. The rule is fixed, but its answer changes with the data.",
  "lesson": "3.1"
 },
 {
  "id": "bias",
  "term": "Bias",
  "meaning": "How far the average answer of a rule is from the truth, over many samples. More samples of the same kind do not remove it.",
  "lesson": "3.1"
 },
 {
  "id": "unbiased",
  "term": "Unbiased",
  "meaning": "Right on average: the mean of the rule's answers, over all possible samples, is the true value.",
  "lesson": "3.1"
 },
 {
  "id": "mean-squared-error",
  "term": "Mean squared error",
  "meaning": "The average squared distance between estimate and truth. It equals the squared bias plus the variance.",
  "lesson": "3.1"
 },
 {
  "id": "root-mean-squared-error",
  "term": "Typical error (RMSE)",
  "meaning": "The square root of the mean squared error, in the units of the thing you estimate.",
  "lesson": "3.1"
 },
 {
  "id": "consistent",
  "term": "Consistent estimator",
  "meaning": "A rule whose answer settles on the truth as the sample grows without limit.",
  "lesson": "3.1"
 },
 {
  "id": "delta-method",
  "term": "Delta method",
  "meaning": "The standard error of a function of an estimate is about the slope of the function times the standard error of the estimate.",
  "lesson": "3.1"
 },
 {
  "id": "shrinkage",
  "term": "Shrinkage",
  "meaning": "Pulling an estimate towards a fixed value on purpose. It adds some bias and removes more variance.",
  "lesson": "3.1"
 },
 {
  "id": "score",
  "term": "Score",
  "meaning": "The slope of the log-likelihood in the parameter. At the best value it is zero.",
  "lesson": "3.2"
 },
 {
  "id": "fisher-information",
  "term": "Fisher information",
  "meaning": "How sharply one observation bends the log-likelihood on average. The more of it, the smaller the error of the estimate.",
  "lesson": "3.2"
 },
 {
  "id": "likelihood-range",
  "term": "Likelihood range",
  "meaning": "All parameter values whose log-likelihood is at most 1.92 below the best. If the model is right and the sample is large, it holds the truth in about 95% of cases.",
  "lesson": "3.2"
 },
 {
  "id": "null-hypothesis",
  "term": "Null hypothesis",
  "meaning": "The claim that a test puts on trial, usually that nothing happened. The test asks how surprising the data would be if it were true.",
  "lesson": "3.3"
 },
 {
  "id": "p-value",
  "term": "p-value",
  "meaning": "The chance of a result at least as far out as yours, if the claim under test were true. It is not the chance that the claim is true.",
  "lesson": "3.3"
 },
 {
  "id": "significant",
  "term": "Significant",
  "meaning": "Said of a result whose p-value is below a limit chosen in advance, often 5%. It does not mean large or important.",
  "lesson": "3.3"
 },
 {
  "id": "bonferroni",
  "term": "Bonferroni correction",
  "meaning": "With m tests, demand a p-value below 5% divided by m. The chance of any false alarm is then at most 5%, however the tests are linked.",
  "lesson": "3.3"
 },
 {
  "id": "false-discovery-rate",
  "term": "False discovery rate",
  "meaning": "The average share of the reported finds that are false. The Benjamini-Hochberg rule keeps it below a limit you choose.",
  "lesson": "3.3"
 },
 {
  "id": "beta-distribution",
  "term": "Beta distribution",
  "meaning": "A family of curves for an unknown share between 0 and 1. Beta(a, b) is like having seen a successes and b failures already.",
  "lesson": "3.4"
 },
 {
  "id": "precision",
  "term": "Precision",
  "meaning": "One divided by the variance. When independent normal pieces of information are combined, their precisions add up.",
  "lesson": "3.4"
 },
 {
  "id": "credible-interval",
  "term": "95% credible range",
  "meaning": "A range that holds the unknown number with a probability of 95%, given the data and the belief you started from.",
  "lesson": "3.4"
 },
 {
  "id": "empirical-bayes",
  "term": "Empirical Bayes",
  "meaning": "Estimating the starting belief from many similar cases, and then using it for each one of them.",
  "lesson": "3.4"
 },
 {
  "id": "r-squared",
  "term": "R²",
  "meaning": "The share of the variation in the data that a regression removes. It never falls when a column is added, so a high value alone proves little.",
  "lesson": "3.5"
 },
 {
  "id": "leverage",
  "term": "Leverage",
  "meaning": "How strongly a single point can pull the fitted line. It is large for points whose input lies far from the average input.",
  "lesson": "3.5"
 },
 {
  "id": "omitted-variable",
  "term": "Omitted variable",
  "meaning": "Something that matters for the result, moves together with an input, and is missing from the regression. The slope of that input then carries its effect too.",
  "lesson": "3.5"
 },
 {
  "id": "collinear",
  "term": "Collinear",
  "meaning": "Said of inputs that move almost together. The data then cannot tell their effects apart, and both slopes get large standard errors.",
  "lesson": "3.5"
 },
 {
  "id": "residual-degrees",
  "term": "Degrees of freedom of a regression",
  "meaning": "The number of data points minus the number of coefficients that were fitted to them. It is what remains to measure the noise with.",
  "lesson": "3.5"
 },
 {
  "id": "beta",
  "term": "Beta",
  "meaning": "The slope of an asset's return on the market's return. With a beta of 1.2 the asset moves 1.2% on average when the market moves 1%.",
  "lesson": "3.6"
 },
 {
  "id": "alpha",
  "term": "Alpha",
  "meaning": "The average return that is left after the part explained by the factors in the model. It depends on which factors you put in.",
  "lesson": "3.6"
 },
 {
  "id": "own-risk",
  "term": "Own risk",
  "meaning": "The part of an asset's moves that the market and other common influences do not explain. It averages out in a large portfolio. Also called idiosyncratic risk.",
  "lesson": "3.6"
 },
 {
  "id": "factor-model",
  "term": "Factor model",
  "meaning": "A regression of returns on a few common influences, such as the market. Each influence is a factor, and each asset has its own slope on it.",
  "lesson": "3.6"
 },
 {
  "id": "uneven-variance",
  "term": "Uneven variance",
  "meaning": "Errors that are larger on some days than on others. The technical word is heteroskedastic.",
  "lesson": "3.6"
 },
 {
  "id": "robust-error",
  "term": "Robust standard error",
  "meaning": "A standard error that stays right in large samples when the errors of a regression have uneven variance, or also when they are linked over time.",
  "lesson": "3.6"
 },
 {
  "id": "white-error",
  "term": "White standard error",
  "meaning": "A standard error for regression in which each day keeps its own squared residual. It allows for uneven variance, but not for days that are linked.",
  "lesson": "3.6"
 },
 {
  "id": "bootstrap",
  "term": "Bootstrap",
  "meaning": "A way to find error bars by drawing new samples from your own data, with replacement, and working out the estimate again each time.",
  "lesson": "3.7"
 },
 {
  "id": "resample",
  "term": "Resample",
  "meaning": "A new sample of the same size, drawn with replacement from the data. Some values come up several times and others not at all.",
  "lesson": "3.7"
 },
 {
  "id": "percentile-range",
  "term": "Percentile range",
  "meaning": "The simplest bootstrap range: the middle 95% of the estimates from all resamples.",
  "lesson": "3.7"
 },
 {
  "id": "block-bootstrap",
  "term": "Block bootstrap",
  "meaning": "A bootstrap for linked data. It draws whole runs of neighbouring days, so that the links inside each run survive.",
  "lesson": "3.7"
 },
 {
  "id": "paired-draws",
  "term": "Paired draws",
  "meaning": "Drawing the same days for all series that are compared, so that what they share cancels in the difference.",
  "lesson": "3.7"
 },
 {
  "id": "principal-component",
  "term": "Principal component",
  "meaning": "A direction in which a cloud of data varies the most, given that it stands at a right angle to the stronger ones before it. It is an eigenvector of the covariance matrix.",
  "lesson": "3.8"
 },
 {
  "id": "pca",
  "term": "Principal component analysis (PCA)",
  "meaning": "Replacing many quantities that move together by a few directions that carry most of the variance.",
  "lesson": "3.8"
 },
 {
  "id": "direction-score",
  "term": "Score on a direction",
  "meaning": "The one number that says how far a data point lies along a direction: its shadow on that line, counted from the average.",
  "lesson": "3.8"
 },
 {
  "id": "explained-variance",
  "term": "Explained share of variance",
  "meaning": "The eigenvalue of a direction divided by the sum of all eigenvalues.",
  "lesson": "3.8"
 },
 {
  "id": "level-slope-bend",
  "term": "Level, slope and curvature",
  "meaning": "Three typical moves of an interest rate curve: all rates together, short against long ones, and the middle against both ends.",
  "lesson": "3.8"
 },
 {
  "id": "stationary",
  "term": "Stationary",
  "meaning": "A series whose average and spread stay the same over time, and whose links depend only on how far apart two days are.",
  "lesson": "3.9"
 },
 {
  "id": "white-noise",
  "term": "White noise",
  "meaning": "A series with average zero, constant spread and no correlation between different days.",
  "lesson": "3.9"
 },
 {
  "id": "ar-model",
  "term": "AR(1) model",
  "meaning": "Autoregression: each day keeps a fixed share of yesterday's distance from the usual level, plus a fresh shock.",
  "lesson": "3.9"
 },
 {
  "id": "ma-model",
  "term": "MA(1) model",
  "meaning": "Moving average: each day is a fresh shock plus a share of yesterday's shock. Its memory ends after one day.",
  "lesson": "3.9"
 },
 {
  "id": "arma-model",
  "term": "ARMA model",
  "meaning": "A series that both keeps a share of its last value and shares shocks with it. Its first correlation is not tied to that share, and later ones fade by it.",
  "lesson": "3.9"
 },
 {
  "id": "half-life",
  "term": "Half-life",
  "meaning": "The time after which half of a distance from the usual level is gone, on average.",
  "lesson": "3.9"
 },
 {
  "id": "effective-days",
  "term": "Effective number of days",
  "meaning": "How many independent days would give an equally exact average as the linked days that you have.",
  "lesson": "3.9"
 },
 {
  "id": "unit-root",
  "term": "Unit root",
  "meaning": "The case φ = 1: a shock is never forgotten, as in a random walk. The changes of the series are stationary, its level is not.",
  "lesson": "3.10"
 },
 {
  "id": "integrated-series",
  "term": "Integrated series, I(1)",
  "meaning": "A series that is not stationary itself, while its changes from day to day are.",
  "lesson": "3.10"
 },
 {
  "id": "spurious-regression",
  "term": "Spurious regression",
  "meaning": "A regression between unrelated wandering series that reports a strong link. The usual t ratio grows with the number of days.",
  "lesson": "3.10"
 },
 {
  "id": "dickey-fuller",
  "term": "Dickey-Fuller test",
  "meaning": "Regress today's change on yesterday's level. A strongly negative ratio speaks against a random walk. It needs its own table, not the normal one.",
  "lesson": "3.10"
 },
 {
  "id": "cointegration",
  "term": "Cointegration",
  "meaning": "Two wandering series are cointegrated if some combination y − βx of them is stationary.",
  "lesson": "3.10"
 },
 {
  "id": "two-step-test",
  "term": "Two-step test (Engle-Granger)",
  "meaning": "First fit the slope between two series, then test whether the gap comes back. The limit is stricter than for one series, because the slope was chosen to make the gap calm.",
  "lesson": "3.10"
 },
 {
  "id": "volatility-clustering",
  "term": "Volatility clustering",
  "meaning": "Large moves tend to be followed by large moves, and small ones by small ones, in either direction.",
  "lesson": "3.11"
 },
 {
  "id": "conditional-variance-model",
  "term": "Expected variance (for the next day)",
  "meaning": "The variance of the next return, given everything known today. In these models it changes every day.",
  "lesson": "3.11"
 },
 {
  "id": "ewma",
  "term": "EWMA",
  "meaning": "Exponentially weighted moving average: today's variance is a share λ of yesterday's variance plus the rest of yesterday's squared return. Old days fade out by the factor λ.",
  "lesson": "3.11"
 },
 {
  "id": "arch-model",
  "term": "ARCH model",
  "meaning": "The variance of the next day is a constant plus a share of recent squared returns.",
  "lesson": "3.11"
 },
 {
  "id": "garch-model",
  "term": "GARCH(1,1) model",
  "meaning": "The variance of the next day is a constant, plus a share α of the last squared return, plus a share β of the last variance.",
  "lesson": "3.11"
 },
 {
  "id": "persistence",
  "term": "Persistence",
  "meaning": "The sum α + β in a GARCH model: the share of a jump in variance that is left after one day.",
  "lesson": "3.11"
 },
 {
  "id": "asymmetry-of-volatility",
  "term": "Leverage effect",
  "meaning": "A fall raises the volatility more than a rise of the same size does.",
  "lesson": "3.11"
 },
 {
  "id": "sample-covariance",
  "term": "Sample covariance matrix",
  "meaning": "The covariance matrix computed from the days you have. Each entry is right on average, and noisy.",
  "lesson": "3.12"
 },
 {
  "id": "shrinkage-target",
  "term": "Target (of shrinkage)",
  "meaning": "A simple table without noise, towards which the estimated table is pulled.",
  "lesson": "3.12"
 },
 {
  "id": "shrinkage-intensity",
  "term": "Shrinkage intensity",
  "meaning": "The share of the estimate that is replaced by the target, between 0 and 1.",
  "lesson": "3.12"
 },
 {
  "id": "on-paper",
  "term": "In-sample risk",
  "meaning": "The risk of a portfolio on the same days that were used to choose it. It is too low.",
  "lesson": "3.12"
 },
 {
  "id": "copula",
  "term": "Copula",
  "meaning": "The link between quantities without the quantities themselves: the joint distribution of their ranks, each spread evenly between 0 and 1.",
  "lesson": "3.13"
 },
 {
  "id": "gaussian-copula",
  "term": "Gaussian copula",
  "meaning": "The link inside a joint normal, used with any distributions for the single quantities. Extreme values hardly ever come together.",
  "lesson": "3.13"
 },
 {
  "id": "t-copula",
  "term": "Student t copula",
  "meaning": "The link inside a joint Student t. One common wildness hits all quantities, so extreme values come together.",
  "lesson": "3.13"
 },
 {
  "id": "tail-dependence",
  "term": "Tail dependence",
  "meaning": "The chance that B has an extremely bad day given that A has one, in the limit of ever rarer days.",
  "lesson": "3.13"
 },
 {
  "id": "kendall-tau",
  "term": "Kendall's tau",
  "meaning": "The share of pairs of days on which two quantities move the same way, less the share on which they move in opposite ways. It uses only the order of the values.",
  "lesson": "3.13"
 },
 {
  "id": "state-space-model",
  "term": "State-space model",
  "meaning": "A model in two lines: how a hidden quantity moves, and how a reading of it comes about.",
  "lesson": "3.14"
 },
 {
  "id": "hidden-state",
  "term": "Hidden state",
  "meaning": "The quantity you want to know and never see directly, such as a true level or a true hedge ratio.",
  "lesson": "3.14"
 },
 {
  "id": "kalman-filter",
  "term": "Kalman filter",
  "meaning": "A rule that keeps a belief about a hidden state up to date: predict, compare with the reading, move by a share of the surprise.",
  "lesson": "3.14"
 },
 {
  "id": "kalman-gain",
  "term": "Kalman gain",
  "meaning": "The factor between a surprise and the change of the belief. It is large if the belief is uncertain and the reading exact.",
  "lesson": "3.14"
 },
 {
  "id": "innovation",
  "term": "Surprise (innovation)",
  "meaning": "The reading less what was expected just before it.",
  "lesson": "3.14"
 },
 {
  "id": "smoother",
  "term": "Smoother",
  "meaning": "An estimate of a past hidden state that also uses later readings. It is better than the filter, and of no use for decisions in real time.",
  "lesson": "3.14"
 },
 {
  "id": "random-walk",
  "term": "Random walk",
  "meaning": "A path built by adding up independent random steps. In the simple random walk each step is one up or one down.",
  "lesson": "4.1"
 },
 {
  "id": "random-process",
  "term": "Random process",
  "meaning": "A random quantity that is followed over time, such as a score after each game. Also called a stochastic process.",
  "lesson": "4.1"
 },
 {
  "id": "recurrent",
  "term": "Recurrent",
  "meaning": "Certain to come back to where it was, again and again, however far away it has been.",
  "lesson": "4.1"
 },
 {
  "id": "arcsine-law",
  "term": "Arcsine law",
  "meaning": "In a long fair game, the share of time that one side leads is most often close to 0% or to 100%, and rarely close to one half.",
  "lesson": "4.1"
 },
 {
  "id": "square-root-rule",
  "term": "Square-root-of-time rule",
  "meaning": "Independent moves with the same spread add up to a typical move that grows with the square root of the time.",
  "lesson": "4.1"
 },
 {
  "id": "variance-ratio",
  "term": "Variance ratio",
  "meaning": "The variance of moves over k days, divided by k times the variance of one-day moves. It is 1 for a random walk.",
  "lesson": "4.1"
 },
 {
  "id": "gamblers-ruin",
  "term": "Gambler's ruin",
  "meaning": "The question whether a walk hits zero before it hits a goal, and how long that takes.",
  "lesson": "4.2"
 },
 {
  "id": "absorbing",
  "term": "Absorbing barrier",
  "meaning": "A level at which the walk ends for good, such as zero money.",
  "lesson": "4.2"
 },
 {
  "id": "first-step",
  "term": "First-step analysis",
  "meaning": "Find an unknown chance by looking at what the first step does, and at the same question from there.",
  "lesson": "4.2"
 },
 {
  "id": "survivorship",
  "term": "Survivorship bias",
  "meaning": "Studying only what is still there today, and forgetting what has disappeared.",
  "lesson": "4.2"
 },
 {
  "id": "bold-play",
  "term": "Bold play",
  "meaning": "Staking all you have, or only what is missing to the goal if that is less.",
  "lesson": "4.2"
 },
 {
  "id": "markov-chain",
  "term": "Markov chain",
  "meaning": "A walk between states in which the chances for the next step depend only on where you are now.",
  "lesson": "4.3"
 },
 {
  "id": "state",
  "term": "State",
  "meaning": "The list of facts you must know today so that the past tells you nothing more about the future. In a chain it is the place where the walker is.",
  "lesson": "4.3"
 },
 {
  "id": "transition-matrix",
  "term": "Transition matrix",
  "meaning": "The table of a Markov chain: row i holds the chances to go from state i to each state. Every row adds up to 1.",
  "lesson": "4.3"
 },
 {
  "id": "stationary-distribution",
  "term": "Stationary distribution",
  "meaning": "Shares of the states that one step does not change: as much flows into every state as flows out.",
  "lesson": "4.3"
 },
 {
  "id": "irreducible",
  "term": "Irreducible",
  "meaning": "Said of a chain in which every state can be reached from every other one, in some number of steps.",
  "lesson": "4.3"
 },
 {
  "id": "aperiodic",
  "term": "Aperiodic",
  "meaning": "Said of a chain without a forced rhythm: the possible numbers of steps for a return have no common divisor above 1.",
  "lesson": "4.3"
 },
 {
  "id": "positive-recurrent",
  "term": "Positive recurrent",
  "meaning": "Said of a state to which the chain returns for certain, after a finite number of steps on average.",
  "lesson": "4.3"
 },
 {
  "id": "null-recurrent",
  "term": "Null recurrent",
  "meaning": "Said of a state to which the chain returns for certain, but with an infinite average waiting time.",
  "lesson": "4.3"
 },
 {
  "id": "absorbing-state",
  "term": "Absorbing state",
  "meaning": "A state that is never left again, such as a default.",
  "lesson": "4.3"
 },
 {
  "id": "coupling",
  "term": "Coupling",
  "meaning": "Letting two random walks run side by side with linked draws, to compare them.",
  "lesson": "4.3"
 },
 {
  "id": "detailed-balance",
  "term": "Detailed balance",
  "meaning": "Between every two states, as much flows one way as the other. It is enough for a stationary distribution, and it is not needed.",
  "lesson": "4.3"
 },
 {
  "id": "poisson-process",
  "term": "Poisson process",
  "meaning": "Events that come at a steady average rate, where what happens in one stretch of time says nothing about any other stretch.",
  "lesson": "4.4"
 },
 {
  "id": "counting-process",
  "term": "Counting process",
  "meaning": "The number of events so far, followed over time. It stays flat and goes up by one at each event.",
  "lesson": "4.4"
 },
 {
  "id": "independent-increments",
  "term": "Independent increments",
  "meaning": "What happens in one stretch of time tells you nothing about any stretch that does not overlap it.",
  "lesson": "4.4"
 },
 {
  "id": "thinning",
  "term": "Thinning",
  "meaning": "Sorting random events into kinds by an independent coin toss. Each kind is again a Poisson process, and the kinds are independent.",
  "lesson": "4.4"
 },
 {
  "id": "compound-poisson",
  "term": "Compound Poisson process",
  "meaning": "The running total of random amounts that arrive at the times of a Poisson process, such as claims or price jumps.",
  "lesson": "4.4"
 },
 {
  "id": "compensator",
  "term": "Compensator",
  "meaning": "The part of a process that you can expect in advance, such as rate times time for a count. Take it away and the average change is zero: a fair game is left.",
  "lesson": "4.4"
 },
 {
  "id": "self-exciting",
  "term": "Self-exciting process",
  "meaning": "Events that make further events more likely for a while, such as aftershocks.",
  "lesson": "4.4"
 },
 {
  "id": "filtration",
  "term": "Filtration",
  "meaning": "A list, moment by moment, of every yes-or-no question that can be answered by then. It only grows.",
  "lesson": "4.5"
 },
 {
  "id": "adapted",
  "term": "Adapted",
  "meaning": "A process is adapted if its value at each moment is known at that moment.",
  "lesson": "4.5"
 },
 {
  "id": "predictable",
  "term": "Predictable",
  "meaning": "Known one step before it is used, like a stake that is placed before the round starts.",
  "lesson": "4.5"
 },
 {
  "id": "natural-filtration",
  "term": "Natural filtration",
  "meaning": "What you know by watching one process and nothing else.",
  "lesson": "4.5"
 },
 {
  "id": "point-in-time",
  "term": "Point-in-time data",
  "meaning": "Data that keeps, for every figure, the day on which it was published and each later correction.",
  "lesson": "4.5"
 },
 {
  "id": "martingale",
  "term": "Martingale",
  "meaning": "A fair game: given all that is known now, the average of the next value is the value of now.",
  "lesson": "4.6"
 },
 {
  "id": "submartingale",
  "term": "Submartingale",
  "meaning": "A game that favours you: given what is known, the next value is on average at least the value of now.",
  "lesson": "4.6"
 },
 {
  "id": "supermartingale",
  "term": "Supermartingale",
  "meaning": "A game against you: given what is known, the next value is on average at most the value of now.",
  "lesson": "4.6"
 },
 {
  "id": "fair-walk",
  "term": "Fair random walk",
  "meaning": "A walk whose independent steps have an average of 0.",
  "lesson": "4.6"
 },
 {
  "id": "stopping-time",
  "term": "Stopping time",
  "meaning": "A random moment that you recognise when it comes, using only what is known by then.",
  "lesson": "4.7"
 },
 {
  "id": "stopped-process",
  "term": "Stopped process",
  "meaning": "A process that keeps its value from a stopping time on.",
  "lesson": "4.7"
 },
 {
  "id": "optional-stopping",
  "term": "Optional stopping theorem",
  "meaning": "Conditions under which a martingale has, at a stopping time, the same average as at the start.",
  "lesson": "4.7"
 },
 {
  "id": "doubling-strategy",
  "term": "Doubling strategy",
  "meaning": "Doubling the stake after each loss, so that the first win makes up for everything. It needs credit without limit.",
  "lesson": "4.7"
 },
 {
  "id": "uniformly-integrable",
  "term": "Uniformly integrable",
  "meaning": "A family of quantities whose far-out parts carry little of the average, for all members at once. It rules out that mass escapes to infinity.",
  "lesson": "4.7"
 },
 {
  "id": "sigma-algebra",
  "term": "Sigma-algebra",
  "meaning": "A list of events that is closed under \"not\" and under countable \"or\". Read it as all the yes-or-no questions that some information can answer.",
  "lesson": "5.1"
 },
 {
  "id": "atom",
  "term": "Atom (of a sigma-algebra)",
  "meaning": "A smallest non-empty event in a finite sigma-algebra. Outcomes in the same atom look the same to somebody with that information.",
  "lesson": "5.1"
 },
 {
  "id": "generated-sigma-algebra",
  "term": "Generated sigma-algebra",
  "meaning": "All the questions you can answer once you can answer the ones you started with.",
  "lesson": "5.1"
 },
 {
  "id": "borel-sets",
  "term": "Borel sets",
  "meaning": "All sets of numbers that can be built from intervals with countably many steps of \"not\", \"and\" and \"or\". Every set you will meet in practice is one of them.",
  "lesson": "5.1"
 },
 {
  "id": "countable",
  "term": "Countable",
  "meaning": "Small enough to be written as a list with a first, a second, a third entry and so on, even if the list never ends. The whole numbers and the fractions are countable. The points of a line are not.",
  "lesson": "5.1"
 },
 {
  "id": "barrier-option",
  "term": "Barrier option",
  "meaning": "An option that comes to life or dies when the price touches a set level before expiry.",
  "lesson": "5.1"
 },
 {
  "id": "measure",
  "term": "Measure",
  "meaning": "A rule that gives each event a size, such as a length, a count or a probability, so that the sizes of pieces that do not overlap add up.",
  "lesson": "5.2"
 },
 {
  "id": "probability-space",
  "term": "Probability space",
  "meaning": "The three things that a model of chance must name: the outcomes, the events, and the probability of each event.",
  "lesson": "5.2"
 },
 {
  "id": "lebesgue-measure",
  "term": "Lebesgue measure",
  "meaning": "Ordinary length, extended from intervals to all Borel sets of the line.",
  "lesson": "5.2"
 },
 {
  "id": "null-set",
  "term": "Null set",
  "meaning": "A set of size zero. It need not be empty. An event of probability zero is one.",
  "lesson": "5.2"
 },
 {
  "id": "point-mass",
  "term": "Point mass",
  "meaning": "The measure that puts a size of 1 on a single point and nothing anywhere else.",
  "lesson": "5.2"
 },
 {
  "id": "union-bound",
  "term": "Union bound",
  "meaning": "The chance that at least one of several events happens is at most the sum of their chances, however they are linked.",
  "lesson": "5.2"
 },
 {
  "id": "measurable",
  "term": "Measurable function",
  "meaning": "A quantity for which every question \"is it at most x?\" is an event. With less information: a quantity that the information settles.",
  "lesson": "5.3"
 },
 {
  "id": "lebesgue-integral",
  "term": "Lebesgue integral",
  "meaning": "The average, or total, that you get by asking how large the set is on which a function takes each value, instead of walking along the axis.",
  "lesson": "5.3"
 },
 {
  "id": "simple-function",
  "term": "Simple function",
  "meaning": "A function that takes only finitely many values. Its integral is a sum of value times size.",
  "lesson": "5.3"
 },
 {
  "id": "integrable",
  "term": "Integrable",
  "meaning": "Having a finite average distance from zero. Only then does a quantity have a well-behaved average.",
  "lesson": "5.3"
 },
 {
  "id": "call-spread",
  "term": "Call spread",
  "meaning": "A call bought and another with a higher strike sold. It pays the rise of the price between the two strikes and no more.",
  "lesson": "5.3"
 },
 {
  "id": "converge-on-average",
  "term": "Convergence on average",
  "meaning": "The average distance between the sequence and its limit shrinks to zero. In mean square, the average squared distance does.",
  "lesson": "5.4"
 },
 {
  "id": "monotone-convergence",
  "term": "Monotone convergence",
  "meaning": "If quantities of at least zero climb to a limit, their averages climb to the average of the limit.",
  "lesson": "5.4"
 },
 {
  "id": "dominated-convergence",
  "term": "Dominated convergence",
  "meaning": "If a sequence settles, and one quantity with a finite average covers every member of it, then the averages settle on the average of the limit.",
  "lesson": "5.4"
 },
 {
  "id": "fatou",
  "term": "Fatou's lemma",
  "meaning": "For quantities of at least zero, the average of the limit is at most the limit of the averages. Mass can get lost on the way, and none can appear.",
  "lesson": "5.4"
 },
 {
  "id": "digital-option",
  "term": "Digital option",
  "meaning": "A contract that pays a fixed amount if the price ends above a level, and nothing otherwise.",
  "lesson": "5.4"
 },
 {
  "id": "projection",
  "term": "Projection",
  "meaning": "The point of a line, a plane or a set of allowed answers that is closest to a given point. The way to it meets the set at a right angle.",
  "lesson": "5.5"
 },
 {
  "id": "orthogonal",
  "term": "Orthogonal",
  "meaning": "At a right angle. For two random quantities it means that the average of their product is zero.",
  "lesson": "5.5"
 },
 {
  "id": "basis-functions",
  "term": "Basis functions",
  "meaning": "A few chosen functions, such as 1, x and x², from which a regression builds its answer by weighting and adding them.",
  "lesson": "5.5"
 },
 {
  "id": "change-of-measure",
  "term": "Change of measure",
  "meaning": "Replacing the probabilities of a model by others on the same outcomes. Averages under the new ones are weighted averages under the old ones.",
  "lesson": "5.6"
 },
 {
  "id": "radon-nikodym",
  "term": "Radon-Nikodym derivative",
  "meaning": "The weight of each outcome that turns averages under one probability into averages under another. In finite cases: new probability divided by old.",
  "lesson": "5.6"
 },
 {
  "id": "absolutely-continuous",
  "term": "Absolutely continuous",
  "meaning": "One probability is absolutely continuous with respect to another if it gives zero to every event to which the other gives zero.",
  "lesson": "5.6"
 },
 {
  "id": "equivalent-measures",
  "term": "Equivalent probabilities",
  "meaning": "Two probabilities that agree on what is impossible. They may disagree on everything else.",
  "lesson": "5.6"
 },
 {
  "id": "importance-sampling",
  "term": "Importance sampling",
  "meaning": "Simulating from other probabilities than the ones you want, so that rare and costly outcomes come up often, and weighting each draw to make up for it.",
  "lesson": "5.6"
 },
 {
  "id": "effective-draws",
  "term": "Effective number of draws",
  "meaning": "How many equally weighted draws a weighted sample is worth. A few very large weights make it small.",
  "lesson": "5.6"
 },
 {
  "id": "progressively-measurable",
  "term": "Progressively measurable",
  "meaning": "Said of a process whose whole path up to each moment, seen as one object, is known at that moment. Slightly stronger than adapted.",
  "lesson": "5.7"
 },
 {
  "id": "usual-conditions",
  "term": "Usual conditions",
  "meaning": "Two properties of a growing body of information: everything of probability zero counts as known, and nothing new is learned in the instant after a moment.",
  "lesson": "5.7"
 },
 {
  "id": "right-continuous-filtration",
  "term": "Right-continuous filtration",
  "meaning": "Information without a gap just after a moment: whatever is known at every later time, however close, is known now.",
  "lesson": "5.7"
 },
 {
  "id": "right-continuous-path",
  "term": "Right-continuous path",
  "meaning": "A path whose value at each moment is the limit of the values just after it. It may jump, and at the jump it already has the new value.",
  "lesson": "5.7"
 },
 {
  "id": "version",
  "term": "Version of a process",
  "meaning": "Another process that agrees with the first with probability one at each fixed time.",
  "lesson": "5.7"
 },
 {
  "id": "zero-one-law",
  "term": "Zero-one law",
  "meaning": "A theorem which says that every event of a certain kind has probability 0 or 1.",
  "lesson": "5.7"
 },
 {
  "id": "rescaled-walk",
  "term": "Rescaled walk",
  "meaning": "A random walk squeezed into one unit of time, with its height divided by the square root of the number of steps.",
  "lesson": "6.1"
 },
 {
  "id": "donsker",
  "term": "Donsker's theorem",
  "meaning": "Rescaled walks whose steps are independent, with one distribution, mean 0 and variance 1, turn into Brownian motion, whatever a single step looks like. The central limit theorem for whole paths.",
  "lesson": "6.1"
 },
 {
  "id": "functional",
  "term": "Functional",
  "meaning": "A question about a whole path whose answer is one number, such as its end, its average or its highest point.",
  "lesson": "6.1"
 },
 {
  "id": "tick",
  "term": "Tick",
  "meaning": "The smallest step by which a price can change.",
  "lesson": "6.1"
 },
 {
  "id": "increment",
  "term": "Increment",
  "meaning": "The move of a process over a span of time: its value at the end minus its value at the start.",
  "lesson": "6.2"
 },
 {
  "id": "gaussian-process",
  "term": "Gaussian process",
  "meaning": "A random path for which every weighted sum of finitely many of its values is normal. Its means and covariances then say everything about the values at any set of times.",
  "lesson": "6.2"
 },
 {
  "id": "covariance-function",
  "term": "Covariance function",
  "meaning": "The covariance of the values of a process at two times, as a function of the two times. For Brownian motion it is the smaller time.",
  "lesson": "6.2"
 },
 {
  "id": "difference-quotient",
  "term": "Difference quotient",
  "meaning": "The move over a short time divided by that time: the average speed over the span. If it settles as the time shrinks, its limit is the derivative.",
  "lesson": "6.3"
 },
 {
  "id": "nowhere-differentiable",
  "term": "Nowhere differentiable",
  "meaning": "Said of a path that has no slope at any time. Zooming in never turns it into a straight line.",
  "lesson": "6.3"
 },
 {
  "id": "self-similar",
  "term": "Self-similar",
  "meaning": "A random path is self-similar if a stretched piece of it has the same law as the whole. For Brownian motion, time is stretched by c and height by the square root of c.",
  "lesson": "6.3"
 },
 {
  "id": "price-range",
  "term": "Range",
  "meaning": "The highest minus the lowest value of a path over a span of time.",
  "lesson": "6.3"
 },
 {
  "id": "total-variation",
  "term": "Total variation",
  "meaning": "The total distance a path travels up and down, found with ever finer steps. For a Brownian path it is infinite over any span of time.",
  "lesson": "6.4"
 },
 {
  "id": "mesh",
  "term": "Mesh",
  "meaning": "The length of the longest piece when a span of time is cut into pieces.",
  "lesson": "6.4"
 },
 {
  "id": "mean-square",
  "term": "Convergence in mean square",
  "meaning": "The average squared distance from the limit goes to 0. It implies convergence in probability.",
  "lesson": "6.4"
 },
 {
  "id": "realised-variance",
  "term": "Realised variance",
  "meaning": "The sum of the squared log returns of a price over a period. Divided by the length of the period, its root is the realised volatility.",
  "lesson": "6.4"
 },
 {
  "id": "bid-ask-bounce",
  "term": "Bid-ask bounce",
  "meaning": "Trades happen a little above or a little below the fair price, depending on who was in a hurry. The price jumps back and forth without any news.",
  "lesson": "6.4"
 },
 {
  "id": "markov-property",
  "term": "Markov property",
  "meaning": "Once you know the present value, the past tells you nothing more about the future.",
  "lesson": "6.5"
 },
 {
  "id": "transition-density",
  "term": "Transition density",
  "meaning": "The density of the later value, given the value now.",
  "lesson": "6.5"
 },
 {
  "id": "exponential-martingale",
  "term": "Exponential martingale",
  "meaning": "The exponential of a Brownian path with a correction in the exponent that keeps its average level.",
  "lesson": "6.5"
 },
 {
  "id": "hitting-time",
  "term": "Hitting time",
  "meaning": "The first moment at which a path reaches a given level. Also called first passage time.",
  "lesson": "6.6"
 },
 {
  "id": "strong-markov-property",
  "term": "Strong Markov property",
  "meaning": "A Brownian path starts afresh not only at a fixed time but also at a random moment, if you can tell at every moment, without the future, whether it has come.",
  "lesson": "6.6"
 },
 {
  "id": "reflection-principle",
  "term": "Reflection principle",
  "meaning": "Once a Brownian path without drift has touched a level, its way on and the mirror image of that way are equally likely. So it touches a level twice as often as it ends beyond it.",
  "lesson": "6.6"
 },
 {
  "id": "running-maximum",
  "term": "Running maximum",
  "meaning": "The highest point that a path has reached so far.",
  "lesson": "6.6"
 },
 {
  "id": "discrete-monitoring",
  "term": "Discrete monitoring",
  "meaning": "Checking a level only at certain moments, such as once a day at the close, and not all the time.",
  "lesson": "6.6"
 },
 {
  "id": "brownian-bridge",
  "term": "Brownian bridge",
  "meaning": "Brownian motion between two known points: a random path whose start and end are fixed.",
  "lesson": "6.7"
 },
 {
  "id": "bridge-midpoint",
  "term": "Midpoint of a bridge",
  "meaning": "Between two known points of a Brownian path, the middle is normal around their average, with a variance of a quarter of the time between them.",
  "lesson": "6.7"
 },
 {
  "id": "levy-construction",
  "term": "Lévy's construction",
  "meaning": "Building a Brownian path by filling in midpoints, level by level. The changes shrink so fast that the lines settle on a continuous path.",
  "lesson": "6.7"
 },
 {
  "id": "uniform-convergence",
  "term": "Uniform convergence",
  "meaning": "Curves settle on a limit so that the largest gap anywhere goes to zero. If the curves are continuous, the limit is too.",
  "lesson": "6.7"
 },
 {
  "id": "correlated-brownian-motions",
  "term": "Correlated Brownian motions",
  "meaning": "Brownian motions whose moves over the same stretch of time are jointly normal with a fixed correlation, and are independent over separate stretches.",
  "lesson": "6.8"
 },
 {
  "id": "covariation",
  "term": "Covariation",
  "meaning": "What the products of the moves of two paths add up to when the time is cut ever finer. For two Brownian paths it is their correlation times the time.",
  "lesson": "6.8"
 },
 {
  "id": "gap-of-two-prices",
  "term": "Gap, or spread, of two prices",
  "meaning": "What you hold when you own one asset and have sold another. It moves with whatever the two do not share.",
  "lesson": "6.8"
 },
 {
  "id": "chain-rule",
  "term": "Chain rule",
  "meaning": "For a smooth path, the change of a function of it is slope times move, added up over all moves.",
  "lesson": "7.1"
 },
 {
  "id": "second-order-term",
  "term": "Second-order term",
  "meaning": "The part of a small change that comes from the bend: half the second derivative times the squared move.",
  "lesson": "7.1"
 },
 {
  "id": "ito-integral",
  "term": "Itô integral",
  "meaning": "The total gain from holding a changing position in something that moves like Brownian motion, with each position fixed before the move it earns.",
  "lesson": "7.2"
 },
 {
  "id": "simple-strategy",
  "term": "Simple strategy",
  "meaning": "A position that changes only at finitely many times. Between two changes it stays as it was fixed at the earlier one.",
  "lesson": "7.2"
 },
 {
  "id": "integrand",
  "term": "Integrand",
  "meaning": "What is multiplied by each small move before adding up. In this module it is the position that is held.",
  "lesson": "7.2"
 },
 {
  "id": "stratonovich-integral",
  "term": "Stratonovich integral",
  "meaning": "The limit you get when each position is the average of its values before and after the move. It follows the ordinary chain rule, and nobody can trade it.",
  "lesson": "7.2"
 },
 {
  "id": "ito-isometry",
  "term": "Itô isometry",
  "meaning": "The average squared gain equals the average of the squared position, added up over time.",
  "lesson": "7.3"
 },
 {
  "id": "square-integrable",
  "term": "Square-integrable",
  "meaning": "The average of the square is finite. For a position held over time: the average of its square, added up over time, is finite.",
  "lesson": "7.3"
 },
 {
  "id": "ito-process",
  "term": "Itô process",
  "meaning": "A random path built from two parts: a drift part added up over time, and a noise part added up over the moves of a Brownian motion.",
  "lesson": "7.4"
 },
 {
  "id": "log-growth",
  "term": "Growth of the logarithm",
  "meaning": "The change of the log of a price. It decides where the middle outcome ends, and it lies below the average return by half the squared volatility.",
  "lesson": "7.4"
 },
 {
  "id": "local-time",
  "term": "Local time",
  "meaning": "A clock that runs only while a path is at one level. It takes the place of the second derivative when a function has a kink there.",
  "lesson": "7.4"
 },
 {
  "id": "product-rule",
  "term": "Itô's product rule",
  "meaning": "The change of a product is each factor times the change of the other, plus the product of the two changes. For rough paths the last part does not vanish.",
  "lesson": "7.5"
 },
 {
  "id": "integration-by-parts",
  "term": "Integration by parts",
  "meaning": "The product rule, solved for one of its two integrals. It trades an integral you cannot do for one that you can.",
  "lesson": "7.5"
 },
 {
  "id": "discounted-price",
  "term": "Discounted price",
  "meaning": "A price divided by the value of a savings account that started with 1. It measures the price in units of saved money.",
  "lesson": "7.5"
 },
 {
  "id": "midpoint-reading",
  "term": "Midpoint reading",
  "meaning": "Multiply each small move by the average of the position before and after it. On rough paths the limit is the Stratonovich integral.",
  "lesson": "7.6"
 },
 {
  "id": "euler-scheme",
  "term": "Euler scheme",
  "meaning": "Simulate an equation in small steps, with drift and noise size read at the start of each step. It follows the Itô reading.",
  "lesson": "7.6"
 },
 {
  "id": "heun-scheme",
  "term": "Heun scheme",
  "meaning": "Simulate in small steps, with the average of the values at the start and at a trial end of each step. With noise it follows the Stratonovich reading.",
  "lesson": "7.6"
 },
 {
  "id": "smooth-fast-noise",
  "term": "Smooth, fast noise",
  "meaning": "Noise that has a speed at every moment, but changes direction very quickly. As it gets faster, equations with it approach the Stratonovich reading.",
  "lesson": "7.6"
 },
 {
  "id": "local-martingale",
  "term": "Local martingale",
  "meaning": "A process that is a fair game as long as you stop it at one of a list of stopping times that grow beyond every limit. Without the stop its average may move.",
  "lesson": "7.7"
 },
 {
  "id": "strict-local-martingale",
  "term": "Strict local martingale",
  "meaning": "A local martingale that is not a martingale: fair at every instant, and not fair over a whole period.",
  "lesson": "7.7"
 },
 {
  "id": "localising-sequence",
  "term": "Localising sequence",
  "meaning": "Stopping times that grow beyond every limit, such that the process, stopped at any one of them, is a martingale.",
  "lesson": "7.7"
 },
 {
  "id": "price-bubble",
  "term": "Price bubble, in this mathematical sense",
  "meaning": "A price that is above the average of its own discounted later value under the pricing probabilities. It is a property of a model.",
  "lesson": "7.7"
 },
 {
  "id": "girsanov",
  "term": "Girsanov's theorem",
  "meaning": "If paths get the right weights, a Brownian motion with a drift becomes one without, on a finite period. The paths and their volatility stay as they are.",
  "lesson": "7.8"
 },
 {
  "id": "novikov",
  "term": "Novikov's condition",
  "meaning": "A test on the size of a drift that is enough for Girsanov's weights to average 1. It is not necessary.",
  "lesson": "7.8"
 },
 {
  "id": "density-process",
  "term": "Density process",
  "meaning": "The weight of a path as far as it is known at each moment: the best guess, under the old probabilities, of its final weight.",
  "lesson": "7.8"
 },
 {
  "id": "variance-risk-premium",
  "term": "Variance risk premium",
  "meaning": "The gap between the average realised variance under the pricing probabilities and under the real ones. Which one is subtracted from which differs between authors.",
  "lesson": "7.8"
 },
 {
  "id": "expected-variance",
  "term": "Expected variance",
  "meaning": "The average of the realised variance over a coming period. It depends on the probabilities used, while the realised variance of each path does not.",
  "lesson": "7.8"
 },
 {
  "id": "martingale-representation",
  "term": "Martingale representation",
  "meaning": "If all information comes from the path of a Brownian motion, every payoff with a finite variance is its average plus an Itô integral against that path.",
  "lesson": "7.9"
 },
 {
  "id": "unhedgeable-risk",
  "term": "Unhedgeable risk",
  "meaning": "The part of a payoff that no strategy in the traded assets can copy, because it comes from chance that does not show in their prices.",
  "lesson": "7.9"
 },
 {
  "id": "sde",
  "term": "Stochastic differential equation",
  "meaning": "A rule for the next small move of a random path: a part that can be planned on, times the time, plus a part that measures the luck, times a small Brownian move.",
  "lesson": "8.1"
 },
 {
  "id": "strong-solution",
  "term": "Strong solution",
  "meaning": "A path worked out from the given noise and the starting value alone, by following the rule.",
  "lesson": "8.1"
 },
 {
  "id": "weak-solution",
  "term": "Weak solution",
  "meaning": "A path together with some noise of its own that fit the rule. It fixes the probabilities, and the given noise need not determine the path.",
  "lesson": "8.1"
 },
 {
  "id": "pathwise-uniqueness",
  "term": "Pathwise uniqueness",
  "meaning": "Two solutions with the same noise and the same start are the same path, with probability 1.",
  "lesson": "8.1"
 },
 {
  "id": "uniqueness-in-law",
  "term": "Uniqueness in law",
  "meaning": "All solutions with the same start have the same probabilities, although their paths may differ.",
  "lesson": "8.1"
 },
 {
  "id": "lipschitz",
  "term": "Lipschitz condition",
  "meaning": "Two inputs that lie close together give outputs that lie close together: the gap grows by at most a fixed factor.",
  "lesson": "8.1"
 },
 {
  "id": "linear-growth",
  "term": "Linear growth condition",
  "meaning": "The size of a function stays below some straight line. For an equation it keeps the solution from running off to infinity.",
  "lesson": "8.1"
 },
 {
  "id": "explosion",
  "term": "Explosion",
  "meaning": "The path of an equation reaches infinity at a finite time, and the equation says nothing about what comes after.",
  "lesson": "8.1"
 },
 {
  "id": "geometric-brownian-motion",
  "term": "Geometric Brownian motion",
  "meaning": "A price whose percentage moves are a constant growth plus random shocks of constant size. Its logarithm is a Brownian motion with drift.",
  "lesson": "8.2"
 },
 {
  "id": "volatility-drag",
  "term": "Volatility drag",
  "meaning": "The growth that a typical path loses to its own swings: half the squared volatility a year.",
  "lesson": "8.2"
 },
 {
  "id": "rebalancing",
  "term": "Rebalancing",
  "meaning": "Trading back to fixed shares of a portfolio at regular times, by selling some of what rose and buying some of what fell.",
  "lesson": "8.2"
 },
 {
  "id": "ornstein-uhlenbeck",
  "term": "Ornstein-Uhlenbeck process",
  "meaning": "A random path that is pulled back to a usual level, the harder the further away it is, with luck of constant size.",
  "lesson": "8.3"
 },
 {
  "id": "mean-reversion",
  "term": "Mean reversion",
  "meaning": "The tendency of a quantity to come back to a usual level after it has moved away.",
  "lesson": "8.3"
 },
 {
  "id": "speed-of-return",
  "term": "Speed of return",
  "meaning": "The share of a gap that is closed per year, at the present speed. After ln 2 divided by this number, half of the gap is gone on average.",
  "lesson": "8.3"
 },
 {
  "id": "square-root-process",
  "term": "Square-root process",
  "meaning": "A random path that is pulled back to a usual level and whose luck goes with the root of its height. It never falls below zero. Also called CIR process.",
  "lesson": "8.4"
 },
 {
  "id": "feller-condition",
  "term": "Feller condition",
  "meaning": "Twice the speed of return times the usual level is at least the square of the luck. Then a square-root process that starts above zero never reaches zero.",
  "lesson": "8.4"
 },
 {
  "id": "gamma-distribution",
  "term": "Gamma distribution",
  "meaning": "A distribution on the numbers above zero with a shape and a scale. With shape 1 it is the exponential distribution, with a large shape it is close to a normal one.",
  "lesson": "8.4"
 },
 {
  "id": "generator",
  "term": "Generator",
  "meaning": "The rule that turns a function f into its expected rate of change along a random path, as a function of the point where the path is now.",
  "lesson": "8.5"
 },
 {
  "id": "backward-equation",
  "term": "Kolmogorov backward equation",
  "meaning": "The equation for the expected value of one later quantity, as a function of the starting point.",
  "lesson": "8.5"
 },
 {
  "id": "forward-equation",
  "term": "Kolmogorov forward equation",
  "meaning": "The equation that moves the density of a random path ahead in time, for one given start. Physicists call it the Fokker-Planck equation.",
  "lesson": "8.5"
 },
 {
  "id": "adjoint",
  "term": "Adjoint",
  "meaning": "The partner of a rule for functions: it lets one move the rule from one factor under an integral to the other. For a matrix it is the transpose.",
  "lesson": "8.5"
 },
 {
  "id": "probability-flow",
  "term": "Probability flow",
  "meaning": "The probability that crosses a point per unit of time, counted from left to right.",
  "lesson": "8.5"
 },
 {
  "id": "feynman-kac",
  "term": "Feynman-Kac formula",
  "meaning": "The link between an equation and an average: the solution at one point is the expected value of a later payment along random paths that start there, with discounting along the way.",
  "lesson": "8.6"
 },
 {
  "id": "killing",
  "term": "Killing",
  "meaning": "Reading a discount rate as a chance to disappear: a path is removed at a certain rate, and the survivors count in full. The average is the same as with discounting.",
  "lesson": "8.6"
 },
 {
  "id": "terminal-condition",
  "term": "Terminal condition",
  "meaning": "The known values of a solution at the final time, for example the payoff at expiry. The equation carries them back to earlier times.",
  "lesson": "8.6"
 },
 {
  "id": "strong-error",
  "term": "Strong error",
  "meaning": "The average distance between a simulated path and the true path that has the same luck, at the final time.",
  "lesson": "8.7"
 },
 {
  "id": "weak-error",
  "term": "Weak error",
  "meaning": "The distance between the average of a quantity over simulated paths and its true average.",
  "lesson": "8.7"
 },
 {
  "id": "milstein-scheme",
  "term": "Milstein scheme",
  "meaning": "Euler's rule for random paths with one more term, ½ b b′ (ΔB² − h), which removes the largest part of the miss of each step.",
  "lesson": "8.7"
 },
 {
  "id": "discretisation-error",
  "term": "Discretisation error",
  "meaning": "The part of an error that comes from steps of finite length. More paths do not make it smaller.",
  "lesson": "8.7"
 },
 {
  "id": "jump-diffusion",
  "term": "Jump-diffusion",
  "meaning": "A random path that wanders without gaps, as a diffusion does, and also makes sudden jumps at the times of a Poisson process.",
  "lesson": "8.8"
 },
 {
  "id": "compensated-process",
  "term": "Compensated process",
  "meaning": "A sum of jumps minus what can be expected of it in advance. What is left goes down steadily and up in jumps, or the other way round, and is a fair game.",
  "lesson": "8.8"
 },
 {
  "id": "value-function",
  "term": "Value function",
  "meaning": "The best result that is still possible, for every state and every time left.",
  "lesson": "8.9"
 },
 {
  "id": "dynamic-programming",
  "term": "Dynamic programming",
  "meaning": "Solving a problem of many decisions from the end: the best action now is the best for this step plus the value of what follows.",
  "lesson": "8.9"
 },
 {
  "id": "hjb-equation",
  "term": "Hamilton-Jacobi-Bellman equation (HJB)",
  "meaning": "The equation of the value function when one can steer all the time: the backward equation with the best action inserted at each point.",
  "lesson": "8.9"
 },
 {
  "id": "free-boundary",
  "term": "Free boundary",
  "meaning": "The line between acting and waiting. It is part of the solution and not given in advance.",
  "lesson": "8.9"
 },
 {
  "id": "smooth-fit",
  "term": "Smooth fit",
  "meaning": "At the best level the value meets the payoff with the same slope, without a corner.",
  "lesson": "8.9"
 },
 {
  "id": "feedback-rule",
  "term": "Feedback rule",
  "meaning": "An action that depends on the present state and the time left, and not on a plan made at the start.",
  "lesson": "8.9"
 },
 {
  "id": "verification",
  "term": "Verification",
  "meaning": "Proof that a solution of the equation is the true value: no rule does better, and one rule reaches it.",
  "lesson": "8.9"
 },
 {
  "id": "perpetual-option",
  "term": "Perpetual option",
  "meaning": "An option without a last day.",
  "lesson": "8.9"
 },
 {
  "id": "bid",
  "term": "Bid",
  "meaning": "The highest price that a waiting buyer offers right now. It is what you receive if you sell at once.",
  "lesson": "9.1"
 },
 {
  "id": "ask",
  "term": "Ask",
  "meaning": "The lowest price that a waiting seller accepts right now. It is what you pay if you buy at once. Also called the offer.",
  "lesson": "9.1"
 },
 {
  "id": "spread",
  "term": "Bid-ask spread",
  "meaning": "The ask minus the bid. A small order that buys and sells at once loses the spread on every share.",
  "lesson": "9.1"
 },
 {
  "id": "mid-price",
  "term": "Middle price",
  "meaning": "Halfway between bid and ask. A better guess of what something is worth than the last trade, but usually not a price you can trade at.",
  "lesson": "9.1"
 },
 {
  "id": "order-book",
  "term": "Order book",
  "meaning": "The list of all waiting orders, sorted by price and then by arrival.",
  "lesson": "9.1"
 },
 {
  "id": "limit-order",
  "term": "Limit order",
  "meaning": "An order with a worst price. It never does worse than that, but it may wait for ever.",
  "lesson": "9.1"
 },
 {
  "id": "market-order",
  "term": "Market order",
  "meaning": "An order to trade at once at the best prices there are, whatever they are.",
  "lesson": "9.1"
 },
 {
  "id": "liquidity",
  "term": "Liquidity",
  "meaning": "How much you can trade quickly without moving the price much.",
  "lesson": "9.1"
 },
 {
  "id": "dealer",
  "term": "Dealer",
  "meaning": "A firm that quotes a price to buy and a price to sell, and trades with its own money and stock.",
  "lesson": "9.1"
 },
 {
  "id": "market-maker",
  "term": "Market maker",
  "meaning": "A trader who keeps offering to buy and to sell, and hopes to earn the spread.",
  "lesson": "9.1"
 },
 {
  "id": "over-the-counter",
  "term": "Over the counter",
  "meaning": "Traded directly between two parties, usually a client and a dealer, and not on an exchange.",
  "lesson": "9.1"
 },
 {
  "id": "clearing",
  "term": "Clearing house",
  "meaning": "A firm that steps between the two sides of every trade, nets all debts and holds deposits against the failure of a member.",
  "lesson": "9.1"
 },
 {
  "id": "margin",
  "term": "Margin",
  "meaning": "A deposit that a trader leaves with a clearing house or broker, to cover losses if the trader cannot pay.",
  "lesson": "9.1"
 },
 {
  "id": "netting",
  "term": "Netting",
  "meaning": "Setting what you owe against what you are owed, so that only the difference is paid.",
  "lesson": "9.1"
 },
 {
  "id": "present-value",
  "term": "Present value",
  "meaning": "What a later payment is worth today: the amount you would have to put into savings now to have that payment then.",
  "lesson": "9.2"
 },
 {
  "id": "bond",
  "term": "Bond",
  "meaning": "A loan that can be traded. The holder receives fixed payments on fixed dates.",
  "lesson": "9.2"
 },
 {
  "id": "coupon",
  "term": "Coupon",
  "meaning": "The regular payment of a bond, fixed when the bond is issued.",
  "lesson": "9.2"
 },
 {
  "id": "face-value",
  "term": "Face value",
  "meaning": "The amount a bond pays back at the end, on top of the last coupon. Prices are usually quoted for a face value of 100.",
  "lesson": "9.2"
 },
 {
  "id": "zero-coupon-bond",
  "term": "Zero-coupon bond",
  "meaning": "A bond with a single payment at the end. Its price for a payment of 1 is the discount factor.",
  "lesson": "9.2"
 },
 {
  "id": "yield",
  "term": "Yield",
  "meaning": "The one interest rate at which the payments of a bond are worth exactly its price.",
  "lesson": "9.2"
 },
 {
  "id": "par",
  "term": "At par",
  "meaning": "A bond is at par when it costs its face value. That happens when its coupon matches the current interest rate.",
  "lesson": "9.2"
 },
 {
  "id": "duration",
  "term": "Duration",
  "meaning": "The average time to a bond's payments, weighted with what each is worth today. It is also the percentage the price loses when the rate rises by one percentage point, for a small move.",
  "lesson": "9.2"
 },
 {
  "id": "share",
  "term": "Share",
  "meaning": "One equal part of a company. Its owner has a claim on whatever the company pays out. Also called a stock.",
  "lesson": "9.3"
 },
 {
  "id": "dividend",
  "term": "Dividend",
  "meaning": "Money that a company pays to its owners, the same amount for every share.",
  "lesson": "9.3"
 },
 {
  "id": "ex-dividend",
  "term": "Ex-dividend",
  "meaning": "From the ex-dividend day on, a buyer of the share no longer receives the coming dividend. The price drops by about that amount.",
  "lesson": "9.3"
 },
 {
  "id": "dividend-yield",
  "term": "Dividend yield",
  "meaning": "The dividends of a year as a part of the price. As a continuous rate it is written q.",
  "lesson": "9.3"
 },
 {
  "id": "short-selling",
  "term": "Short selling",
  "meaning": "Borrowing a share and selling it, to buy it back later and return it. Whoever does this must also pay the lender any dividend in between.",
  "lesson": "9.3"
 },
 {
  "id": "total-return",
  "term": "Total return",
  "meaning": "The gain in price and the payments together, usually with the payments reinvested.",
  "lesson": "9.3"
 },
 {
  "id": "stock-index",
  "term": "Stock index",
  "meaning": "A number that follows the total value of a fixed list of shares, by a published rule.",
  "lesson": "9.3"
 },
 {
  "id": "market-capitalisation",
  "term": "Market capitalisation",
  "meaning": "The number of shares of a company times the price of one: what the whole company costs.",
  "lesson": "9.3"
 },
 {
  "id": "divisor",
  "term": "Divisor",
  "meaning": "The number by which an index divides the value of its companies. It is changed when the list changes, so that the level does not jump.",
  "lesson": "9.3"
 },
 {
  "id": "exchange-rate",
  "term": "Exchange rate",
  "meaning": "The price of one unit of a foreign currency in your own.",
  "lesson": "9.3"
 },
 {
  "id": "cash-settlement",
  "term": "Cash settlement",
  "meaning": "Ending a contract by paying the difference in money, instead of handing over the thing itself.",
  "lesson": "9.3"
 },
 {
  "id": "forward-contract",
  "term": "Forward contract",
  "meaning": "A binding agreement between two parties to trade something on a later date at a price fixed today. Nothing is paid at the start.",
  "lesson": "9.4"
 },
 {
  "id": "futures-contract",
  "term": "Future",
  "meaning": "A forward contract in a standard form, traded on an exchange. Gains and losses are paid every day.",
  "lesson": "9.4"
 },
 {
  "id": "cost-of-carry",
  "term": "Cost of carry",
  "meaning": "What it costs to buy something now and hold it until a later date: interest and storage, less any income.",
  "lesson": "9.4"
 },
 {
  "id": "cash-and-carry",
  "term": "Cash and carry",
  "meaning": "Buying something with a loan, holding it, and selling it forward on the same day. The result is known at the start.",
  "lesson": "9.4"
 },
 {
  "id": "arbitrage",
  "term": "Arbitrage",
  "meaning": "A set of trades that costs nothing, can never lose and sometimes gains. In a working market it does not last.",
  "lesson": "9.4"
 },
 {
  "id": "daily-settlement",
  "term": "Daily settlement",
  "meaning": "Paying the day's gain or loss on a future every evening, so that no large debt can build up.",
  "lesson": "9.4"
 },
 {
  "id": "margin-call",
  "term": "Margin call",
  "meaning": "The demand to pay more money into a margin account after losses. Whoever cannot pay has the position closed.",
  "lesson": "9.4"
 },
 {
  "id": "futures-basis",
  "term": "Basis",
  "meaning": "The gap between a future and the price of the thing itself. It is zero at the final settlement.",
  "lesson": "9.4"
 },
 {
  "id": "premium",
  "term": "Premium",
  "meaning": "The price of an option. The buyer pays it at the start and does not get it back.",
  "lesson": "9.5"
 },
 {
  "id": "expiry",
  "term": "Expiry",
  "meaning": "The last day of an option. After it the right is gone.",
  "lesson": "9.5"
 },
 {
  "id": "in-the-money",
  "term": "In the money",
  "meaning": "An option that would pay something if it ended at the forward price: a call with a strike below it, a put with a strike above it. Many people use today's price instead of the forward price.",
  "lesson": "9.5"
 },
 {
  "id": "out-of-the-money",
  "term": "Out of the money",
  "meaning": "An option that would pay nothing if it ended at the forward price, and whose strike is not equal to it. Many people use today's price instead.",
  "lesson": "9.5"
 },
 {
  "id": "intrinsic-value",
  "term": "Intrinsic value",
  "meaning": "What an option would pay if the final price were the forward price, in today's money. Many people use today's price instead of the forward price.",
  "lesson": "9.5"
 },
 {
  "id": "european-option",
  "term": "European option",
  "meaning": "An option that can be used only on its last day.",
  "lesson": "9.5"
 },
 {
  "id": "american-option",
  "term": "American option",
  "meaning": "An option that can be used on any day up to its last.",
  "lesson": "9.5"
 },
 {
  "id": "settlement-price",
  "term": "Final settlement price",
  "meaning": "The official level, fixed by the rules of the contract, against which options and futures are paid out at the end.",
  "lesson": "9.5"
 },
 {
  "id": "option-strategy",
  "term": "Option strategy",
  "meaning": "Several options, and sometimes the share itself, held together so that their payoffs add up to a wanted shape.",
  "lesson": "9.6"
 },
 {
  "id": "leg",
  "term": "Leg",
  "meaning": "One of the options in a strategy.",
  "lesson": "9.6"
 },
 {
  "id": "break-even",
  "term": "Break-even price",
  "meaning": "A final price at which a strategy pays exactly what it cost.",
  "lesson": "9.6"
 },
 {
  "id": "straddle",
  "term": "Straddle",
  "meaning": "A call and a put with the same strike and expiry. It pays the distance between the final price and the strike.",
  "lesson": "9.6"
 },
 {
  "id": "strangle",
  "term": "Strangle",
  "meaning": "A put with a lower strike and a call with a higher one. Cheaper than a straddle, and it needs a larger move.",
  "lesson": "9.6"
 },
 {
  "id": "butterfly",
  "term": "Butterfly",
  "meaning": "One call bought, two sold at a strike in the middle, one bought above, at equal distances. It pays most if the price ends in the middle.",
  "lesson": "9.6"
 },
 {
  "id": "collar",
  "term": "Collar",
  "meaning": "A share with a put bought below and a call sold above. The loss is limited, and so is the gain.",
  "lesson": "9.6"
 },
 {
  "id": "protective-put",
  "term": "Protective put",
  "meaning": "A put bought by somebody who owns the share. It limits the loss and keeps the gain.",
  "lesson": "9.6"
 },
 {
  "id": "structured-product",
  "term": "Structured product",
  "meaning": "An investment sold by a bank that is built from a bond and options and has a payoff of its own.",
  "lesson": "9.6"
 },
 {
  "id": "no-arbitrage-bound",
  "term": "No-arbitrage bound",
  "meaning": "A lowest or highest price for an option that follows without any model. Beyond it there is free money, or the quote is wrong.",
  "lesson": "9.7"
 },
 {
  "id": "box-spread",
  "term": "Box spread",
  "meaning": "Call minus put at one strike, against call minus put at a higher one. It pays the difference of the strikes for certain, so it is a loan made of options.",
  "lesson": "9.7"
 },
 {
  "id": "interest-rate-swap",
  "term": "Interest rate swap",
  "meaning": "A contract to exchange interest payments on the same amount: one side pays a fixed rate, the other pays whatever a floating rate turns out to be.",
  "lesson": "9.8"
 },
 {
  "id": "notional",
  "term": "Notional",
  "meaning": "The amount on which the payments of a swap are calculated. In an ordinary interest rate swap it is never handed over.",
  "lesson": "9.8"
 },
 {
  "id": "floating-rate",
  "term": "Floating rate",
  "meaning": "An interest rate that is not fixed in the contract but follows the market from period to period.",
  "lesson": "9.8"
 },
 {
  "id": "overnight-rate",
  "term": "Overnight rate",
  "meaning": "The interest rate for lending money from one working day to the next.",
  "lesson": "9.8"
 },
 {
  "id": "in-arrears",
  "term": "Compounded in arrears",
  "meaning": "The interest of a period is built up from the overnight rates of its days, so it is known only when the period is over.",
  "lesson": "9.8"
 },
 {
  "id": "forward-rate",
  "term": "Forward rate",
  "meaning": "The rate for a future period that can be locked in today at no cost. It follows from two discount factors and is not a forecast.",
  "lesson": "9.8"
 },
 {
  "id": "swap-rate",
  "term": "Swap rate",
  "meaning": "The fixed rate at which a new swap is worth zero. It is an average of the forward rates, weighted with discount factors.",
  "lesson": "9.8"
 },
 {
  "id": "annuity",
  "term": "Annuity",
  "meaning": "What it is worth today to receive 1 for every year of a contract, paid on its payment dates.",
  "lesson": "9.8"
 },
 {
  "id": "variation-margin",
  "term": "Variation margin",
  "meaning": "Cash that moves between two sides of a contract, usually every day, to match the change in its value.",
  "lesson": "9.8"
 },
 {
  "id": "replication",
  "term": "Replication",
  "meaning": "Building the payoff of a claim out of things that already have a price. The claim must cost what the copy costs.",
  "lesson": "10.1"
 },
 {
  "id": "replicating-portfolio",
  "term": "Replicating portfolio",
  "meaning": "The shares and the money in the bank that end exactly like a claim, in every outcome of the model.",
  "lesson": "10.1"
 },
 {
  "id": "one-period-model",
  "term": "One-period model",
  "meaning": "A model with two dates, today and later, and nothing in between.",
  "lesson": "10.1"
 },
 {
  "id": "state-price",
  "term": "State price",
  "meaning": "The price today of 1 that is paid only if one particular outcome happens.",
  "lesson": "10.1"
 },
 {
  "id": "real-world-probability",
  "term": "Real-world probability",
  "meaning": "How often something really happens, written P. You estimate it from data, and it is what a forecast needs.",
  "lesson": "10.2"
 },
 {
  "id": "risk-premium",
  "term": "Risk premium",
  "meaning": "What an investment earns on average, under P, beyond the interest rate. It is the reward for carrying its risk.",
  "lesson": "10.2"
 },
 {
  "id": "binomial-tree",
  "term": "Binomial tree",
  "meaning": "A model in which the share moves up or down by a fixed factor at each step. Up then down leads to the same price as down then up.",
  "lesson": "10.3"
 },
 {
  "id": "backward-induction",
  "term": "Backward induction",
  "meaning": "Solving a problem from its last date to its first. Each step only needs the results of the step after it.",
  "lesson": "10.3"
 },
 {
  "id": "self-financing",
  "term": "Self-financing",
  "meaning": "A strategy that never takes money in or pays money out on the way. Whatever is bought is paid for by selling something else or by its own loan.",
  "lesson": "10.3"
 },
 {
  "id": "dynamic-hedging",
  "term": "Dynamic hedging",
  "meaning": "Changing the number of shares held against a claim as time passes and the share moves.",
  "lesson": "10.3"
 },
 {
  "id": "knock-out",
  "term": "Knock-out option",
  "meaning": "An option that becomes worthless for ever as soon as the share touches a given level.",
  "lesson": "10.3"
 },
 {
  "id": "fundamental-theorems",
  "term": "Fundamental theorems of asset pricing",
  "meaning": "Two statements. There is no arbitrage exactly when pricing weights Q exist. The market is complete exactly when there is only one Q.",
  "lesson": "10.4"
 },
 {
  "id": "complete-market",
  "term": "Complete market",
  "meaning": "A market in which every claim can be copied with traded instruments. If one claim cannot, the market is incomplete.",
  "lesson": "10.4"
 },
 {
  "id": "separating-hyperplane",
  "term": "Separating hyperplane",
  "meaning": "A line, a plane or its likeness in more dimensions with one set on one side and a second set on the other. Two closed convex sets that do not meet can be separated if one of them is bounded.",
  "lesson": "10.4"
 },
 {
  "id": "super-replication",
  "term": "Super-replication",
  "meaning": "Holding a portfolio that ends worth at least as much as a claim in every outcome. Its cheapest cost is the top of the range of prices without arbitrage.",
  "lesson": "10.4"
 },
 {
  "id": "early-exercise",
  "term": "Early exercise",
  "meaning": "Using an option before its last day. Only an American option allows it on any day.",
  "lesson": "10.5"
 },
 {
  "id": "exercise-boundary",
  "term": "Exercise boundary",
  "meaning": "For each moment, the share price at which waiting stops being better than using the option now.",
  "lesson": "10.5"
 },
 {
  "id": "snell-envelope",
  "term": "Snell envelope",
  "meaning": "The smallest process that is never below a given payoff and that a player cannot beat on average. It is the value of being allowed to stop at the best time.",
  "lesson": "10.5"
 },
 {
  "id": "bermudan-option",
  "term": "Bermudan option",
  "meaning": "An option that can be used on a few fixed dates. Its value lies between that of the European and that of the American option.",
  "lesson": "10.5"
 },
 {
  "id": "convergence-order",
  "term": "Order of convergence",
  "meaning": "How fast an error falls when the steps get finer. Order one means that twice the steps give half the error.",
  "lesson": "10.6"
 },
 {
  "id": "extrapolation",
  "term": "Extrapolation",
  "meaning": "Combining two rough answers of different fineness so that the main part of their errors cancels.",
  "lesson": "10.6"
 },
 {
  "id": "black-scholes-model",
  "term": "Black-Scholes model",
  "meaning": "A market with one bank and one share. The share has a constant volatility and never jumps, and trading is free and possible at every moment.",
  "lesson": "11.1"
 },
 {
  "id": "model-risk",
  "term": "Model risk",
  "meaning": "The money you can lose because the model behind a price leaves out something that matters for this contract.",
  "lesson": "11.1"
 },
 {
  "id": "black-scholes-equation",
  "term": "Black-Scholes equation",
  "meaning": "What the clock takes from an option, plus what its bend earns, equals the interest on the money tied up in the hedged position.",
  "lesson": "11.2"
 },
 {
  "id": "market-price-of-risk",
  "term": "Market price of risk",
  "meaning": "The extra growth of a share above the bank rate, for each unit of its volatility.",
  "lesson": "11.3"
 },
 {
  "id": "risk-neutral-pricing",
  "term": "Risk-neutral pricing",
  "meaning": "The price as the discounted average payoff, with probabilities under which the share grows at the bank rate on average.",
  "lesson": "11.3"
 },
 {
  "id": "variance-clock",
  "term": "Variance clock",
  "meaning": "Time counted as σ²τ, the variance of the log price that is still to come. Volatility and time enter an option price through it.",
  "lesson": "11.4"
 },
 {
  "id": "explicit-scheme",
  "term": "Explicit scheme",
  "meaning": "Solving an equation on a grid by computing every new value from the old ones alone. Simple, but it blows up if the time step is too long.",
  "lesson": "11.4"
 },
 {
  "id": "share-measure",
  "term": "Share measure",
  "meaning": "Probabilities in which each future counts by the share price it brings. Under them the share grows at r + σ² on average.",
  "lesson": "11.5"
 },
 {
  "id": "exercise",
  "term": "Exercise",
  "meaning": "To use the right that an option gives: to buy the share for the strike, or to sell it.",
  "lesson": "11.5"
 },
 {
  "id": "ex-dividend-day",
  "term": "Ex-dividend day",
  "meaning": "The first day on which a buyer of the share no longer gets the next dividend. Other things equal, the share opens lower by about that dividend.",
  "lesson": "11.6"
 },
 {
  "id": "black-76",
  "term": "Black-76",
  "meaning": "The formula for an option on a forward price or a future that moves in percent, with a volatility that is known. The interest rate only discounts.",
  "lesson": "11.6"
 },
 {
  "id": "bachelier-model",
  "term": "Bachelier model",
  "meaning": "An option model in which the forward price moves in points and not in percent. The price at expiry has a bell curve and may be negative.",
  "lesson": "11.6"
 },
 {
  "id": "normal-volatility",
  "term": "Normal volatility",
  "meaning": "The size of the moves in points per square root of a year, used by the Bachelier model. A volatility of 20% on a price of 100 is about 20 points.",
  "lesson": "11.6"
 },
 {
  "id": "futures-delta",
  "term": "Futures delta",
  "meaning": "The number of futures that hedge one option for a small move. It is the change of the option price for one point of the future.",
  "lesson": "11.6"
 },
 {
  "id": "numeraire",
  "term": "Numéraire",
  "meaning": "The asset in whose units all prices are counted. It must be traded, always worth more than zero, and pay nothing out on the way.",
  "lesson": "11.7"
 },
 {
  "id": "change-of-numeraire",
  "term": "Change of numéraire",
  "meaning": "Counting in another asset, together with new weights for the futures. The price today stays the same.",
  "lesson": "11.7"
 },
 {
  "id": "exchange-option",
  "term": "Exchange option",
  "meaning": "The right to give one asset and receive another on a fixed day. It pays max(A − B, 0).",
  "lesson": "11.7"
 },
 {
  "id": "margrabe-formula",
  "term": "Margrabe's formula",
  "meaning": "The price of an exchange option when the ratio of the two prices has a known volatility. It contains no interest rate.",
  "lesson": "11.7"
 },
 {
  "id": "forward-measure",
  "term": "Forward measure",
  "meaning": "The weights that belong to a zero-coupon bond as the unit. Under them today's forward price is the average of the later price.",
  "lesson": "11.7"
 },
 {
  "id": "hedge-ledger",
  "term": "Hedge ledger",
  "meaning": "The account of somebody who has sold an option and holds its delta, split into one line for each assumption that failed: volatility, jumps, interest, dividends.",
  "lesson": "11.8"
 },
 {
  "id": "jump-loss",
  "term": "Gap at a jump",
  "meaning": "The distance between the curve of option values and the straight line of the shares held against it, measured at the price after a jump.",
  "lesson": "11.8"
 },
 {
  "id": "break-even-volatility",
  "term": "Break-even volatility",
  "meaning": "The volatility in the price at which a hedged option neither gains nor loses. It is an average of the variances that come, weighted with the gamma.",
  "lesson": "11.8"
 },
 {
  "id": "position-greek",
  "term": "Position Greek",
  "meaning": "The Greek of a whole book: the number of each contract times its Greek, added up. Sold contracts count as negative.",
  "lesson": "12.1"
 },
 {
  "id": "cash-gamma",
  "term": "Cash gamma",
  "meaning": "Gamma times the squared share price, S²Γ. Divided by 100, it is the change of the share position in money when the price moves by 1%.",
  "lesson": "12.1"
 },
 {
  "id": "delta-neutral",
  "term": "Delta-neutral",
  "meaning": "A book whose deltas add up to zero. A small move of the share hardly changes its value. A larger one still does.",
  "lesson": "12.1"
 },
 {
  "id": "break-even-move",
  "term": "Break-even move",
  "meaning": "The move of the share at which a delta-hedged option neither gains nor loses. For a short time it is the volatility times the root of the time: 1.26% a day at 20%.",
  "lesson": "12.2"
 },
 {
  "id": "time-decay",
  "term": "Time decay",
  "meaning": "The value an option loses while time passes and nothing else changes. Another word for a negative theta.",
  "lesson": "12.2"
 },
 {
  "id": "rho",
  "term": "Rho",
  "meaning": "The slope of an option's price in the interest rate, with the share price held fixed. Quoted here per 1.00, so one percentage point is one hundredth of it.",
  "lesson": "12.3"
 },
 {
  "id": "calendar-spread",
  "term": "Calendar spread",
  "meaning": "Two options with the same strike and different expiries, one bought and one sold.",
  "lesson": "12.3"
 },
 {
  "id": "vega-by-expiry",
  "term": "Vega by expiry",
  "meaning": "The vega of a book, added up separately for each expiry, because the quotes of different expiries do not move together.",
  "lesson": "12.3"
 },
 {
  "id": "vanna",
  "term": "Vanna",
  "meaning": "How much the delta changes when the volatility changes. The same number says how much the vega changes when the share price moves.",
  "lesson": "12.4"
 },
 {
  "id": "volga",
  "term": "Volga",
  "meaning": "How much the vega changes when the volatility changes. The bend of the price in the volatility.",
  "lesson": "12.4"
 },
 {
  "id": "charm",
  "term": "Charm",
  "meaning": "How much the delta changes per year when only time passes.",
  "lesson": "12.4"
 },
 {
  "id": "minimum-variance-delta",
  "term": "Minimum-variance delta",
  "meaning": "The number of shares that makes the hedged result vary least, if the volatility tends to move together with the share: the delta plus vega times that tendency.",
  "lesson": "12.4"
 },
 {
  "id": "hedging-error",
  "term": "Hedging error",
  "meaning": "What is left at expiry for somebody who has sold an option at its model price and copied it by trading only at separate times. Gains and losses average out if the volatility is right.",
  "lesson": "12.5"
 },
 {
  "id": "hedging-band",
  "term": "Hedging band",
  "meaning": "A rule that trades only when the shares held differ from the delta by more than a fixed amount, and not at fixed times.",
  "lesson": "12.5"
 },
 {
  "id": "realised-against-implied",
  "term": "Realised against implied",
  "meaning": "The two sides of a hedged option: the squared moves that the share makes, against the squared moves that were paid for in the option's price.",
  "lesson": "12.6"
 },
 {
  "id": "gamma-weighting",
  "term": "Gamma weighting",
  "meaning": "The rule by which a hedged option counts the squared moves of the share: each day with the weight S² times gamma of that day.",
  "lesson": "12.6"
 },
 {
  "id": "mark-to-model",
  "term": "Marking an option",
  "meaning": "Writing down the value of an option today at a stated volatility, before it has been sold or has expired.",
  "lesson": "12.6"
 },
 {
  "id": "options-book",
  "term": "Options book",
  "meaning": "All option positions and hedges that are managed together, with one result.",
  "lesson": "12.7"
 },
 {
  "id": "bucket",
  "term": "Bucket",
  "meaning": "A group of positions whose risk is shown as one number, for example all strikes of one expiry.",
  "lesson": "12.7"
 },
 {
  "id": "gross-vega",
  "term": "Gross vega",
  "meaning": "The sizes of the vegas of all buckets, added without their signs. It limits what quotes that move apart can cost.",
  "lesson": "12.7"
 },
 {
  "id": "scenario-table",
  "term": "Scenario table",
  "meaning": "The result of the whole book for a grid of moves of the price and the volatility, each time priced again.",
  "lesson": "12.7"
 },
 {
  "id": "risk-limit",
  "term": "Risk limit",
  "meaning": "A number, agreed in advance, that a book may not pass, for example the largest loss in a scenario table.",
  "lesson": "12.7"
 },
 {
  "id": "overhedge",
  "term": "Overhedge",
  "meaning": "A hedge that pays at least what is owed in every case, and sometimes a little more. It costs more than the claim and is easier to carry out.",
  "lesson": "13.1"
 },
 {
  "id": "pin-risk",
  "term": "Pin risk",
  "meaning": "The trouble of a seller when the price ends very close to the strike: a tiny move decides what is owed, and the right hedge changes all the time.",
  "lesson": "13.1"
 },
 {
  "id": "knock-in",
  "term": "Knock-in option",
  "meaning": "An option that begins to live only if the price touches a set level before expiry. Without a touch it pays nothing.",
  "lesson": "13.2"
 },
 {
  "id": "in-out-parity",
  "term": "In-out parity",
  "meaning": "A knock-out and a knock-in with the same terms together pay what the ordinary option pays, because each path is in exactly one of the two groups.",
  "lesson": "13.2"
 },
 {
  "id": "static-hedge",
  "term": "Static hedge",
  "meaning": "A position that is bought once and then left alone until a named event, such as expiry or the touch of a level.",
  "lesson": "13.2"
 },
 {
  "id": "reverse-barrier",
  "term": "Reverse barrier",
  "meaning": "A barrier on the side where the option is in the money. The touch destroys value, so the price has a cliff there.",
  "lesson": "13.2"
 },
 {
  "id": "path-dependent",
  "term": "Path-dependent",
  "meaning": "Said of a payoff that needs prices along the way, such as their average or their lowest value, and not only the last one.",
  "lesson": "13.3"
 },
 {
  "id": "asian-option",
  "term": "Asian option",
  "meaning": "An option on the average of prices on several fixed dates. The average moves less than the last price, so the option costs less.",
  "lesson": "13.3"
 },
 {
  "id": "averaging-window",
  "term": "Averaging window",
  "meaning": "The stretch of time in which the dates of an average lie. It may cover the whole life of a contract or only its last days.",
  "lesson": "13.3"
 },
 {
  "id": "lookback-option",
  "term": "Lookback option",
  "meaning": "An option whose payoff uses the lowest or the highest price of its life, such as the right to buy at the lowest price.",
  "lesson": "13.4"
 },
 {
  "id": "forward-start-option",
  "term": "Forward-start option",
  "meaning": "An option that is paid for today and whose strike is set later, as a fixed share of the price on that later day.",
  "lesson": "13.4"
 },
 {
  "id": "cliquet",
  "term": "Cliquet",
  "meaning": "A row of forward-start options, one after the other. Each one locks in the rise of its own period, often with a cap. Also called a ratchet.",
  "lesson": "13.4"
 },
 {
  "id": "forward-smile",
  "term": "Forward smile",
  "meaning": "The smile that will hold on a later day, for options that start on that day. Today's option prices do not fix it.",
  "lesson": "13.4"
 },
 {
  "id": "linear-complementarity",
  "term": "Linear complementarity",
  "meaning": "Two quantities that are never negative, and of which at least one is zero at every point. For an American option: value less payoff, and what waiting costs.",
  "lesson": "13.5"
 },
 {
  "id": "early-exercise-premium",
  "term": "Early exercise premium",
  "meaning": "The price of an American option less the price of the European one with the same terms: what the right to act early costs.",
  "lesson": "13.5"
 },
 {
  "id": "basket-option",
  "term": "Basket option",
  "meaning": "An option on a fixed mix of several prices, such as their average.",
  "lesson": "13.6"
 },
 {
  "id": "spread-option",
  "term": "Spread option",
  "meaning": "An option on the difference of two prices, less a fixed amount.",
  "lesson": "13.6"
 },
 {
  "id": "quanto",
  "term": "Quanto",
  "meaning": "A contract on a price in foreign money that is paid at home at an exchange rate fixed in advance.",
  "lesson": "13.6"
 },
 {
  "id": "correlation-risk",
  "term": "Correlation risk",
  "meaning": "The change in the value of a position when the correlation between its assets turns out different from the one in the price.",
  "lesson": "13.6"
 },
 {
  "id": "realised-volatility",
  "term": "Realised volatility",
  "meaning": "The volatility of a past stretch of days, measured from the squares of its log returns and written per year.",
  "lesson": "14.1"
 },
 {
  "id": "measurement-window",
  "term": "Measurement window",
  "meaning": "The stretch of days that a measured number covers. Two windows that overlap are not two separate measurements.",
  "lesson": "14.1"
 },
 {
  "id": "vol-point",
  "term": "Volatility point",
  "meaning": "One percentage point of yearly volatility. From 20% to 23% are three points.",
  "lesson": "14.1"
 },
 {
  "id": "vol-solver",
  "term": "Volatility solver",
  "meaning": "A program that takes an option price and returns its implied volatility, or says that there is none.",
  "lesson": "14.2"
 },
 {
  "id": "price-floor-cap",
  "term": "Floor and cap of an option price",
  "meaning": "The prices that a model approaches as the volatility goes to 0 and to infinity. They are the no-arbitrage bounds, and only prices strictly between them have an implied volatility.",
  "lesson": "14.2"
 },
 {
  "id": "round-trip",
  "term": "Round trip",
  "meaning": "A test of a solver: turn a known volatility into a price and the price back into a volatility, and compare.",
  "lesson": "14.2"
 },
 {
  "id": "silent-failure",
  "term": "Silent failure",
  "meaning": "A program that cannot answer and returns an ordinary-looking number all the same.",
  "lesson": "14.2"
 },
 {
  "id": "selection-by-failure",
  "term": "Selection by failure",
  "meaning": "When the cases that a program drops differ from those it keeps, so that the average of what is left is wrong.",
  "lesson": "14.2"
 },
 {
  "id": "log-moneyness",
  "term": "Log-moneyness",
  "meaning": "The logarithm of the strike divided by the forward price. Below the forward it is negative, and −0.03 is about 3% below.",
  "lesson": "14.3"
 },
 {
  "id": "typical-moves",
  "term": "Distance in typical moves",
  "meaning": "Log-moneyness divided by the at-the-money volatility times the root of the time to expiry. Also called standardised moneyness.",
  "lesson": "14.3"
 },
 {
  "id": "smile-curvature",
  "term": "Curvature of a smile",
  "meaning": "How far the average of the two sides lies above the middle. In these lessons: at one typical move on each side.",
  "lesson": "14.3"
 },
 {
  "id": "vol-term-structure",
  "term": "Term structure of volatility",
  "meaning": "Implied volatility as a function of the time to expiry, at the same relative strike.",
  "lesson": "14.3"
 },
 {
  "id": "total-implied-variance",
  "term": "Total implied variance",
  "meaning": "Implied variance times the time to expiry. It says how much variance a price contains, and not how fast it comes.",
  "lesson": "14.3"
 },
 {
  "id": "forward-volatility",
  "term": "Forward volatility",
  "meaning": "The volatility between two expiries that fits the prices of both, if it is known in advance.",
  "lesson": "14.3"
 },
 {
  "id": "risk-reversal",
  "term": "Risk reversal",
  "meaning": "Among dealers: the implied volatility of a call minus that of a put with the same size of delta, often 0.25. A way to quote skew.",
  "lesson": "14.3"
 },
 {
  "id": "volatility-surface",
  "term": "Volatility surface",
  "meaning": "Implied volatility for all strikes and all expiries at one moment.",
  "lesson": "14.4"
 },
 {
  "id": "svi",
  "term": "SVI",
  "meaning": "A curve with five numbers for the total implied variance of one expiry. It bends once and becomes a straight line on both sides. The name stands for stochastic volatility inspired.",
  "lesson": "14.4"
 },
 {
  "id": "butterfly-arbitrage",
  "term": "Butterfly arbitrage",
  "meaning": "Prices at one expiry on which some butterfly costs less than nothing. The density read from them is negative somewhere.",
  "lesson": "14.4"
 },
 {
  "id": "calendar-arbitrage",
  "term": "Calendar arbitrage",
  "meaning": "Prices at two expiries on which the longer option costs less than the shorter one, at the same distance from its forward.",
  "lesson": "14.4"
 },
 {
  "id": "lee-bound",
  "term": "Lee's bound",
  "meaning": "Total implied variance cannot grow faster than twice the log-moneyness, far out on either side. It is necessary, and far from sufficient.",
  "lesson": "14.4"
 },
 {
  "id": "breeden-litzenberger",
  "term": "Breeden-Litzenberger result",
  "meaning": "The second derivative of European option prices in the strike is the discounted density of the price at expiry, under the pricing probabilities.",
  "lesson": "14.5"
 },
 {
  "id": "option-implied-density",
  "term": "Option-implied density",
  "meaning": "The density of the price at expiry that is contained in option prices. It is a density under Q, so it mixes chances with what people pay to avoid the bad cases.",
  "lesson": "14.5"
 },
 {
  "id": "second-difference",
  "term": "Second difference",
  "meaning": "Three neighbouring values on an even grid, left minus twice the middle plus right. It measures the bend of a line.",
  "lesson": "14.5"
 },
 {
  "id": "smoothness-penalty",
  "term": "Smoothness penalty",
  "meaning": "A cost that a fit pays for every kink in its answer. It trades a little accuracy at the data for an answer that is not ruled by their errors.",
  "lesson": "14.5"
 },
 {
  "id": "strike-range",
  "term": "Strike range",
  "meaning": "The strikes that are quoted for an expiry, from the lowest to the highest. Beyond it, prices tell only the total chance and the average excess.",
  "lesson": "14.5"
 },
 {
  "id": "local-volatility",
  "term": "Local volatility",
  "meaning": "A volatility for each date and each price of the share. If it is read from today's option prices with Dupire's formula, the model with it gives these prices back.",
  "lesson": "14.6"
 },
 {
  "id": "dupire-formula",
  "term": "Dupire's formula",
  "meaning": "It reads the local volatility from option prices: twice the change with the expiry, divided by the strike squared times the bend in the strike.",
  "lesson": "14.6"
 },
 {
  "id": "stochastic-volatility",
  "term": "Stochastic volatility",
  "meaning": "A model in which the volatility is a random process of its own, with its own source of chance.",
  "lesson": "14.7"
 },
 {
  "id": "heston-model",
  "term": "Heston model",
  "meaning": "A share whose variance follows a square-root process, with a correlation between the two sources of chance. It has five parameters.",
  "lesson": "14.7"
 },
 {
  "id": "vol-of-vol",
  "term": "Volatility of the variance",
  "meaning": "The number ξ that sets how strongly the variance itself moves. It bends the smile, and with a correlation it also tilts it. Often called vol of vol.",
  "lesson": "14.7"
 },
 {
  "id": "variance-premium",
  "term": "Variance risk premium",
  "meaning": "The reward for carrying the risk that the variance changes. It is why the variance may drift differently under the pricing measure and in the real world.",
  "lesson": "14.7"
 },
 {
  "id": "affine-model",
  "term": "Affine model",
  "meaning": "A model whose drifts, variances and covariances are straight-line functions of its state. Then the logarithm of its characteristic function is one, too.",
  "lesson": "14.7"
 },
 {
  "id": "full-truncation",
  "term": "Full truncation",
  "meaning": "A repair for simulated variances below zero: use zero in the drift and in the root, but let the variance itself go on from where it is.",
  "lesson": "14.7"
 },
 {
  "id": "sabr",
  "term": "SABR",
  "meaning": "A model for one forward price: its moves grow like a power β of the price, and their size α is itself random, with volatility ν and correlation ρ to the price.",
  "lesson": "14.8"
 },
 {
  "id": "backbone",
  "term": "Backbone",
  "meaning": "The curve that the volatility at the forward price follows when the forward moves and nothing else does.",
  "lesson": "14.8"
 },
 {
  "id": "hagan-formula",
  "term": "Hagan's formula",
  "meaning": "A formula that turns the four numbers of SABR into an implied volatility for each strike. It is an approximation for strikes near the forward and a short time.",
  "lesson": "14.8"
 },
 {
  "id": "absorbing-at-zero",
  "term": "Absorbed at zero",
  "meaning": "A price that reaches zero stays there. The law at expiry then has a lump of probability at the point zero.",
  "lesson": "14.8"
 },
 {
  "id": "pricing-jump-rate",
  "term": "Jump rate in prices",
  "meaning": "The number of jumps a year under the pricing measure Q. It may differ from the number that really happens, because buyers of protection pay for more than the average loss.",
  "lesson": "14.9"
 },
 {
  "id": "incomplete-market",
  "term": "Incomplete market",
  "meaning": "A market in which some payoffs cannot be copied by trading. Then more than one pricing measure fits the prices that are quoted, and more than one price is free of arbitrage.",
  "lesson": "14.9"
 },
 {
  "id": "jump-premium",
  "term": "Jump premium",
  "meaning": "The part of the reward of a share, or of the price of an option, that is paid for carrying the risk of jumps.",
  "lesson": "14.9"
 },
 {
  "id": "term-decay-plot",
  "term": "Term decay plot",
  "meaning": "The logarithm of an option price divided by the time to expiry, drawn against the logarithm of that time, for a strike at a fixed distance. Level near expiry points to jumps.",
  "lesson": "14.9"
 },
 {
  "id": "variance-swap",
  "term": "Variance swap",
  "meaning": "A contract that pays, on one date, the realised variance of a price less a variance fixed on the first day, times an amount of money.",
  "lesson": "14.10"
 },
 {
  "id": "variance-strike",
  "term": "Variance strike",
  "meaning": "The fixed variance in a variance swap. It is chosen so that the contract costs nothing on the first day.",
  "lesson": "14.10"
 },
 {
  "id": "log-contract",
  "term": "Log contract",
  "meaning": "A payoff made of the logarithm of the price at expiry. It bends by the same amount for the same percentage, wherever the price is.",
  "lesson": "14.10"
 },
 {
  "id": "option-strip",
  "term": "Strip of options",
  "meaning": "Puts and calls of one expiry at many strikes, held together in fixed numbers, so that their payoffs add up to a curve.",
  "lesson": "14.10"
 },
 {
  "id": "volatility-index",
  "term": "Volatility index",
  "meaning": "A number computed again and again from the prices of many options: the root of the variance that a strip of them costs, for a fixed number of days.",
  "lesson": "14.10"
 },
 {
  "id": "fractional-brownian-motion",
  "term": "Fractional Brownian motion",
  "meaning": "A Gaussian path without drift whose move over a time h has variance h^(2H). For H = ½ it is Brownian motion; otherwise its moves depend on each other.",
  "lesson": "14.11"
 },
 {
  "id": "hurst-exponent",
  "term": "Roughness exponent H",
  "meaning": "Also Hurst exponent. The typical move over a time h grows like h^H. Small H: large moves at once, and little more over long times.",
  "lesson": "14.11"
 },
 {
  "id": "rough-volatility",
  "term": "Rough volatility",
  "meaning": "A volatility whose logarithm moves like a path with H below ½, so that short moves are large and are partly taken back.",
  "lesson": "14.11"
 },
 {
  "id": "spot-volatility",
  "term": "Spot volatility",
  "meaning": "The volatility at one moment. It cannot be observed; it is estimated from returns around this moment.",
  "lesson": "14.11"
 },
 {
  "id": "pilot-run",
  "term": "Pilot run",
  "meaning": "A short first simulation that measures the spread of one result, to find out how many are needed.",
  "lesson": "15.1"
 },
 {
  "id": "variance-reduction",
  "term": "Variance reduction",
  "meaning": "Changing a simulation so that one result spreads less, while the average stays the same. The same range then needs fewer paths.",
  "lesson": "15.2"
 },
 {
  "id": "antithetic-pair",
  "term": "Antithetic pair",
  "meaning": "A path and its mirror image, made from the same normal numbers with the signs turned round.",
  "lesson": "15.2"
 },
 {
  "id": "control-variate",
  "term": "Control variate",
  "meaning": "A second quantity on the same paths whose exact average is known. Its error, seen on these paths, is used to correct the payoff.",
  "lesson": "15.2"
 },
 {
  "id": "quasi-monte-carlo",
  "term": "Quasi-Monte Carlo",
  "meaning": "Simulation with points that a rule spreads evenly, in the place of random points.",
  "lesson": "15.3"
 },
 {
  "id": "star-discrepancy",
  "term": "Star discrepancy",
  "meaning": "The largest gap between the share of points in a box that starts at the origin and the volume of that box.",
  "lesson": "15.3"
 },
 {
  "id": "low-discrepancy-points",
  "term": "Low-discrepancy points",
  "meaning": "Points whose star discrepancy falls almost like 1/n. Halton points and Sobol points are examples.",
  "lesson": "15.3"
 },
 {
  "id": "random-shift",
  "term": "Random shift",
  "meaning": "One random amount per direction, added to all points at once, with whatever passes 1 coming in again at 0. Each point is then uniform, and all keep their pattern.",
  "lesson": "15.3"
 },
 {
  "id": "pathwise-derivative",
  "term": "Pathwise derivative",
  "meaning": "The slope of the payoff on one path, with the random numbers held fixed. Its average is the slope of the price if the payoff has no jump.",
  "lesson": "15.4"
 },
 {
  "id": "likelihood-ratio-method",
  "term": "Likelihood ratio method",
  "meaning": "Finding the slope of a price as the average of payoff times score. The payoff itself is never differentiated, so it may jump.",
  "lesson": "15.4"
 },
 {
  "id": "least-squares-monte-carlo",
  "term": "Least-squares Monte Carlo",
  "meaning": "Pricing an option with early exercise from simulated paths. At each date, from the last to the first, a regression on the paths estimates what waiting is worth, and the money of each path follows the decision.",
  "lesson": "15.5"
 },
 {
  "id": "continuation-value",
  "term": "Continuation value",
  "meaning": "The value of waiting: what an option is worth at a date if it is not used there, given the prices now.",
  "lesson": "15.5"
 },
 {
  "id": "scheme-stability",
  "term": "Stability of a scheme",
  "meaning": "Errors that are already on the grid do not grow without limit from step to step, however fine the grid is made.",
  "lesson": "15.6"
 },
 {
  "id": "grid-wave",
  "term": "Shortest wave of a grid",
  "meaning": "The pattern in which neighbouring nodes alternate between plus and minus. No shorter wave can be seen on the grid, and an explicit scheme lets this one grow first.",
  "lesson": "15.6"
 },
 {
  "id": "implicit-scheme",
  "term": "Implicit scheme",
  "meaning": "A step in which the changes are taken at the end of the step. All new values stand in one system of equations. It holds for every length of the step.",
  "lesson": "15.7"
 },
 {
  "id": "crank-nicolson",
  "term": "Crank-Nicolson scheme",
  "meaning": "The average of an explicit and an implicit step. Its time error falls with the square of the step, but with long steps it keeps zigzags alive.",
  "lesson": "15.7"
 },
 {
  "id": "tridiagonal-system",
  "term": "Three-diagonal system",
  "meaning": "Equations in which each unknown stands only with its two neighbours. One pass down and one pass up solve it, so the work grows with the number of nodes.",
  "lesson": "15.7"
 },
 {
  "id": "projected-sor",
  "term": "Projected SOR",
  "meaning": "Successive over-relaxation with a floor: solve the equation of one node after the other, go a little too far each time, and never below the payoff. Repeat until nothing changes.",
  "lesson": "15.7"
 },
 {
  "id": "fourier-pricing",
  "term": "Fourier pricing",
  "meaning": "Option prices from the characteristic function of the log price, without knowing its density.",
  "lesson": "15.8"
 },
 {
  "id": "carr-madan-method",
  "term": "Carr-Madan method",
  "meaning": "The transform of a call price over all log strikes, after a damping factor has made it finite. It is a simple fraction of the characteristic function.",
  "lesson": "15.8"
 },
 {
  "id": "damping-factor",
  "term": "Damping factor",
  "meaning": "The factor e raised to α times the log strike that makes a call price die out for low strikes. It is allowed only if the average of the price to the power 1 + α is finite.",
  "lesson": "15.8"
 },
 {
  "id": "cos-method",
  "term": "COS method",
  "meaning": "The density on a finite range as a sum of cosines, whose heights are read off the characteristic function. Each cosine has a known payoff.",
  "lesson": "15.8"
 },
 {
  "id": "truncation-range",
  "term": "Truncation range",
  "meaning": "The finite interval on which a method keeps the density. What lies outside is lost, and more terms do not bring it back.",
  "lesson": "15.8"
 },
 {
  "id": "variance-gamma",
  "term": "Variance gamma model",
  "meaning": "A log price that is a Brownian motion on a random clock with gamma-distributed steps. It moves only by jumps, infinitely many of them small.",
  "lesson": "15.8"
 },
 {
  "id": "calibration",
  "term": "Calibration",
  "meaning": "Choosing the parameters of a pricing model so that its prices come close to the quoted ones.",
  "lesson": "15.9"
 },
 {
  "id": "flat-valley",
  "term": "Flat valley",
  "meaning": "A long line of parameter sets that all fit the quotes almost equally well.",
  "lesson": "15.9"
 },
 {
  "id": "soft-direction",
  "term": "Soft direction",
  "meaning": "A change of several parameters together that hardly moves the fitted quotes. Small errors in the quotes move the fit far along it.",
  "lesson": "15.9"
 },
 {
  "id": "calibration-weights",
  "term": "Weights of a fit",
  "meaning": "How much each quote counts in the sum of squared misses. One over the squared error of the quote is the usual choice.",
  "lesson": "15.9"
 },
 {
  "id": "regularisation",
  "term": "Regularisation",
  "meaning": "A cost added to a fit for parameters far from a reference, such as yesterday's. It gives calmer parameters for a small bias.",
  "lesson": "15.9"
 },
 {
  "id": "automatic-differentiation",
  "term": "Automatic differentiation",
  "meaning": "Finding slopes by applying the chain rule to each small step of a program, with numbers and without a bump. Often written AD.",
  "lesson": "15.10"
 },
 {
  "id": "forward-mode",
  "term": "Forward mode",
  "meaning": "Automatic differentiation from an input towards the results. One walk gives the slopes of all results in one input.",
  "lesson": "15.10"
 },
 {
  "id": "reverse-mode",
  "term": "Reverse mode",
  "meaning": "Automatic differentiation from a result back towards the inputs. One walk gives the slopes of one result in all inputs. It needs the values of all steps.",
  "lesson": "15.10"
 },
 {
  "id": "dual-number",
  "term": "Dual number",
  "meaning": "A value and a slope that are computed together, written $a + a'\\varepsilon$ with $\\varepsilon^2 = 0$.",
  "lesson": "15.10"
 },
 {
  "id": "discount-curve",
  "term": "Discount curve",
  "meaning": "The price today of 1 paid for certain at each future date. Zero, forward and par rates are all read from it.",
  "lesson": "16.1"
 },
 {
  "id": "simple-rate",
  "term": "Simple rate",
  "meaning": "A rate without interest on interest: the interest is the rate times the length of the period. Usual for loans of less than a year.",
  "lesson": "16.1"
 },
 {
  "id": "day-count",
  "term": "Day count",
  "meaning": "The rule in a contract that turns two dates into a fraction of a year. Two rules can give different interest for the same dates.",
  "lesson": "16.1"
 },
 {
  "id": "zero-rate",
  "term": "Zero rate",
  "meaning": "The yearly rate for money that is lent today and paid back with all interest in one payment at a later date.",
  "lesson": "16.1"
 },
 {
  "id": "par-rate",
  "term": "Par rate",
  "meaning": "The coupon rate at which a new bond costs exactly its face value.",
  "lesson": "16.1"
 },
 {
  "id": "instantaneous-forward",
  "term": "Instantaneous forward rate",
  "meaning": "The forward rate for a very short loan that begins at a given future date.",
  "lesson": "16.1"
 },
 {
  "id": "curve-bootstrap",
  "term": "Bootstrapping a curve",
  "meaning": "Finding discount factors one date after the other, from the shortest quote to the longest, so that each contract comes out at its market price. It has nothing to do with drawing samples again.",
  "lesson": "16.2"
 },
 {
  "id": "interpolation",
  "term": "Interpolation",
  "meaning": "A rule for the values between two known points. The rule is a choice, not information.",
  "lesson": "16.2"
 },
 {
  "id": "flat-forward",
  "term": "Flat forward rates",
  "meaning": "A rule for the gaps in a curve: one constant forward rate between two quoted dates. The logarithm of the discount factor is then a straight line.",
  "lesson": "16.2"
 },
 {
  "id": "libor",
  "term": "LIBOR",
  "meaning": "A family of lending rates between banks, built from what a panel of banks submitted. The last settings were published in September 2024.",
  "lesson": "16.2"
 },
 {
  "id": "overnight-index-swap",
  "term": "Overnight index swap",
  "meaning": "A swap of a fixed rate against an overnight rate that is compounded day by day. Its rates are the usual raw material for a curve today.",
  "lesson": "16.2"
 },
 {
  "id": "repo",
  "term": "Repo",
  "meaning": "A loan secured by bonds: one side sells bonds and agrees to buy them back later at a fixed price. Short for repurchase agreement.",
  "lesson": "16.2"
 },
 {
  "id": "macaulay-duration",
  "term": "Macaulay duration",
  "meaning": "The average time until the payments of a bond arrive, weighted by what each payment is worth today. Measured in years.",
  "lesson": "16.3"
 },
 {
  "id": "modified-duration",
  "term": "Modified duration",
  "meaning": "The share of its value that a bond loses per unit of its yield, to first order. For a continuous yield it equals the Macaulay duration. For a yield with m payments a year, divide by 1 plus the yield over m.",
  "lesson": "16.3"
 },
 {
  "id": "dv01",
  "term": "DV01",
  "meaning": "The money that a position loses when all rates rise by one basis point. In this course it is positive for the owner of a bond. Its unit is money per basis point.",
  "lesson": "16.3"
 },
 {
  "id": "parallel-shift",
  "term": "Parallel shift",
  "meaning": "A move of the curve in which the zero rates for all dates change by the same amount.",
  "lesson": "16.3"
 },
 {
  "id": "barbell",
  "term": "Barbell and bullet",
  "meaning": "A barbell holds short and long bonds, and a bullet holds one date in the middle. They can have the same duration, and then the barbell has more convexity.",
  "lesson": "16.3"
 },
 {
  "id": "immunisation",
  "term": "Immunisation",
  "meaning": "Choosing bonds whose duration equals the time until the money is needed, so that a single parallel shift does no harm.",
  "lesson": "16.3"
 },
 {
  "id": "key-rate-dv01",
  "term": "DV01 by date",
  "meaning": "The DV01 split up over the dates of the curve: the money lost when only the rate for one date rises by one basis point. Also called key-rate DV01.",
  "lesson": "16.3"
 },
 {
  "id": "term-rate",
  "term": "Term rate",
  "meaning": "A rate for lending over a fixed period such as three or six months, known on the first day. It contains the risk of lending for that long.",
  "lesson": "16.4"
 },
 {
  "id": "discounting-curve",
  "term": "Discounting curve",
  "meaning": "The curve that says what a payment at a later date is worth today. For contracts with daily cash margin that earns the overnight rate, it is built from overnight rates.",
  "lesson": "16.4"
 },
 {
  "id": "forecasting-curve",
  "term": "Forecasting curve",
  "meaning": "The curve of forward rates of one floating rate, used for the size of the payments. Each kind of floating rate has a curve of its own.",
  "lesson": "16.4"
 },
 {
  "id": "rate-basis",
  "term": "Basis between two rates",
  "meaning": "The amount by which the forward rate of one floating rate lies above that of another for the same period.",
  "lesson": "16.4"
 },
 {
  "id": "multi-curve",
  "term": "Multi-curve pricing",
  "meaning": "Valuing a swap with one curve for the size of the payments and another one for their value today.",
  "lesson": "16.4"
 },
 {
  "id": "short-rate",
  "term": "Short rate",
  "meaning": "The interest rate for lending over the next instant. In practice the overnight rate stands in for it.",
  "lesson": "16.5"
 },
 {
  "id": "short-rate-model",
  "term": "Short-rate model",
  "meaning": "A model in which one random rate for the next instant decides the price of every bond.",
  "lesson": "16.5"
 },
 {
  "id": "vasicek-model",
  "term": "Vasicek model",
  "meaning": "A short rate that is pulled back to a usual level, with luck of constant size. Later rates are normal, and they can be negative.",
  "lesson": "16.5"
 },
 {
  "id": "cir-model",
  "term": "CIR model of the short rate",
  "meaning": "A short rate that is pulled back to a usual level, with luck that goes with the square root of the rate. It is never negative.",
  "lesson": "16.5"
 },
 {
  "id": "one-factor",
  "term": "One-factor model",
  "meaning": "A model with a single source of luck. All rates then move at the same moments, and in fixed proportions.",
  "lesson": "16.5"
 },
 {
  "id": "hull-white-model",
  "term": "Hull-White model",
  "meaning": "The Vasicek model with a level that changes with time, chosen so that the model gives back every discount factor of today.",
  "lesson": "16.6"
 },
 {
  "id": "exact-curve-fit",
  "term": "Exact fit to today's curve",
  "meaning": "A model property: its price for every zero-coupon bond today is the market's discount factor. It says nothing about later prices.",
  "lesson": "16.6"
 },
 {
  "id": "deterministic-shift",
  "term": "Deterministic shift",
  "meaning": "The known part of a random rate, a function of time only. The rate is this shift plus a random part that starts at zero.",
  "lesson": "16.6"
 },
 {
  "id": "hjm-framework",
  "term": "HJM framework",
  "meaning": "Modelling the whole curve of forward rates at once, starting from today's curve. Named after Heath, Jarrow and Morton.",
  "lesson": "16.7"
 },
 {
  "id": "hjm-drift-condition",
  "term": "HJM drift condition",
  "meaning": "The only drift of the forward rates that keeps every bond fair under Q: the volatility of the rate times the volatility of the bond that ends at its date.",
  "lesson": "16.7"
 },
 {
  "id": "bond-price-volatility",
  "term": "Volatility of a bond price",
  "meaning": "How strongly a bond price reacts to a shock, in percent: the volatilities of all forward rates up to its end, added up.",
  "lesson": "16.7"
 },
 {
  "id": "forward-volatility-shape",
  "term": "Volatility structure of forward rates",
  "meaning": "The function that says how strongly each source of chance moves the forward rate of each date. In the HJM framework it is the only thing that is chosen.",
  "lesson": "16.7"
 },
 {
  "id": "forward-market-model",
  "term": "Market model of forward rates",
  "meaning": "A model of a row of simple forward rates, each lognormal in the unit of the bond that ends with it. Also called the LIBOR market model or BGM model.",
  "lesson": "16.8"
 },
 {
  "id": "terminal-measure",
  "term": "Terminal measure",
  "meaning": "The forward measure of the last date in a row. Under it only the last forward rate has no drift.",
  "lesson": "16.8"
 },
 {
  "id": "backward-looking-rate",
  "term": "Backward-looking rate",
  "meaning": "A rate for a period that is compounded from overnight rates and known on the last day of the period.",
  "lesson": "16.8"
 },
 {
  "id": "forward-looking-rate",
  "term": "Forward-looking rate",
  "meaning": "A rate for a period that is fixed on its first day.",
  "lesson": "16.8"
 },
 {
  "id": "caplet",
  "term": "Caplet and floorlet",
  "meaning": "Options on the interest rate of one period. The caplet pays what the rate exceeds the strike, the floorlet what it falls short of it, both at the end of the period.",
  "lesson": "16.9"
 },
 {
  "id": "interest-rate-cap",
  "term": "Cap and floor on a rate",
  "meaning": "A row of caplets, or of floorlets, with one strike. The cap limits what a borrower pays, the floor secures what a lender gets.",
  "lesson": "16.9"
 },
 {
  "id": "swaption",
  "term": "Swaption",
  "meaning": "The right, without a duty, to enter a swap on a fixed date at a fixed rate. The payer swaption lets you pay that rate, the receiver swaption lets you receive it.",
  "lesson": "16.9"
 },
 {
  "id": "annuity-measure",
  "term": "Annuity measure",
  "meaning": "The weights for futures that belong to the annuity as unit. Under them the swap rate has no drift. Also called the swap measure.",
  "lesson": "16.9"
 },
 {
  "id": "shifted-lognormal",
  "term": "Shifted lognormal model",
  "meaning": "A model in which the rate plus a fixed shift moves in percent. The rate can fall below zero, but not below minus the shift.",
  "lesson": "16.9"
 },
 {
  "id": "default",
  "term": "Default",
  "meaning": "The failure of a borrower to pay what was agreed, when it was agreed.",
  "lesson": "17.1"
 },
 {
  "id": "hazard-rate",
  "term": "Hazard rate",
  "meaning": "The chance per year of failing in the next instant, among those that have not failed yet. Also called default intensity.",
  "lesson": "17.1"
 },
 {
  "id": "survival-curve",
  "term": "Survival curve",
  "meaning": "For each date, the probability that a borrower has not defaulted by then. It is e to the minus area under the hazard rate.",
  "lesson": "17.1"
 },
 {
  "id": "recovery-rate",
  "term": "Recovery rate",
  "meaning": "The share of a claim that the lender still gets after a default.",
  "lesson": "17.1"
 },
 {
  "id": "loss-given-default",
  "term": "Loss given default",
  "meaning": "The share of a claim that is lost after a default: 1 minus the recovery rate.",
  "lesson": "17.1"
 },
 {
  "id": "credit-spread",
  "term": "Credit spread",
  "meaning": "The extra yield of a bond over a bond of the same length that is sure to be paid.",
  "lesson": "17.1"
 },
 {
  "id": "default-probability-in-prices",
  "term": "Default probability in prices",
  "meaning": "The probability of default under Q that makes a price come out right. It contains a payment for bearing the risk and is not a forecast.",
  "lesson": "17.1"
 },
 {
  "id": "firm-year",
  "term": "Firm-year",
  "meaning": "One firm watched for one year. Failures divided by firm-years estimate a hazard rate, also when some firms join late or leave early.",
  "lesson": "17.1"
 },
 {
  "id": "credit-default-swap",
  "term": "Credit default swap",
  "meaning": "Insurance against the default of a borrower. The buyer pays a yearly premium until the end or until the default. The seller then pays the part that was lost.",
  "lesson": "17.2"
 },
 {
  "id": "premium-leg",
  "term": "Premium leg",
  "meaning": "The value today of all premiums that the buyer of protection will pay, on average over all futures.",
  "lesson": "17.2"
 },
 {
  "id": "protection-leg",
  "term": "Protection leg",
  "meaning": "The value today of the payment that the seller of protection makes if the borrower defaults, on average over all futures.",
  "lesson": "17.2"
 },
 {
  "id": "accrued-premium",
  "term": "Accrued premium",
  "meaning": "The premium for the time between the last payment date and the default. The buyer owes it when the default happens.",
  "lesson": "17.2"
 },
 {
  "id": "par-spread",
  "term": "Par spread",
  "meaning": "The yearly premium at which a new credit default swap is worth nothing to both sides.",
  "lesson": "17.2"
 },
 {
  "id": "risky-annuity",
  "term": "Risky annuity",
  "meaning": "The value today of receiving 1 a year until the end of the contract or until the default, whichever comes first.",
  "lesson": "17.2"
 },
 {
  "id": "upfront-payment",
  "term": "Upfront payment",
  "meaning": "The payment on the first day that makes up for a premium that is not the fair one.",
  "lesson": "17.2"
 },
 {
  "id": "structural-model",
  "term": "Structural model",
  "meaning": "A model of default that describes what the firm owns and owes. The firm defaults when its value is too small for its debt.",
  "lesson": "17.3"
 },
 {
  "id": "firm-value",
  "term": "Value of the firm",
  "meaning": "What everything the firm owns is worth. It is divided between those who lent it money and its shareholders.",
  "lesson": "17.3"
 },
 {
  "id": "limited-liability",
  "term": "Limited liability",
  "meaning": "Shareholders can lose what they paid for their shares and not more. The debts of the firm are not their debts.",
  "lesson": "17.3"
 },
 {
  "id": "distance-to-default",
  "term": "Distance to default",
  "meaning": "How many standard deviations the value of the firm would have to fall short of its average to end below the debt.",
  "lesson": "17.3"
 },
 {
  "id": "first-passage-default",
  "term": "First-passage model",
  "meaning": "A structural model in which the firm defaults as soon as its value touches a lower limit, and not only on the day the debt is due.",
  "lesson": "17.3"
 },
 {
  "id": "common-factor",
  "term": "Common factor",
  "meaning": "One random number that acts on all loans at once, such as the state of the economy.",
  "lesson": "17.4"
 },
 {
  "id": "conditionally-independent",
  "term": "Conditionally independent",
  "meaning": "Independent once a certain number is known. Given the common factor, one loan tells you nothing about another.",
  "lesson": "17.4"
 },
 {
  "id": "asset-correlation",
  "term": "Asset correlation",
  "meaning": "The correlation between the hidden numbers that decide whether two loans fail. The correlation between the defaults themselves is much smaller.",
  "lesson": "17.4"
 },
 {
  "id": "tranche",
  "term": "Tranche",
  "meaning": "A slice of the losses of a pool. The slice from 5% to 10% loses nothing until the pool has lost 5%, and is gone when the pool has lost 10%.",
  "lesson": "17.4"
 },
 {
  "id": "cdo",
  "term": "Collateralised debt obligation",
  "meaning": "A pool of loans or bonds that is sold in slices. Often called a CDO.",
  "lesson": "17.4"
 },
 {
  "id": "counterparty-risk",
  "term": "Counterparty risk",
  "meaning": "The danger that the other side of a contract fails before it has paid what it owes you.",
  "lesson": "17.5"
 },
 {
  "id": "credit-exposure",
  "term": "Credit exposure",
  "meaning": "What the other side would owe you if it failed now: the value of the contract to you, or zero if the value is negative.",
  "lesson": "17.5"
 },
 {
  "id": "expected-exposure",
  "term": "Expected exposure",
  "meaning": "The average of the credit exposure on one future date. Its average over all dates is called expected positive exposure.",
  "lesson": "17.5"
 },
 {
  "id": "cva",
  "term": "Credit valuation adjustment",
  "meaning": "The value today of what you may lose because the other side fails, called CVA. The contract is worth its usual value minus the CVA.",
  "lesson": "17.5"
 },
 {
  "id": "margin-period-of-risk",
  "term": "Margin period of risk",
  "meaning": "The time between the last collateral that was paid and the day on which a failed partner's trades are closed.",
  "lesson": "17.5"
 },
 {
  "id": "wrong-way-risk",
  "term": "Wrong-way risk",
  "meaning": "A link that makes the other side fail more often when it owes you much. The opposite is right-way risk.",
  "lesson": "17.5"
 },
 {
  "id": "xva",
  "term": "Valuation adjustments (XVA)",
  "meaning": "Amounts that are added to the plain value of a contract, for default, funding, margin and capital.",
  "lesson": "17.6"
 },
 {
  "id": "fva",
  "term": "Funding valuation adjustment",
  "meaning": "The value today of the extra interest that a bank pays or saves, against the overnight rate, because a contract is not margined. Called FVA.",
  "lesson": "17.6"
 },
 {
  "id": "funding-spread",
  "term": "Funding spread",
  "meaning": "What a bank pays above the overnight rate when it borrows without security.",
  "lesson": "17.6"
 },
 {
  "id": "dva",
  "term": "Debit valuation adjustment",
  "meaning": "The CVA seen from the other side: the value to you of what you will not pay if you fail. Called DVA.",
  "lesson": "17.6"
 },
 {
  "id": "mva",
  "term": "Margin valuation adjustment",
  "meaning": "The value today of the extra interest on the initial margin that must be deposited over the life of a contract. Called MVA.",
  "lesson": "17.6"
 },
 {
  "id": "kva",
  "term": "Capital valuation adjustment",
  "meaning": "The value today of the return that shareholders ask for the capital that rules require for a contract. Called KVA.",
  "lesson": "17.6"
 },
 {
  "id": "debt-overhang",
  "term": "Debt overhang",
  "meaning": "New business of a firm in debt also makes the old debt safer. That part of its gain goes to the creditors, not to the owners who pay for it.",
  "lesson": "17.6"
 },
 {
  "id": "utility",
  "term": "Utility",
  "meaning": "A number for how good an amount of wealth is for one person. Only which average is larger matters, not the number itself.",
  "lesson": "18.1"
 },
 {
  "id": "certainty-equivalent",
  "term": "Certainty equivalent",
  "meaning": "The sure amount that is exactly as good for a person as a given risky one.",
  "lesson": "18.1"
 },
 {
  "id": "risk-discount",
  "term": "Risk discount",
  "meaning": "The average of a risky amount minus its certainty equivalent. Many books call it the risk premium of the gamble.",
  "lesson": "18.1"
 },
 {
  "id": "risk-aversion",
  "term": "Risk aversion",
  "meaning": "How strongly a utility curve bends. The absolute one is measured per unit of money, the relative one per share of wealth.",
  "lesson": "18.1"
 },
 {
  "id": "expected-utility",
  "term": "Expected utility",
  "meaning": "The average of the utility over all outcomes. A person who follows this rule picks the choice with the largest one.",
  "lesson": "18.1"
 },
 {
  "id": "mean-variance",
  "term": "Mean-variance optimisation",
  "meaning": "Choosing portfolio weights by two numbers only: the average return, which should be high, and the variance, which should be low.",
  "lesson": "18.2"
 },
 {
  "id": "efficient-frontier",
  "term": "Efficient frontier",
  "meaning": "The mixes that have the highest average return for their risk. No other mix has the same risk and a higher average.",
  "lesson": "18.2"
 },
 {
  "id": "tangency-portfolio",
  "term": "Tangency portfolio",
  "meaning": "The mix without cash that has the highest average return above cash per unit of volatility. A line from cash touches the frontier there.",
  "lesson": "18.2"
 },
 {
  "id": "two-fund-separation",
  "term": "Two-fund separation",
  "meaning": "The result that all portfolios that are best by average and variance are mixes of the same two funds, whatever the investor's dislike of risk.",
  "lesson": "18.2"
 },
 {
  "id": "capm",
  "term": "CAPM",
  "meaning": "Capital asset pricing model. If everybody holds the best mix, an asset's average return above cash is its beta times that of the market.",
  "lesson": "18.3"
 },
 {
  "id": "market-portfolio",
  "term": "Market portfolio",
  "meaning": "All risky assets together, each with its share of the total value. It is what all investors hold between them.",
  "lesson": "18.3"
 },
 {
  "id": "security-market-line",
  "term": "Security market line",
  "meaning": "The straight line that gives the average return for each beta. It starts at cash and passes through the market at a beta of 1.",
  "lesson": "18.3"
 },
 {
  "id": "arbitrage-pricing",
  "term": "Arbitrage pricing theory",
  "meaning": "If a few factors move all returns, average returns above cash must be exposures times one fixed price for each factor. Otherwise there is a profit without risk, or nearly without.",
  "lesson": "18.3"
 },
 {
  "id": "exposure",
  "term": "Exposure",
  "meaning": "How strongly a return reacts to a factor. With an exposure of 2, it moves 2% when the factor moves 1%.",
  "lesson": "18.3"
 },
 {
  "id": "factor-premium",
  "term": "Factor premium",
  "meaning": "The average return above cash for one unit of exposure to a factor and none to the others.",
  "lesson": "18.3"
 },
 {
  "id": "factor-return",
  "term": "Factor return",
  "meaning": "What a factor did on one day. All assets feel it, each through its own exposure.",
  "lesson": "18.4"
 },
 {
  "id": "factor-risk",
  "term": "Factor risk",
  "meaning": "The part of a portfolio's variance that comes from its exposures to the common factors. More assets do not remove it.",
  "lesson": "18.4"
 },
 {
  "id": "statistical-factor",
  "term": "Statistical factor",
  "meaning": "A factor computed from the returns alone, as a principal component. It has no name, and it can be turned into another set that fits equally well.",
  "lesson": "18.4"
 },
 {
  "id": "cross-sectional-regression",
  "term": "Cross-sectional regression",
  "meaning": "A regression over many assets on one single day. With the exposures given, the slopes are the factor returns of that day.",
  "lesson": "18.4"
 },
 {
  "id": "plug-in",
  "term": "Plug-in portfolio",
  "meaning": "The best mix computed as if the estimated averages were the true ones.",
  "lesson": "18.5"
 },
 {
  "id": "robust-optimisation",
  "term": "Robust optimisation",
  "meaning": "Choosing the decision that is best in the worst case, among all inputs that you still think possible.",
  "lesson": "18.5"
 },
 {
  "id": "reverse-optimisation",
  "term": "Reverse optimisation",
  "meaning": "Asking which average returns would make a given portfolio the best one.",
  "lesson": "18.5"
 },
 {
  "id": "black-litterman",
  "term": "Black-Litterman method",
  "meaning": "Start from the average returns that make the market portfolio the best one, and update them with your own opinions by Bayes' rule.",
  "lesson": "18.5"
 },
 {
  "id": "investor-view",
  "term": "View (of an investor)",
  "meaning": "An opinion about the average return of one portfolio, with a number for how uncertain it is.",
  "lesson": "18.5"
 },
 {
  "id": "risk-contribution",
  "term": "Risk contribution",
  "meaning": "The part of a portfolio's volatility that is counted for one position: its size times the extra volatility for a little more of it. All parts add up to the volatility.",
  "lesson": "18.6"
 },
 {
  "id": "risk-parity",
  "term": "Risk parity",
  "meaning": "Choosing the weights so that every position has the same risk contribution. Also called the equal risk portfolio.",
  "lesson": "18.6"
 },
 {
  "id": "risk-budget",
  "term": "Risk budget",
  "meaning": "The share of the risk that each position is meant to bring, decided before the weights. Equal shares give risk parity.",
  "lesson": "18.6"
 },
 {
  "id": "hierarchical-clustering",
  "term": "Hierarchical clustering",
  "meaning": "Joining the two closest groups again and again, until one group is left. The result is a tree.",
  "lesson": "18.6"
 },
 {
  "id": "single-linkage",
  "term": "Single linkage",
  "meaning": "A rule for the distance between two groups: the distance of their two closest members.",
  "lesson": "18.6"
 },
 {
  "id": "growth-rate",
  "term": "Growth rate",
  "meaning": "The average log growth of wealth per round. In the long run almost every single history grows at this rate.",
  "lesson": "18.7"
 },
 {
  "id": "kelly-criterion",
  "term": "Kelly criterion",
  "meaning": "The rule to stake the share of wealth that makes the average logarithm of wealth largest. For repeated independent bets with known chances no rule grows faster in the long run.",
  "lesson": "18.7"
 },
 {
  "id": "fractional-kelly",
  "term": "Fractional Kelly",
  "meaning": "Staking a fixed part, such as half, of the Kelly share. It gives up some growth and has much smaller swings.",
  "lesson": "18.7"
 },
 {
  "id": "merton-problem",
  "term": "Merton's portfolio problem",
  "meaning": "How much of a fortune to hold in a risky fund, and how much to spend, at every moment, so that expected utility is largest.",
  "lesson": "18.8"
 },
 {
  "id": "merton-share",
  "term": "Merton share",
  "meaning": "The answer for constant parameters and power utility: average return above cash, divided by relative risk aversion times variance. It depends neither on wealth nor on the time left.",
  "lesson": "18.8"
 },
 {
  "id": "sure-rate",
  "term": "Sure rate",
  "meaning": "The interest rate without risk that is as good for an investor as a given strategy, over the whole horizon.",
  "lesson": "18.8"
 },
 {
  "id": "historical-simulation",
  "term": "Historical simulation",
  "meaning": "Value at Risk read from the sorted losses that today's position would have made on past days.",
  "lesson": "18.9"
 },
 {
  "id": "var-exception",
  "term": "Exception",
  "meaning": "A day on which the loss is larger than the Value at Risk that was stated before the day.",
  "lesson": "18.9"
 },
 {
  "id": "coherent-measure",
  "term": "Coherent risk measure",
  "meaning": "A rule that turns a loss into one number and has four properties: a loss that is larger on every path never gets a smaller number, two risks together never get more than the two numbers added, twice the position gets twice the number, and sure cash lowers it by its amount.",
  "lesson": "18.10"
 },
 {
  "id": "subadditive",
  "term": "Subadditive",
  "meaning": "The number for two risks together is never larger than the two numbers added. Expected shortfall has this property, Value at Risk does not.",
  "lesson": "18.10"
 },
 {
  "id": "backtest-of-a-limit",
  "term": "Backtest of a limit",
  "meaning": "Comparing daily limits with the losses that followed: how many breaks there were, whether they came close together, and how deep they were.",
  "lesson": "18.10"
 },
 {
  "id": "zones",
  "term": "Traffic-light zones",
  "meaning": "The green, amber and red ranges for the number of breaks of a 99% limit in 250 days, in the rules of the Basel Committee.",
  "lesson": "18.10"
 },
 {
  "id": "excess",
  "term": "Excess over a threshold",
  "meaning": "How far a loss goes beyond a chosen threshold, counted only on the days that pass it.",
  "lesson": "18.11"
 },
 {
  "id": "generalised-pareto",
  "term": "Generalised Pareto distribution",
  "meaning": "The family of curves that excesses over a high threshold settle on. It has a scale β and a shape ξ.",
  "lesson": "18.11"
 },
 {
  "id": "tail-shape",
  "term": "Shape of a tail",
  "meaning": "The number ξ. Above 0 the tail is a power law with exponent 1/ξ, at 0 it falls like an exponential, and below 0 there is a largest possible loss.",
  "lesson": "18.11"
 },
 {
  "id": "stress-test",
  "term": "Stress test",
  "meaning": "Computing the loss of today's book for a bad day that somebody has written down, whatever its chance.",
  "lesson": "18.11"
 },
 {
  "id": "reverse-stress-test",
  "term": "Reverse stress test",
  "meaning": "Starting from the loss that would end the firm, and searching for the most likely move that causes it.",
  "lesson": "18.11"
 },
 {
  "id": "signal",
  "term": "Signal",
  "meaning": "A number that is known when the order goes out and that is meant to say something about a later return.",
  "lesson": "19.1"
 },
 {
  "id": "z-score",
  "term": "Z-score",
  "meaning": "How unusual a value is: its distance from the usual level, counted in usual moves. For a signal, both must come from the past only.",
  "lesson": "19.1"
 },
 {
  "id": "holding-delay",
  "term": "Delay",
  "meaning": "The number of rows between the data a rule uses and the return it earns. In daily data it is at least one.",
  "lesson": "19.1"
 },
 {
  "id": "test-plan",
  "term": "Test plan",
  "meaning": "A dated note, written before the result is seen, that fixes the formula, the direction, the data, the one test that counts and its limit.",
  "lesson": "19.1"
 },
 {
  "id": "turnover",
  "term": "Turnover",
  "meaning": "How many units are traded in a period, purchases and sales together. Costs grow with it.",
  "lesson": "19.2"
 },
 {
  "id": "date-stamp",
  "term": "Date stamp",
  "meaning": "The day or the time that a file writes next to a number. It may be the day it belongs to, the day it was published, or a mistake.",
  "lesson": "19.2"
 },
 {
  "id": "hold-out",
  "term": "Hold-out",
  "meaning": "Data that are locked away and play no part in any choice about the rule. A result on them is called out-of-sample, and there is one honest look.",
  "lesson": "19.2"
 },
 {
  "id": "walk-forward",
  "term": "Walk-forward test",
  "meaning": "Choosing with the data up to a date, trading the next stretch with that choice, and moving on. Only the stretches after each choice count.",
  "lesson": "19.2"
 },
 {
  "id": "overlapping",
  "term": "Overlapping returns",
  "meaning": "Returns over several days that start on every day, so that neighbours share most of their days.",
  "lesson": "19.2"
 },
 {
  "id": "drawdown",
  "term": "Drawdown",
  "meaning": "How far the value is below its highest point so far, usually in percent of that highest point. The largest one of a record is the maximum drawdown.",
  "lesson": "19.3"
 },
 {
  "id": "running-high",
  "term": "High so far",
  "meaning": "The largest value reached up to now, also called the running maximum or the high-water mark.",
  "lesson": "19.3"
 },
 {
  "id": "number-of-trials",
  "term": "Number of trials",
  "meaning": "How many versions were tried before this one was shown, counting those that were dropped.",
  "lesson": "19.3"
 },
 {
  "id": "expected-best",
  "term": "Expected best",
  "meaning": "What the best of several useless strategies shows on average, by luck alone.",
  "lesson": "19.3"
 },
 {
  "id": "deflated-sharpe-ratio",
  "term": "Deflated Sharpe ratio",
  "meaning": "A probability and not a ratio: how surely a Sharpe ratio lies above the expected best of that many useless tries. It uses the length, skewness and kurtosis of the record, and the number and spread of the tries.",
  "lesson": "19.3"
 },
 {
  "id": "momentum",
  "term": "Momentum",
  "meaning": "The tendency of past winners to go on doing better than past losers, or of a price to go on in the direction in which it has moved.",
  "lesson": "19.4"
 },
 {
  "id": "momentum-over-time",
  "term": "Momentum over time",
  "meaning": "Each share is held in the direction of its own past return. Whether it pays depends on the memory of each share. Also called time-series momentum.",
  "lesson": "19.4"
 },
 {
  "id": "momentum-across",
  "term": "Momentum across shares",
  "meaning": "Shares are ranked against each other. The past winners are bought and the past losers sold, whatever the market did. Also called cross-sectional momentum.",
  "lesson": "19.4"
 },
 {
  "id": "lead-lag",
  "term": "Lead and lag",
  "meaning": "The returns of some shares tell something about the later returns of others, while no share needs to have a memory of its own.",
  "lesson": "19.4"
 },
 {
  "id": "pairs-trading",
  "term": "Pairs trading",
  "meaning": "Buying the cheap one and selling the dear one of two related shares when their gap is wide, and closing both when it is back at its level.",
  "lesson": "19.5"
 },
 {
  "id": "statistical-arbitrage",
  "term": "Statistical arbitrage",
  "meaning": "Trading many small, hedged bets on prices coming back to each other. Each bet can lose. The hope lies in their number.",
  "lesson": "19.5"
 },
 {
  "id": "formation-period",
  "term": "Formation period",
  "meaning": "The stretch of past days on which slope, level and width of a gap are fitted. The trading days come after it.",
  "lesson": "19.5"
 },
 {
  "id": "information-coefficient",
  "term": "Information coefficient (IC)",
  "meaning": "The correlation, across shares and for one date, between a signal and the return that comes after it.",
  "lesson": "19.6"
 },
 {
  "id": "rank-correlation",
  "term": "Rank correlation",
  "meaning": "The ordinary correlation of the ranks. It asks only whether the order agrees, so one extreme value cannot rule it. Also called Spearman correlation.",
  "lesson": "19.6"
 },
 {
  "id": "breadth",
  "term": "Breadth",
  "meaning": "The number of independent bets in a year.",
  "lesson": "19.6"
 },
 {
  "id": "information-ratio",
  "term": "Information ratio",
  "meaning": "Average gain of the bets above the benchmark, divided by the spread of that gain, per year. For a rule whose holdings add up to zero it is its Sharpe ratio.",
  "lesson": "19.6"
 },
 {
  "id": "price-time-priority",
  "term": "Price-time priority",
  "meaning": "The rule that the best price trades first, and among equal prices the order that came first.",
  "lesson": "19.7"
 },
 {
  "id": "microstructure",
  "term": "Market microstructure",
  "meaning": "The study of how orders become trades and prices: who waits, who hurries, and what each trade reveals.",
  "lesson": "19.7"
 },
 {
  "id": "effective-spread",
  "term": "Effective spread",
  "meaning": "Twice the distance between the price paid and the middle at that moment. It is what a round trip really costs.",
  "lesson": "19.7"
 },
 {
  "id": "calls-per-order",
  "term": "Branching ratio",
  "meaning": "In a self-exciting process, the average number of events that one event calls directly. It must be below 1.",
  "lesson": "19.7"
 },
 {
  "id": "adverse-selection",
  "term": "Adverse selection",
  "meaning": "The other side chooses when to trade and knows more than you. So your trades happen more often when they are bad for you.",
  "lesson": "19.8"
 },
 {
  "id": "reservation-price",
  "term": "Reservation price",
  "meaning": "The price at which it makes no difference to you whether you trade. For a person who holds much, it lies below the market price.",
  "lesson": "19.8"
 },
 {
  "id": "markout",
  "term": "Markout",
  "meaning": "The average move of the middle price some time after a trade, seen from the maker's side. It measures how much the customers knew.",
  "lesson": "19.8"
 },
 {
  "id": "implementation-shortfall",
  "term": "Implementation shortfall",
  "meaning": "The value of a trade on paper at the moment of the decision, minus what it really brought. It holds fees, impact, the market's moves and what was never traded.",
  "lesson": "19.9"
 },
 {
  "id": "permanent-impact",
  "term": "Permanent impact",
  "meaning": "The part of a price move by your own order that stays after you have finished.",
  "lesson": "19.9"
 },
 {
  "id": "temporary-impact",
  "term": "Temporary impact",
  "meaning": "The worse price that you accept for trading fast. It is gone when you stop.",
  "lesson": "19.9"
 },
 {
  "id": "square-root-law",
  "term": "Square root law of impact",
  "meaning": "The finding that a whole order moves the price in proportion to the square root of its size, over a middle range of sizes.",
  "lesson": "19.9"
 },
 {
  "id": "almgren-chriss",
  "term": "Almgren-Chriss schedule",
  "meaning": "The plan for selling a large position with the smallest sum of average cost and risk aversion times variance.",
  "lesson": "19.9"
 },
 {
  "id": "target-holding",
  "term": "Target portfolio",
  "meaning": "What you would hold today if trading cost nothing: the best mix for today's forecasts.",
  "lesson": "19.10"
 },
 {
  "id": "trading-rate",
  "term": "Trading rate",
  "meaning": "The part of the gap between your holding and your aim that you trade each day.",
  "lesson": "19.10"
 },
 {
  "id": "aim-portfolio",
  "term": "Aim portfolio",
  "meaning": "A weighted average of today's target and the targets expected for later days. With trading costs you move towards it and not towards today's target.",
  "lesson": "19.10"
 },
 {
  "id": "signal-decay",
  "term": "Signal decay",
  "meaning": "How quickly a forecast loses its strength from one day to the next. Also called alpha decay.",
  "lesson": "19.10"
 },
 {
  "id": "training-data",
  "term": "Training data",
  "meaning": "The rows from which a model learns its numbers. How well it fits them says little about new rows.",
  "lesson": "20.1"
 },
 {
  "id": "overfitting",
  "term": "Overfitting",
  "meaning": "Learning the luck of the training data along with the pattern. The fit looks better, and the forecasts get worse.",
  "lesson": "20.1"
 },
 {
  "id": "bias-variance",
  "term": "Bias-variance trade-off",
  "meaning": "A stiff model misses the truth in the same way each time. A flexible one follows the luck of each sample. Curing one fault often feeds the other.",
  "lesson": "20.1"
 },
 {
  "id": "new-data-r2",
  "term": "R² on new data",
  "meaning": "One minus the squared misses on rows the model has not seen, divided by those of a plain forecast such as zero. It is negative if the plain forecast was better.",
  "lesson": "20.1"
 },
 {
  "id": "break-even-record",
  "term": "Break-even record",
  "meaning": "The number of rows a fitted forecast needs before it is better, on average, than forecasting nothing.",
  "lesson": "20.1"
 },
 {
  "id": "ridge",
  "term": "Ridge regression",
  "meaning": "Least squares with a penalty on the sum of the squared slopes. It makes all slopes smaller and drops none.",
  "lesson": "20.2"
 },
 {
  "id": "lasso",
  "term": "Lasso",
  "meaning": "Least squares with a penalty on the sum of the absolute slopes. It makes slopes smaller and sets weak ones to exactly zero.",
  "lesson": "20.2"
 },
 {
  "id": "elastic-net",
  "term": "Elastic net",
  "meaning": "Least squares with both penalties, on the squares and on the absolute values. It can drop weak columns and lets similar ones share.",
  "lesson": "20.2"
 },
 {
  "id": "soft-threshold",
  "term": "Soft threshold",
  "meaning": "Moves a number towards zero by a fixed amount, and stops at zero. For one column it is what the lasso does.",
  "lesson": "20.2"
 },
 {
  "id": "coordinate-descent",
  "term": "Coordinate descent",
  "meaning": "Finds the lowest point of a function by improving one number at a time while the others stand still, round after round.",
  "lesson": "20.2"
 },
 {
  "id": "decision-tree",
  "term": "Decision tree",
  "meaning": "A forecast made by asking yes-or-no questions about the inputs, one after the other. Each end group forecasts its own average.",
  "lesson": "20.3"
 },
 {
  "id": "interaction",
  "term": "Interaction",
  "meaning": "The effect of one input depends on the value of another one. Adding up separate effects cannot describe it.",
  "lesson": "20.3"
 },
 {
  "id": "bagging",
  "term": "Bagging",
  "meaning": "Growing many trees, each on its own bootstrap sample of the rows, and averaging their forecasts.",
  "lesson": "20.3"
 },
 {
  "id": "random-forest",
  "term": "Random forest",
  "meaning": "Bagging in which each question may only use a few columns drawn at random, so that the trees resemble each other less.",
  "lesson": "20.3"
 },
 {
  "id": "out-of-bag",
  "term": "Out-of-bag score",
  "meaning": "A test without extra data: each row is forecast only by the trees whose bootstrap sample did not contain it.",
  "lesson": "20.3"
 },
 {
  "id": "boosting",
  "term": "Boosting",
  "meaning": "Growing small trees one after the other, each on what the sum of the earlier ones still misses.",
  "lesson": "20.3"
 },
 {
  "id": "learning-rate",
  "term": "Learning rate",
  "meaning": "The share of each new tree that boosting adds to the forecast. Small steps need more rounds and follow the noise more slowly.",
  "lesson": "20.3"
 },
 {
  "id": "cross-validation",
  "term": "Cross-validation",
  "meaning": "Cut the rows into parts. Each part is the test once, while the others train the model. The score is taken over all parts.",
  "lesson": "20.4"
 },
 {
  "id": "label",
  "term": "Label",
  "meaning": "The result that a model learns to forecast, such as the return over the next 20 days.",
  "lesson": "20.4"
 },
 {
  "id": "purging",
  "term": "Purging",
  "meaning": "Taking those rows out of the training data whose labels share time with a label of the test.",
  "lesson": "20.4"
 },
 {
  "id": "embargo",
  "term": "Embargo",
  "meaning": "Leaving out some more training rows right after the test period, because the data have memory.",
  "lesson": "20.4"
 },
 {
  "id": "feature",
  "term": "Feature",
  "meaning": "An input that a model may use for a forecast. For each row it must be known at the moment of the decision.",
  "lesson": "20.5"
 },
 {
  "id": "leakage",
  "term": "Leakage",
  "meaning": "Something in the training or the features that would not be known at the moment of the forecast. The score in the test is then better than it will be in use.",
  "lesson": "20.5"
 },
 {
  "id": "triple-barrier",
  "term": "Triple-barrier label",
  "meaning": "A label that says which came first: a gain of a set size, a loss of a set size, or the end of a time limit.",
  "lesson": "20.5"
 },
 {
  "id": "k-means",
  "term": "k-means",
  "meaning": "A way to cut data into k groups: give each point to its nearest centre, move each centre to the average of its points, repeat.",
  "lesson": "20.6"
 },
 {
  "id": "hidden-markov-model",
  "term": "Hidden Markov model",
  "meaning": "A Markov chain that nobody sees, and a reading on each day whose chances depend on the state of that day.",
  "lesson": "20.6"
 },
 {
  "id": "filtered-probability",
  "term": "Filtered probability",
  "meaning": "The chance of a hidden state on day t, given the readings up to day t. It can be known on day t.",
  "lesson": "20.6"
 },
 {
  "id": "smoothed-probability",
  "term": "Smoothed probability",
  "meaning": "The chance of a hidden state on day t, given all readings, also the later ones. It cannot be known on day t.",
  "lesson": "20.6"
 },
 {
  "id": "forward-backward",
  "term": "Forward and backward pass",
  "meaning": "Two walks through the data. The first collects what the past says about each day, the second what the future says.",
  "lesson": "20.6"
 },
 {
  "id": "baum-welch",
  "term": "Baum-Welch",
  "meaning": "Fits a hidden Markov model: compute the smoothed probabilities, use them as weights to estimate all numbers again, repeat. The likelihood never falls.",
  "lesson": "20.6"
 },
 {
  "id": "regime",
  "term": "Regime",
  "meaning": "A spell of time in which a market follows the same rules, such as a calm or a stormy one. It is usually not visible, only guessed.",
  "lesson": "20.6"
 },
 {
  "id": "neural-network",
  "term": "Neural network",
  "meaning": "A function built from many simple pieces: weighted sums, each bent by a fixed curve, added up again. The weights are found from examples.",
  "lesson": "20.7"
 },
 {
  "id": "hidden-layer",
  "term": "Hidden layer",
  "meaning": "The bent sums between the inputs and the output of a network. Each one is called a unit.",
  "lesson": "20.7"
 },
 {
  "id": "hinge",
  "term": "Hinge",
  "meaning": "The function $\\max(0, x)$: flat, then a straight slope. Networks with hinges are made of straight pieces. Also called ReLU.",
  "lesson": "20.7"
 },
 {
  "id": "backpropagation",
  "term": "Backpropagation",
  "meaning": "Reverse mode for a network: one walk back from the loss gives the slopes in all weights.",
  "lesson": "20.7"
 },
 {
  "id": "deep-hedging",
  "term": "Deep hedging",
  "meaning": "Finding a hedge by training a network on simulated markets with costs, so that a chosen measure of the final loss is small.",
  "lesson": "20.7"
 },
 {
  "id": "policy",
  "term": "Policy",
  "meaning": "A rule that says what to do in each state, such as how many shares to hold, given the price, the time left and the shares held now.",
  "lesson": "20.7"
 },
 {
  "id": "decision-problem",
  "term": "Decision problem",
  "meaning": "States, actions, costs, and the chance of each next state. The next state may depend on the past only through the present state and action. Also called Markov decision process.",
  "lesson": "20.8"
 },
 {
  "id": "bellman-equation",
  "term": "Bellman equation",
  "meaning": "The value of a state is the smallest sum of the cost now and the average value of the next state.",
  "lesson": "20.8"
 },
 {
  "id": "action-value",
  "term": "Action value (Q)",
  "meaning": "Average cost of taking one action now and acting in the best way afterwards. The best action has the smallest one.",
  "lesson": "20.8"
 },
 {
  "id": "q-learning",
  "term": "Q-learning",
  "meaning": "Learning action values from tries: after each step the old note moves a little towards the cost just seen plus the best note of the next state.",
  "lesson": "20.8"
 },
 {
  "id": "exploration",
  "term": "Exploration",
  "meaning": "Sometimes taking an action that does not look best, in order to learn what it brings.",
  "lesson": "20.8"
 },
 {
  "id": "reinforcement-learning",
  "term": "Reinforcement learning",
  "meaning": "Finding a good policy from the costs or rewards of tried actions, without knowing the chances in advance.",
  "lesson": "20.8"
 },
 {
  "id": "compiler",
  "term": "Compiler",
  "meaning": "A program that translates the text of another program into instructions for the processor, before that program runs. It also checks the types.",
  "lesson": "21.1"
 },
 {
  "id": "data-type",
  "term": "Data type",
  "meaning": "What the bits of a stored number mean and how many there are, such as a whole number in 32 bits or a decimal number in 64.",
  "lesson": "21.1"
 },
 {
  "id": "integer-overflow",
  "term": "Integer overflow",
  "meaning": "A whole number becomes too large for the bits of its type. What is stored then is not the true result.",
  "lesson": "21.1"
 },
 {
  "id": "undefined-behaviour",
  "term": "Undefined behaviour",
  "meaning": "A program breaks a rule for which the C++ standard promises nothing. It may crash, or it may print a sensible number that is wrong.",
  "lesson": "21.1"
 },
 {
  "id": "sanitizer",
  "term": "Sanitizer",
  "meaning": "Extra checks that the compiler builds into a program for testing. They stop it at the first forbidden step and say in which line.",
  "lesson": "21.1"
 },
 {
  "id": "cache-line",
  "term": "Cache line",
  "meaning": "A short stretch of neighbouring memory, often 64 or 128 bytes, that is always fetched as a whole and kept close to the processor for a while.",
  "lesson": "21.1"
 },
 {
  "id": "stack-memory",
  "term": "Stack",
  "meaning": "The part of memory where a function keeps its own variables. The room is given back when the block of code ends.",
  "lesson": "21.1"
 },
 {
  "id": "heap-memory",
  "term": "Heap",
  "meaning": "The part of memory from which a program takes blocks of any size while it runs. The numbers of a vector live here.",
  "lesson": "21.1"
 },
 {
  "id": "cpp-reference",
  "term": "Reference (in C++)",
  "meaning": "A second name for an existing variable. Nothing is copied, and a change through one name is seen through the other.",
  "lesson": "21.1"
 },
 {
  "id": "cpp-class",
  "term": "Class (in C++)",
  "meaning": "A type of your own that keeps some data together with the functions that work on it. Its private data can be changed by these functions only.",
  "lesson": "21.2"
 },
 {
  "id": "virtual-function",
  "term": "Virtual function",
  "meaning": "A function that a base class promises and each derived class fills in for itself. The caller does not need to know which class it has.",
  "lesson": "21.2"
 },
 {
  "id": "thread",
  "term": "Thread",
  "meaning": "One line of work inside a program. Several threads of a program can run at the same time on different cores and see the same memory.",
  "lesson": "21.2"
 },
 {
  "id": "data-race",
  "term": "Data race",
  "meaning": "Two threads use the same place in memory at the same time without a guard, and at least one of them writes. In C++ the result is undefined behaviour.",
  "lesson": "21.2"
 },
 {
  "id": "mutex-lock",
  "term": "Lock",
  "meaning": "A guard that lets one thread at a time into a piece of code. The others wait until it is free. In C++ it is called a mutex.",
  "lesson": "21.2"
 },
 {
  "id": "running-statistics",
  "term": "Running mean and variance",
  "meaning": "A mean and a sum of squared distances that are updated with each new number, so that the numbers themselves need not be stored.",
  "lesson": "21.2"
 },
 {
  "id": "sql",
  "term": "SQL",
  "meaning": "The language for questions to a database. You describe the table that you want, and the database decides how to find it.",
  "lesson": "21.3"
 },
 {
  "id": "join-tables",
  "term": "Join",
  "meaning": "Bringing two tables together. The result has one row for every pair of rows that match, so a row can appear several times.",
  "lesson": "21.3"
 },
 {
  "id": "group-by",
  "term": "GROUP BY",
  "meaning": "Puts rows with the same value into one group and returns one row for each group, for example with a sum or a count.",
  "lesson": "21.3"
 },
 {
  "id": "window-function",
  "term": "Window function",
  "meaning": "A calculation over neighbouring rows, such as a running sum, that keeps every row. In SQL it is written with OVER.",
  "lesson": "21.3"
 },
 {
  "id": "as-of-join",
  "term": "As-of join",
  "meaning": "Joins each row with the last row of another table that was known at its time, for example a trade with the last quote before it.",
  "lesson": "21.3"
 },
 {
  "id": "sql-null",
  "term": "NULL",
  "meaning": "The mark for a missing value in a database. It is not zero, and a comparison with it is neither true nor false.",
  "lesson": "21.3"
 },
 {
  "id": "utc",
  "term": "UTC",
  "meaning": "The common time of the world, without summer time. Local times are given as a distance from it, such as +05:30 for India.",
  "lesson": "21.3"
 },
 {
  "id": "version-control",
  "term": "Version control",
  "meaning": "A record of every state of a folder that you chose to save, with a message and a date. Git is the program that most people use for it.",
  "lesson": "21.4"
 },
 {
  "id": "commit",
  "term": "Commit",
  "meaning": "One saved state of a folder in git, with a message and a fingerprint that depends on the content and on the commit before it.",
  "lesson": "21.4"
 },
 {
  "id": "software-test",
  "term": "Test (of a program)",
  "meaning": "A small piece of code that runs a function with an example whose answer is known, and reports if the answer is different.",
  "lesson": "21.4"
 },
 {
  "id": "planted-mistake",
  "term": "Planted mistake",
  "meaning": "A mistake that you put into a program on purpose, to see whether the tests notice it.",
  "lesson": "21.4"
 },
 {
  "id": "bisection-of-versions",
  "term": "Halving the history",
  "meaning": "To find the version in which something broke, look at the middle one and keep the half that contains the change.",
  "lesson": "21.4"
 },
 {
  "id": "file-fingerprint",
  "term": "Fingerprint of a file",
  "meaning": "A short string of signs computed from the content of a file. If one digit changes, the fingerprint is completely different. Also called a hash.",
  "lesson": "21.4"
 },
 {
  "id": "pinned-version",
  "term": "Pinned version",
  "meaning": "The exact version number of a package, written into the project, so that another computer installs the same one.",
  "lesson": "21.4"
 },
 {
  "id": "brain-teaser",
  "term": "Brain teaser",
  "meaning": "A short puzzle in an interview. Say aloud how you get to the answer, and not only the answer itself.",
  "lesson": "21.5"
 },
 {
  "id": "first-step-analysis",
  "term": "First-step analysis",
  "meaning": "Asking what can happen in the next step, and writing the answer as an average of the answers after it. It turns a waiting time into a linear equation.",
  "lesson": "21.5"
 },
 {
  "id": "look-then-leap",
  "term": "Look-then-leap rule",
  "meaning": "Look at some offers without taking any. Then take the first one that is better than all of them.",
  "lesson": "21.5"
 },
 {
  "id": "symmetry-argument",
  "term": "Symmetry argument",
  "meaning": "If two cases differ only by their names, they have the same probability. It often replaces a long calculation.",
  "lesson": "21.5"
 },
 {
  "id": "touch-contract",
  "term": "Touch contract",
  "meaning": "It pays a fixed amount at the first moment at which a price reaches a given level. Also called a one-touch or American digital.",
  "lesson": "21.6"
 },
 {
  "id": "power-contract",
  "term": "Power contract",
  "meaning": "It pays a power of the share price at expiry, such as the square or the root.",
  "lesson": "21.6"
 },
 {
  "id": "limit-check",
  "term": "Limit check",
  "meaning": "Testing an answer at the ends: volatility zero or without limit, no time left, a strike of zero. A formula that fails there is wrong.",
  "lesson": "21.6"
 },
 {
  "id": "two-sided-quote",
  "term": "Two-sided quote",
  "meaning": "A bid and an ask from the same person at the same time. The other side chooses whether to sell, to buy or to walk on.",
  "lesson": "21.7"
 },
 {
  "id": "rule-of-70",
  "term": "Rule of 70",
  "meaning": "Money that grows by p percent a year doubles in about 70/p years. It is exact near 2%, and too short above that.",
  "lesson": "21.7"
 },
 {
  "id": "break-even-quote",
  "term": "Break-even quote",
  "meaning": "The price at which an average trade earns nothing, once you have counted what the trade itself tells you.",
  "lesson": "21.7"
 },
 {
  "id": "effective-challenge",
  "term": "Effective challenge",
  "meaning": "Critical questions about a model from people who know the subject, are independent, and have enough weight to change something.",
  "lesson": "21.8"
 },
 {
  "id": "model-validation",
  "term": "Model validation",
  "meaning": "Checking whether a model does what it is used for: its ideas, its results against what happened, and its behaviour over time.",
  "lesson": "21.8"
 },
 {
  "id": "outcomes-analysis",
  "term": "Outcomes analysis",
  "meaning": "Comparing what a model said with what happened afterwards. A backtest is one example.",
  "lesson": "21.8"
 },
 {
  "id": "price-index",
  "term": "Price index",
  "meaning": "The cost of a fixed basket of goods, compared with its cost on a starting day. Its growth is inflation.",
  "lesson": "22.1"
 },
 {
  "id": "nominal-rate",
  "term": "Nominal rate",
  "meaning": "The growth of money in money.",
  "lesson": "22.1"
 },
 {
  "id": "real-rate",
  "term": "Real rate",
  "meaning": "The growth of money measured in what it can buy: the nominal rate less inflation, if both are continuous.",
  "lesson": "22.1"
 },
 {
  "id": "linked-bond",
  "term": "Index-linked bond",
  "meaning": "A bond whose payments are multiplied by the growth of a price index since the bond was issued.",
  "lesson": "22.1"
 },
 {
  "id": "breakeven",
  "term": "Breakeven inflation",
  "meaning": "The inflation at which an ordinary bond and an index-linked bond of the same length end with the same money.",
  "lesson": "22.1"
 },
 {
  "id": "inflation-swap",
  "term": "Zero-coupon inflation swap",
  "meaning": "A contract with one exchange at the end: the growth of a price index against a growth fixed today.",
  "lesson": "22.1"
 },
 {
  "id": "seasonality",
  "term": "Seasonality",
  "meaning": "A pattern in a series that comes back at the same time every year.",
  "lesson": "22.1"
 },
 {
  "id": "contango",
  "term": "Contango",
  "meaning": "A curve of futures prices that rises with the time to delivery.",
  "lesson": "22.2"
 },
 {
  "id": "backwardation",
  "term": "Backwardation",
  "meaning": "A curve of futures prices that falls with the time to delivery.",
  "lesson": "22.2"
 },
 {
  "id": "convenience-yield",
  "term": "Convenience yield",
  "meaning": "What it is worth per year to have the goods at hand now, and not only a promise of them.",
  "lesson": "22.2"
 },
 {
  "id": "samuelson-effect",
  "term": "Samuelson effect",
  "meaning": "The price of a future moves more, the closer its delivery comes.",
  "lesson": "22.2"
 },
 {
  "id": "price-spike",
  "term": "Price spike",
  "meaning": "A jump of a price far above its usual level that is gone after hours or days.",
  "lesson": "22.2"
 },
 {
  "id": "gas-storage",
  "term": "Storage contract",
  "meaning": "The right to put goods into a store and to take them out later, within limits on speed and size.",
  "lesson": "22.2"
 },
 {
  "id": "forward-delta",
  "term": "Forward delta",
  "meaning": "How many forwards move like the option. For a call it is N(d₁), for a put N(d₁) − 1.",
  "lesson": "22.3"
 },
 {
  "id": "delta-quote",
  "term": "Quote in delta",
  "meaning": "An option named by its delta and not by its strike: a 25-delta call is the call whose delta is 0.25.",
  "lesson": "22.3"
 },
 {
  "id": "delta-neutral-straddle",
  "term": "Delta-neutral straddle",
  "meaning": "A call and a put with one strike whose deltas cancel. Its volatility is the middle quote of a currency pair.",
  "lesson": "22.3"
 },
 {
  "id": "butterfly-quote",
  "term": "Butterfly quote",
  "meaning": "The average volatility of the 25-delta call and put, less the middle one. A way to quote the bend of a smile.",
  "lesson": "22.3"
 },
 {
  "id": "vanna-volga",
  "term": "Vanna-volga method",
  "meaning": "Pricing an option as its price at one volatility, plus the cost of three quoted options that match its vega, vanna and volga.",
  "lesson": "22.3"
 },
 {
  "id": "premium-adjusted-delta",
  "term": "Premium-adjusted delta",
  "meaning": "The delta after the premium is counted, for options whose premium is paid in the currency that is bought or sold.",
  "lesson": "22.3"
 },
 {
  "id": "mortgage",
  "term": "Mortgage",
  "meaning": "A loan for a house, with the house as security. It is usually paid back in equal monthly payments.",
  "lesson": "22.4"
 },
 {
  "id": "prepayment",
  "term": "Prepayment",
  "meaning": "Money that a borrower pays back before it is due, often the whole loan.",
  "lesson": "22.4"
 },
 {
  "id": "mortgage-pool",
  "term": "Mortgage pool",
  "meaning": "Many similar mortgages put together. Investors own shares and receive what the borrowers pay, less a fee.",
  "lesson": "22.4"
 },
 {
  "id": "prepayment-speed",
  "term": "Prepayment speed",
  "meaning": "The share of the borrowers still in the pool that leave early, per month or per year.",
  "lesson": "22.4"
 },
 {
  "id": "negative-convexity",
  "term": "Negative convexity",
  "meaning": "A price that rises less when rates fall than it falls when they rise by the same amount.",
  "lesson": "22.4"
 },
 {
  "id": "burnout",
  "term": "Burnout",
  "meaning": "A pool that has seen low rates before reacts less to them, because the quick borrowers have left.",
  "lesson": "22.4"
 },
 {
  "id": "interest-only-strip",
  "term": "Interest-only strip",
  "meaning": "The right to all interest payments of a pool, without the money that is paid back.",
  "lesson": "22.4"
 },
 {
  "id": "option-adjusted-spread",
  "term": "Option-adjusted spread",
  "meaning": "The extra rate, added to the discount rate in every future, at which the model price meets the market price.",
  "lesson": "22.4"
 },
 {
  "id": "convertible-bond",
  "term": "Convertible bond",
  "meaning": "A bond that the holder may exchange for a fixed number of the firm's shares.",
  "lesson": "22.5"
 },
 {
  "id": "conversion-ratio",
  "term": "Conversion ratio",
  "meaning": "How many shares the holder gets for one bond.",
  "lesson": "22.5"
 },
 {
  "id": "conversion-value",
  "term": "Conversion value",
  "meaning": "What the bond would bring if it were exchanged for shares now.",
  "lesson": "22.5"
 },
 {
  "id": "bond-floor",
  "term": "Bond floor",
  "meaning": "The value of a convertible without the right to exchange. It moves with interest rates and with the health of the firm.",
  "lesson": "22.5"
 },
 {
  "id": "issuer-call",
  "term": "Issuer's call",
  "meaning": "The right of the firm to pay a bond back early at a fixed price.",
  "lesson": "22.5"
 },
 {
  "id": "convertible-arbitrage",
  "term": "Convertible arbitrage",
  "meaning": "To hold a convertible and sell shares against it, so that the direction of the share does not matter. In spite of its name it has risks.",
  "lesson": "22.5"
 },
 {
  "id": "perpetual-future",
  "term": "Perpetual future",
  "meaning": "A future without an end date. Regular payments between the two sides keep its price near the price of the asset.",
  "lesson": "22.6"
 },
 {
  "id": "funding-payment",
  "term": "Funding payment",
  "meaning": "What the long side of a perpetual future pays to the short side when the future is dearer than the asset. When it is cheaper, the short side pays.",
  "lesson": "22.6"
 },
 {
  "id": "forced-liquidation",
  "term": "Forced liquidation",
  "meaning": "The exchange closes your position because your losses have nearly used up the money you put in.",
  "lesson": "22.6"
 },
 {
  "id": "automated-market-maker",
  "term": "Automated market maker",
  "meaning": "A program that holds two assets and trades with everybody at prices that follow from a fixed formula.",
  "lesson": "22.6"
 },
 {
  "id": "liquidity-provider",
  "term": "Liquidity provider",
  "meaning": "Somebody who lends both assets to an automated market maker and receives the fees.",
  "lesson": "22.6"
 },
 {
  "id": "impermanent-loss",
  "term": "Impermanent loss",
  "meaning": "How much less a share in a pool is worth than the same coins and money left alone. It is zero when the price is back where it began.",
  "lesson": "22.6"
 },
 {
  "id": "loss-against-rebalancing",
  "term": "Loss against rebalancing",
  "meaning": "How much a pool loses to traders who know the better price. It grows with every move and never comes back.",
  "lesson": "22.6"
 },
 {
  "id": "concentrated-liquidity",
  "term": "Concentrated liquidity",
  "meaning": "Money that a pool uses only while the price is inside a chosen range. It earns more fees per unit, and loses more.",
  "lesson": "22.6"
 },
 {
  "id": "mcmc",
  "term": "Markov chain Monte Carlo",
  "meaning": "Drawing from a distribution by a random walk that has this distribution as its stationary one.",
  "lesson": "23.1"
 },
 {
  "id": "metropolis-rule",
  "term": "Metropolis rule",
  "meaning": "Propose a move at random. Accept it with a chance equal to the ratio of the new height to the old one, and always if the new place is higher.",
  "lesson": "23.1"
 },
 {
  "id": "acceptance-rate",
  "term": "Acceptance rate",
  "meaning": "The share of proposed moves that the walk takes.",
  "lesson": "23.1"
 },
 {
  "id": "warm-up",
  "term": "Warm-up",
  "meaning": "The first part of a random walk, which still remembers where it started. It is thrown away.",
  "lesson": "23.1"
 },
 {
  "id": "effective-sample-size",
  "term": "Effective sample size",
  "meaning": "How many independent draws would give the same error as the walk.",
  "lesson": "23.1"
 },
 {
  "id": "gibbs-sampling",
  "term": "Gibbs sampling",
  "meaning": "A walk that draws one parameter at a time from its distribution given all the others. No move is refused.",
  "lesson": "23.1"
 },
 {
  "id": "random-matrix",
  "term": "Random matrix",
  "meaning": "A table whose entries are random numbers. When it is large, its eigenvalues follow fixed patterns.",
  "lesson": "23.2"
 },
 {
  "id": "noise-band",
  "term": "Noise band",
  "meaning": "The range in which the eigenvalues of a measured correlation matrix fall when the assets have no relation at all.",
  "lesson": "23.2"
 },
 {
  "id": "marchenko-pastur",
  "term": "Marchenko-Pastur law",
  "meaning": "The curve that the eigenvalues of pure noise follow. It depends only on the number of assets divided by the number of days.",
  "lesson": "23.2"
 },
 {
  "id": "spike",
  "term": "Spike",
  "meaning": "A single eigenvalue outside the noise band, which points to a real common movement.",
  "lesson": "23.2"
 },
 {
  "id": "eigenvalue-cleaning",
  "term": "Eigenvalue cleaning",
  "meaning": "Replacing all eigenvalues inside the noise band by their average, and keeping the ones above it.",
  "lesson": "23.2"
 },
 {
  "id": "levy-process",
  "term": "Lévy process",
  "meaning": "A random path whose moves over separate periods are independent, and whose moves over equally long periods follow the same law. Brownian motion and the Poisson process are both of this kind.",
  "lesson": "23.3"
 },
 {
  "id": "levy-density",
  "term": "Lévy density",
  "meaning": "For each size of jump, how many such jumps are expected per unit of time. It may add up to infinity for very small jumps.",
  "lesson": "23.3"
 },
 {
  "id": "random-clock",
  "term": "Random clock",
  "meaning": "A time that runs forward by random amounts. A Brownian motion read on it has heavy tails, because some days are longer than others.",
  "lesson": "23.3"
 },
 {
  "id": "infinite-activity",
  "term": "Infinite activity",
  "meaning": "The property of a path that makes infinitely many jumps in any period, nearly all of them very small.",
  "lesson": "23.3"
 },
 {
  "id": "hawkes-process",
  "term": "Hawkes process",
  "meaning": "Events in time where each event makes further events more likely for a while.",
  "lesson": "23.4"
 },
 {
  "id": "intensity",
  "term": "Intensity",
  "meaning": "The rate at which events come right now, given everything that has happened so far.",
  "lesson": "23.4"
 },
 {
  "id": "branching-ratio",
  "term": "Branching ratio",
  "meaning": "How many further events one event causes directly, on average. Below 1 every chain of events dies out.",
  "lesson": "23.4"
 },
 {
  "id": "self-excitation",
  "term": "Self-excitation",
  "meaning": "The property that events raise the rate of further events of the same kind.",
  "lesson": "23.4"
 },
 {
  "id": "malliavin-derivative",
  "term": "Malliavin derivative",
  "meaning": "For each moment, how much a random quantity changes when the Brownian path gets a small extra push at that moment.",
  "lesson": "23.5"
 },
 {
  "id": "skorokhod-integral",
  "term": "Skorokhod integral",
  "meaning": "An extension of the Itô integral to positions that may look into the future. It is the partner of the Malliavin derivative.",
  "lesson": "23.5"
 },
 {
  "id": "malliavin-weight",
  "term": "Malliavin weight",
  "meaning": "A random number, computed from the whole path, that turns the average of a payoff into the average of its slope.",
  "lesson": "23.5"
 },
 {
  "id": "clark-ocone",
  "term": "Clark-Ocone formula",
  "meaning": "The rule that the hedge of a payoff is what you expect of its Malliavin derivative, given what is known now.",
  "lesson": "23.5"
 },
 {
  "id": "backward-sde",
  "term": "Backward stochastic differential equation",
  "meaning": "An equation for a random path whose value at the end is given. Its solution has two parts: the path, and how it reacts to the noise at each moment.",
  "lesson": "23.6"
 },
 {
  "id": "driver",
  "term": "Driver",
  "meaning": "The function that says how much a backward equation adds per unit of time, given the present value and its reaction to the noise.",
  "lesson": "23.6"
 },
 {
  "id": "comparison-theorem",
  "term": "Comparison theorem",
  "meaning": "A larger payment at the end, or a larger driver, gives a larger value at every earlier moment.",
  "lesson": "23.6"
 },
 {
  "id": "nonlinear-pricing",
  "term": "Nonlinear pricing",
  "meaning": "Pricing in which two contracts together do not cost the sum of the two prices, for example because borrowing costs more than lending earns.",
  "lesson": "23.6"
 },
 {
  "id": "viscosity-solution",
  "term": "Viscosity solution",
  "meaning": "A continuous function that solves an equation with derivatives although it may have kinks. Smooth curves that touch it from above and from below are tested in its place.",
  "lesson": "23.7"
 },
 {
  "id": "test-function",
  "term": "Test function",
  "meaning": "A smooth function that touches another one at a point and stays on one side of it. Its derivatives take the place of those that are missing.",
  "lesson": "23.7"
 },
 {
  "id": "monotone-scheme",
  "term": "Monotone scheme",
  "meaning": "A calculation on a grid in which a higher value at any point never lowers another value in the next step.",
  "lesson": "23.7"
 },
 {
  "id": "uncertain-volatility",
  "term": "Uncertain volatility",
  "meaning": "A model that knows only two limits for the volatility. The price is the smallest amount that is enough on every path between them.",
  "lesson": "23.7"
 },
 {
  "id": "mean-field-game",
  "term": "Mean field game",
  "meaning": "A game of very many small players. Each one reacts to the average of all and not to single opponents, and the average is made by their decisions.",
  "lesson": "23.8"
 },
 {
  "id": "equilibrium",
  "term": "Equilibrium",
  "meaning": "A set of plans, one for each player, in which nobody can gain by changing only the own plan.",
  "lesson": "23.8"
 },
 {
  "id": "best-response",
  "term": "Best response",
  "meaning": "The best plan of one player if the plans of all others are given.",
  "lesson": "23.8"
 },
 {
  "id": "price-of-anarchy",
  "term": "Price of anarchy",
  "meaning": "What all pay if each does the best for itself, divided by what all would pay under the best common plan.",
  "lesson": "23.8"
 },
 {
  "id": "optimal-transport",
  "term": "Optimal transport",
  "meaning": "Finding the cheapest way to carry one distribution to another, if each way from x to y has a given cost.",
  "lesson": "23.9"
 },
 {
  "id": "transport-distance",
  "term": "Transport distance",
  "meaning": "The average way that the parts of one distribution must go to become another one. Also called Wasserstein distance.",
  "lesson": "23.9"
 },
 {
  "id": "transport-plan",
  "term": "Transport plan",
  "meaning": "A joint distribution of start and goal. Its two sums are the two given distributions.",
  "lesson": "23.9"
 },
 {
  "id": "model-free-bounds",
  "term": "Model-free bounds",
  "meaning": "The lowest and the highest price of a contract over all worlds that agree with the quoted options and offer no free money.",
  "lesson": "23.9"
 },
 {
  "id": "path-signature",
  "term": "Signature of a path",
  "meaning": "The list of all repeated integrals of a path. Level 1 holds the total moves, level 2 the areas, and so on. Together they fix the path.",
  "lesson": "23.10"
 },
 {
  "id": "iterated-integral",
  "term": "Iterated integral",
  "meaning": "An integral of an integral: moves of one coordinate, each weighted by what another one has done before.",
  "lesson": "23.10"
 },
 {
  "id": "signed-area",
  "term": "Signed area",
  "meaning": "The area between a path in the plane and the straight line to its end. Its sign says which coordinate moved first.",
  "lesson": "23.10"
 },
 {
  "id": "shuffle-product",
  "term": "Shuffle product",
  "meaning": "The rule that the product of two numbers of the signature is a sum of numbers from higher levels, over all orders that keep each of the two in its own order.",
  "lesson": "23.10"
 }
];
export const NEW_FORMULAS: Formula[] = [
 {
  "name": "Simple and log return",
  "tex": "R_t = \\frac{P_t}{P_{t-1}} - 1, \\qquad r_t = \\log\\frac{P_t}{P_{t-1}} = \\log(1+R_t)",
  "says": "Two ways to count the same move. They agree for small moves.",
  "lesson": "0.1"
 },
 {
  "name": "Log returns add up over time",
  "tex": "\\log\\frac{P_T}{P_0} = r_1 + r_2 + \\cdots + r_T",
  "says": "Everything between the first and the last price cancels.",
  "lesson": "0.1"
 },
 {
  "name": "Simple returns add up across holdings",
  "tex": "R_{\\text{portfolio}} = \\sum_i w_i R_i",
  "says": "The weights are shares of the money at the start of the period.",
  "lesson": "0.1"
 },
 {
  "name": "Continuous compounding",
  "tex": "\\lim_{n\\to\\infty}\\left(1+\\frac rn\\right)^{n} = e^{r}",
  "says": "Interest paid at every instant. True for every rate r.",
  "lesson": "0.1"
 },
 {
  "name": "Derivative",
  "tex": "f'(x) = \\lim_{h\\to0}\\frac{f(x+h)-f(x)}{h}",
  "says": "Rise over run, for a run that shrinks to nothing. It exists only if both sides agree.",
  "lesson": "0.2"
 },
 {
  "name": "Small moves",
  "tex": "f(x+h) \\approx f(x) + f'(x)\\,h",
  "says": "Old value plus slope times move. Good for small h, and only where the derivative exists.",
  "lesson": "0.2"
 },
 {
  "name": "Chain rule",
  "tex": "\\frac{d}{dx} f(g(x)) = f'(g(x))\\,g'(x)",
  "says": "Sensitivities in a chain multiply.",
  "lesson": "0.2"
 },
 {
  "name": "Bond price sensitivity",
  "tex": "P = 100\\,e^{-yT} \\;\\Rightarrow\\; \\frac{dP}{dy} = -T\\,P",
  "says": "A zero-coupon bond loses its price times its maturity, per 1.00 of yield.",
  "lesson": "0.2"
 },
 {
  "name": "Taylor, second order",
  "tex": "f(x+h) \\approx f(x) + f'(x)\\,h + \\tfrac12 f''(x)\\,h^2",
  "says": "Value, slope and bend. The error shrinks with the third power of the move.",
  "lesson": "0.3"
 },
 {
  "name": "Taylor remainder",
  "tex": "|R_n| \\le \\frac{M\\,|h|^{n+1}}{(n+1)!}",
  "says": "A cap on the error after the term with the n-th derivative. M is the largest size of the next derivative on the way.",
  "lesson": "0.3"
 },
 {
  "name": "Exponential and logarithm as series",
  "tex": "e^x = 1 + x + \\frac{x^2}{2} + \\cdots, \\qquad \\log(1+x) = x - \\frac{x^2}{2} + \\frac{x^3}{3} - \\cdots",
  "says": "The first works for every x, the second only for −1 < x ≤ 1.",
  "lesson": "0.3"
 },
 {
  "name": "Delta-gamma estimate",
  "tex": "\\Delta V \\approx \\Delta\\,dS + \\tfrac12\\,\\Gamma\\,dS^2",
  "says": "What an option gains when the stock moves by dS. The second part never changes sign.",
  "lesson": "0.3"
 },
 {
  "name": "Area by slopes",
  "tex": "\\int_a^b f(x)\\,dx = F(b) - F(a) \\quad\\text{when } F' = f",
  "says": "The fundamental theorem of calculus. Find a function with the right slope, then subtract.",
  "lesson": "0.4"
 },
 {
  "name": "Logarithm as an area",
  "tex": "\\log(1+x) = \\int_1^{1+x}\\frac{1}{u}\\,du",
  "says": "The area under 1/u, starting from 1.",
  "lesson": "0.4"
 },
 {
  "name": "Expectation as an area",
  "tex": "\\mathbb E[g(X)] = \\int g(x)\\,p(x)\\,dx",
  "says": "What each outcome costs times how likely it is, added over all outcomes. p is the density.",
  "lesson": "0.4"
 },
 {
  "name": "Average excess over a level",
  "tex": "\\mathbb E[\\max(X-K,0)] = \\int_K^\\infty \\mathbb P(X>x)\\,dx",
  "says": "The area under the tail probabilities, from the level on. Needs a finite mean.",
  "lesson": "0.4"
 },
 {
  "name": "Change by slopes, two inputs",
  "tex": "f(x+a,\\,y+b) \\approx f(x,y) + f_x\\,a + f_y\\,b",
  "says": "Each input's move times its own slope, added. Good for small moves.",
  "lesson": "0.5"
 },
 {
  "name": "Steepest slope",
  "tex": "|\\nabla f| = \\sqrt{f_x^2 + f_y^2}",
  "says": "The length of the gradient. In a direction at angle θ from it the slope is |∇f| cos θ.",
  "lesson": "0.5"
 },
 {
  "name": "Total derivative",
  "tex": "\\frac{dV}{dS} = \\frac{\\partial V}{\\partial S} + \\frac{\\partial V}{\\partial\\sigma}\\,\\frac{d\\sigma}{dS}",
  "says": "The direct effect, plus the effect through the other input that moves along.",
  "lesson": "0.5"
 },
 {
  "name": "Lagrange condition",
  "tex": "\\nabla f = \\lambda\\,\\nabla g",
  "says": "At the best point on g = c, moving along the constraint no longer helps.",
  "lesson": "0.5"
 },
 {
  "name": "Lowest risk, independent investments",
  "tex": "w_i = \\frac{1/\\sigma_i^2}{\\sum_j 1/\\sigma_j^2}",
  "says": "The calmer an investment, the larger its share.",
  "lesson": "0.5"
 },
 {
  "name": "Dot product, two ways",
  "tex": "a\\cdot b = \\sum_i a_i b_i = |a|\\,|b|\\cos\\theta",
  "says": "Multiply entry by entry and add. Or: length times length times the cosine of the angle between them.",
  "lesson": "0.6"
 },
 {
  "name": "Portfolio return",
  "tex": "R_p = w\\cdot R = \\sum_i w_i R_i",
  "says": "Weights times simple returns, added. The weights are shares of today's value.",
  "lesson": "0.6"
 },
 {
  "name": "Portfolio variance",
  "tex": "\\sigma_p^2 = w^{\\top}\\Sigma\\,w = \\sum_i\\sum_j w_i w_j\\,\\sigma_i\\sigma_j\\rho_{ij}",
  "says": "Every investment meets every other one, and itself. Σ is the covariance matrix.",
  "lesson": "0.6"
 },
 {
  "name": "Two equations, two unknowns",
  "tex": "\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}^{-1} = \\frac{1}{ad-bc}\\begin{pmatrix}d&-b\\\\-c&a\\end{pmatrix}",
  "says": "Works only if ad − bc is not zero.",
  "lesson": "0.6"
 },
 {
  "name": "Eigenvector and eigenvalue",
  "tex": "A\\,v = \\lambda\\,v, \\qquad v \\ne 0",
  "says": "The matrix only stretches this direction, by the factor λ.",
  "lesson": "0.7"
 },
 {
  "name": "Eigenvalues of a symmetric 2 × 2 matrix",
  "tex": "\\lambda = \\frac{a+d}{2} \\pm \\sqrt{\\Bigl(\\frac{a-d}{2}\\Bigr)^2 + b^2}",
  "says": "For the matrix with a and d on the diagonal and b beside it. Always two real numbers.",
  "lesson": "0.7"
 },
 {
  "name": "Variance of a mix",
  "tex": "\\operatorname{Var}(w^\\top X) = w^\\top \\Sigma\\, w = \\sum_i \\lambda_i\\,(v_i^\\top w)^2",
  "says": "Each kept direction adds its own variance. No mix may come out below zero.",
  "lesson": "0.7"
 },
 {
  "name": "Correlated draws",
  "tex": "\\Sigma = L L^\\top, \\qquad X = L Z",
  "says": "Independent standard draws Z become draws with covariance matrix Σ.",
  "lesson": "0.7"
 },
 {
  "name": "Limits on a third correlation",
  "tex": "\\rho_{BC} \\ge \\rho_{AB}\\,\\rho_{AC} - \\sqrt{(1-\\rho_{AB}^2)(1-\\rho_{AC}^2)}",
  "says": "The upper limit is the same with a plus sign.",
  "lesson": "0.7"
 },
 {
  "name": "Pull towards a level",
  "tex": "\\frac{dT}{dt} = -k(T-R) \\;\\Rightarrow\\; T(t) = R + (T_0-R)\\,e^{-kt}",
  "says": "The gap to the level R shrinks by the same factor in every equal stretch of time.",
  "lesson": "0.8"
 },
 {
  "name": "Heat equation",
  "tex": "\\frac{\\partial u}{\\partial t} = D\\,\\frac{\\partial^2u}{\\partial x^2}",
  "says": "Bulges sink and hollows fill, at a speed proportional to the bend.",
  "lesson": "0.8"
 },
 {
  "name": "Its solution is an average",
  "tex": "u(x,t) = \\mathbb E\\bigl[u_0(x+\\sqrt{2Dt}\\,Z)\\bigr]",
  "says": "Average the starting values around x with a bell of width √(2Dt). For a continuous start that grows no faster than a straight line.",
  "lesson": "0.8"
 },
 {
  "name": "Largest safe step on a grid",
  "tex": "\\lambda = D\\,\\frac{\\Delta t}{\\Delta x^2} \\le \\frac12",
  "says": "For the explicit neighbour rule. Above one half, errors grow with every step.",
  "lesson": "0.8"
 },
 {
  "name": "Savings account, one month",
  "tex": "B_{k+1} = B_k\\,(1+i) + d",
  "says": "The balance earns interest at the monthly rate i, and then the deposit d arrives.",
  "lesson": "1.1"
 },
 {
  "name": "Balance after n deposits",
  "tex": "B_n = B_0\\,(1+i)^n + d\\;\\frac{(1+i)^n - 1}{i}",
  "says": "For equal deposits at the end of each period and a constant rate i that is not zero. If i = 0 the balance is B₀ + nd.",
  "lesson": "1.1"
 },
 {
  "name": "Share taken by a yearly fee",
  "tex": "1 - \\Bigl(\\frac{1+g-f}{1+g}\\Bigr)^{n}",
  "says": "A fund grows by g a year and takes a fee of f, so that you get g − f. This is the share of a single investment that is gone after n years.",
  "lesson": "1.1"
 },
 {
  "name": "Payment on a loan",
  "tex": "a = \\frac{L\\,i}{1-(1+i)^{-n}}",
  "says": "The equal payment that brings a loan L to zero in n periods at the rate i per period.",
  "lesson": "1.1"
 },
 {
  "name": "Linear P&L of a portfolio",
  "tex": "P_t = \\sum_j R_{t,j}\\,v_j, \\qquad P = R\\,v",
  "says": "Return times money, added up over the holdings, one row of R per day. Exact for shares with simple returns, a first-order approximation for options.",
  "lesson": "1.2"
 },
 {
  "name": "Risk from the covariance matrix",
  "tex": "\\operatorname{sd}(Rv) = \\sqrt{v^{\\top} C\\, v}",
  "says": "Exact for the sample covariance matrix C of the same rows, if the holdings v are the same every day.",
  "lesson": "1.2"
 },
 {
  "name": "Best size of a hedge",
  "tex": "h^* = \\frac{\\operatorname{Cov}(P_L, R_H)}{\\operatorname{Var}(R_H)}",
  "says": "The amount to sell short in H that leaves the smallest variance for a portfolio with profit P_L.",
  "lesson": "1.2"
 },
 {
  "name": "Slope from one neighbour",
  "tex": "f'(x) \\approx \\frac{f(x+h)-f(x)}{h}",
  "says": "The error is at most Mh/2 + 2η/h, where M bounds the second derivative and each value is off by at most η.",
  "lesson": "1.3"
 },
 {
  "name": "Slope from both neighbours",
  "tex": "f'(x) \\approx \\frac{f(x+h)-f(x-h)}{2h}",
  "says": "The error is at most Mh²/6 + η/h, where M bounds the third derivative.",
  "lesson": "1.3"
 },
 {
  "name": "Bend from both neighbours",
  "tex": "f''(x) \\approx \\frac{f(x+h)-2f(x)+f(x-h)}{h^2}",
  "says": "The error is at most Mh²/12 + 4η/h², where M bounds the fourth derivative.",
  "lesson": "1.3"
 },
 {
  "name": "Best step for each of them",
  "tex": "2\\sqrt{\\tfrac{\\eta}{M}}, \\qquad \\sqrt[3]{\\tfrac{3\\eta}{M}}, \\qquad \\sqrt[4]{\\tfrac{48\\,\\eta}{M}}",
  "says": "The step where the two errors are in balance. M is the bound that belongs to the rule.",
  "lesson": "1.3"
 },
 {
  "name": "Log-return model for dated rows",
  "tex": "r_i = \\log\\frac{P_i}{P_{i-1}}, \\qquad \\frac{r_i}{\\sqrt{d_i}} \\text{ has the spread of one day}",
  "says": "d counts the trading days since the row above. For independent daily returns with the same variance.",
  "lesson": "1.4"
 },
 {
  "name": "What one wrong price does",
  "tex": "\\sum (r_i-\\bar r)^2 \\;\\text{ rises by }\\; 2\\delta^2 + 2\\delta\\,(r_s - r_{s+1})",
  "says": "The price in row s, not the first or last, is wrong by the factor e to the δ. The sum of the returns does not change.",
  "lesson": "1.4"
 },
 {
  "name": "Correlation of files out of step",
  "tex": "\\hat\\rho \\approx w\\,\\rho",
  "says": "w is the share of rows in which both files speak of the same day. For returns that are independent from day to day.",
  "lesson": "1.4"
 },
 {
  "name": "Height of a histogram bar",
  "tex": "\\text{height} = \\frac{\\text{count}}{n\\,h}",
  "says": "n values, bars of width h. Then the bars have a total area of 1 and can stand under a density.",
  "lesson": "1.5"
 },
 {
  "name": "Bar width for a bell curve (Scott)",
  "tex": "h = 3.49\\,\\sigma\\,n^{-1/3}",
  "says": "The width with the smallest average squared error for n independent values from a normal distribution.",
  "lesson": "1.5"
 },
 {
  "name": "The points of a QQ plot",
  "tex": "\\bigl(q(p_i),\\; x_{(i)}\\bigr), \\qquad p_i = \\frac{i-\\tfrac12}{n}",
  "says": "The i-th smallest value against the value with the same share below it in the model.",
  "lesson": "1.5"
 },
 {
  "name": "Straight line in a QQ plot",
  "tex": "X = a + bZ,\\; b>0 \\;\\Rightarrow\\; q_X(p) = a + b\\,q_Z(p)",
  "says": "The height of the line is the shift a and its slope is the scale b. Apart from luck, only a wrong shape bends it.",
  "lesson": "1.5"
 },
 {
  "name": "Average and middle of a repeated bet",
  "tex": "\\text{average} = W_0\\Bigl(\\frac{a+c}{2}\\Bigr)^{n}, \\qquad \\text{middle} = W_0\\,(a\\,c)^{n/2}",
  "says": "Money multiplied by a or c with chance one half each, in n independent rounds. The middle holds for even n.",
  "lesson": "1.6"
 },
 {
  "name": "Runs a simulation needs",
  "tex": "N = \\Bigl(\\frac{1.96\\,s}{h}\\Bigr)^{2}",
  "says": "Independent runs whose results have the finite standard deviation s, for a 95% range of plus or minus h. N must come out large.",
  "lesson": "1.6"
 },
 {
  "name": "Least squares line",
  "tex": "\\hat b = \\frac{\\sum (x_i-\\bar x)(y_i-\\bar y)}{\\sum (x_i-\\bar x)^2}, \\qquad \\hat a = \\bar y - \\hat b\\,\\bar x",
  "says": "The one line with the smallest sum of squared misses, if the x are not all equal.",
  "lesson": "1.7"
 },
 {
  "name": "Log-likelihood for normal misses",
  "tex": "\\ell = -n\\log\\bigl(s\\sqrt{2\\pi}\\bigr) - \\frac{1}{2s^2}\\sum (y_i-a-bx_i)^2",
  "says": "Independent misses with mean 0 and the same spread s. For every s the best line is the least squares line.",
  "lesson": "1.7"
 },
 {
  "name": "Best spread",
  "tex": "\\hat s^2 = \\frac1n \\sum (y_i-\\hat a-\\hat b x_i)^2",
  "says": "The most likely spread. It is a little too small on average, because the line was fitted to the same points. Dividing by n − 2 corrects the variance.",
  "lesson": "1.7"
 },
 {
  "name": "Error of the slope",
  "tex": "\\operatorname{SE}(\\hat b) = \\frac{s}{\\sqrt{\\sum (x_i-\\bar x)^2}}",
  "says": "Independent misses with spread s. A wide range of x makes the slope precise.",
  "lesson": "1.7"
 },
 {
  "name": "Points with different spreads",
  "tex": "w_i = \\frac{1}{s_i^2}",
  "says": "The most likely line for normal misses weighs each square with one over its variance.",
  "lesson": "1.7"
 },
 {
  "name": "Price of a bond at the yield y",
  "tex": "P(y) = \\sum_{t=1}^{T} C e^{-yt} + 100\\,e^{-yT}",
  "says": "Coupon C once a year for T years, continuously compounded. If all payments are positive, P falls as y rises, so each positive price has exactly one yield.",
  "lesson": "1.8"
 },
 {
  "name": "Halving",
  "tex": "\\text{error} \\le \\frac{b-a}{2^{\\,n+1}}",
  "says": "After n rounds, for the middle of the range. The function must be continuous and have different signs at a and b.",
  "lesson": "1.8"
 },
 {
  "name": "Newton's method",
  "tex": "y_{n+1} = y_n - \\frac{f(y_n)}{f'(y_n)}",
  "says": "Close to a root where the slope is not zero, the number of correct digits roughly doubles in each step. Far away there is no guarantee.",
  "lesson": "1.8"
 },
 {
  "name": "From a miss in price to an error in yield",
  "tex": "\\Delta y \\approx \\frac{\\Delta P}{\\lvert P'(y)\\rvert}",
  "says": "A flat curve turns a tiny miss in the price into a large error in the answer.",
  "lesson": "1.8"
 },
 {
  "name": "Drift measured from a history",
  "tex": "\\hat m = \\frac{\\log S_T - \\log S_0}{T}, \\quad \\operatorname{SE} = \\frac{\\sigma}{\\sqrt T}",
  "says": "Independent returns with constant drift and volatility. Only the first and last price enter, and only the years T count.",
  "lesson": "1.9"
 },
 {
  "name": "Forecast with a measured drift",
  "tex": "\\text{variance} = \\sigma^2\\Bigl(H + \\frac{H^2}{T}\\Bigr)",
  "says": "Of the log price H years ahead, with T years of history. The first part is luck, the second the error of the drift. The volatility is taken as known.",
  "lesson": "1.9"
 },
 {
  "name": "Equally likely outcomes",
  "tex": "\\mathbb P(A) = \\frac{|A|}{|\\Omega|}",
  "says": "Count what you want, divide by all there is. Only when every outcome has the same probability.",
  "lesson": "2.1"
 },
 {
  "name": "The opposite event",
  "tex": "\\mathbb P(\\text{at least one}) = 1 - \\mathbb P(\\text{none})",
  "says": "One product instead of a long sum.",
  "lesson": "2.1"
 },
 {
  "name": "One event or the other",
  "tex": "\\mathbb P(A\\cup B) = \\mathbb P(A) + \\mathbb P(B) - \\mathbb P(A\\cap B)",
  "says": "What lies in both was counted twice, so take it away once.",
  "lesson": "2.1"
 },
 {
  "name": "Choosing k from n",
  "tex": "\\binom nk = \\frac{n!}{k!\\,(n-k)!}",
  "says": "The number of ways when order does not count.",
  "lesson": "2.1"
 },
 {
  "name": "Shared birthdays",
  "tex": "1 - \\frac{365\\cdot 364\\cdots(365-n+1)}{365^n} \\ge 1 - e^{-n(n-1)/730}",
  "says": "Matches grow with the number of pairs, not the number of people.",
  "lesson": "2.1"
 },
 {
  "name": "Conditional probability",
  "tex": "\\mathbb P(A\\mid B) = \\frac{\\mathbb P(A\\cap B)}{\\mathbb P(B)}, \\qquad \\mathbb P(B) > 0",
  "says": "Of all the cases where B holds, the share where A holds too.",
  "lesson": "2.2"
 },
 {
  "name": "Bayes' rule",
  "tex": "\\mathbb P(H\\mid E) = \\frac{\\mathbb P(E\\mid H)\\,\\mathbb P(H)}{\\mathbb P(E\\mid H)\\,\\mathbb P(H) + \\mathbb P(E\\mid H^c)\\,\\mathbb P(H^c)}",
  "says": "True positives over all positives.",
  "lesson": "2.2"
 },
 {
  "name": "Bayes with odds",
  "tex": "\\frac{\\mathbb P(H\\mid E)}{\\mathbb P(H^c\\mid E)} = \\frac{\\mathbb P(H)}{\\mathbb P(H^c)} \\times \\frac{\\mathbb P(E\\mid H)}{\\mathbb P(E\\mid H^c)}",
  "says": "Odds before, times how much better the claim explains the evidence.",
  "lesson": "2.2"
 },
 {
  "name": "Independence",
  "tex": "\\mathbb P(A\\cap B) = \\mathbb P(A)\\,\\mathbb P(B)",
  "says": "Multiply only when one event says nothing about the other.",
  "lesson": "2.2"
 },
 {
  "name": "Distribution function",
  "tex": "F(x) = \\mathbb P(X \\le x), \\qquad \\mathbb P(a < X \\le b) = F(b) - F(a)",
  "says": "The one description that every random variable has.",
  "lesson": "2.3"
 },
 {
  "name": "Mass and density",
  "tex": "F(x) = \\sum_{k \\le x} p(k) \\qquad\\text{or}\\qquad F(x) = \\int_{-\\infty}^{x} f(u)\\,du",
  "says": "Add up points, or add up area.",
  "lesson": "2.3"
 },
 {
  "name": "A density near a point",
  "tex": "\\mathbb P(x < X \\le x + h) \\approx f(x)\\,h",
  "says": "Height times width, for a small width h. The height alone is not a probability.",
  "lesson": "2.3"
 },
 {
  "name": "Change of units",
  "tex": "Y = aX,\\ a > 0: \\qquad f_Y(y) = \\frac1a\\, f_X\\!\\Bigl(\\frac ya\\Bigr)",
  "says": "Stretch the axis, and the density gets lower by the same factor.",
  "lesson": "2.3"
 },
 {
  "name": "Inverse transform",
  "tex": "U \\sim \\text{uniform}(0,1) \\;\\Rightarrow\\; q(U) \\text{ has distribution function } F",
  "says": "Here q is the quantile function of F. It turns evenly spread random numbers into draws from F.",
  "lesson": "2.3"
 },
 {
  "name": "Expected value",
  "tex": "\\mathbb E[X] = \\sum_x x\\,p(x) \\qquad\\text{or}\\qquad \\int x f(x)\\,dx",
  "says": "Every value, weighted with its probability.",
  "lesson": "2.4"
 },
 {
  "name": "Expected value of a function",
  "tex": "\\mathbb E[g(X)] = \\sum_x g(x)\\,p(x)",
  "says": "First apply g to each value, then average. In general it is not g of the average.",
  "lesson": "2.4"
 },
 {
  "name": "Linearity",
  "tex": "\\mathbb E[aX + bY] = a\\,\\mathbb E[X] + b\\,\\mathbb E[Y]",
  "says": "Always true when both averages exist. X and Y may depend on each other.",
  "lesson": "2.4"
 },
 {
  "name": "Indicator",
  "tex": "\\mathbb E[\\mathbf 1_A] = \\mathbb P(A), \\qquad \\operatorname{Var}(\\mathbf 1_A) = p(1-p)",
  "says": "A probability is the average of a yes or no question. Here p is the probability of A.",
  "lesson": "2.4"
 },
 {
  "name": "Variance",
  "tex": "\\operatorname{Var}(X) = \\mathbb E\\bigl[(X-\\mu)^2\\bigr] = \\mathbb E[X^2] - \\mu^2",
  "says": "The average squared distance from the average. Its square root is the standard deviation.",
  "lesson": "2.4"
 },
 {
  "name": "Scaling and shifting",
  "tex": "\\operatorname{Var}(aX + b) = a^2 \\operatorname{Var}(X)",
  "says": "A shift does nothing. Doubling a position doubles the standard deviation.",
  "lesson": "2.4"
 },
 {
  "name": "Sum of independent parts",
  "tex": "\\operatorname{Var}(X + Y) = \\operatorname{Var}(X) + \\operatorname{Var}(Y)",
  "says": "Needs independence, or at least no covariance (lesson 2.8). The average of a sum needs neither.",
  "lesson": "2.4"
 },
 {
  "name": "Binomial",
  "tex": "\\mathbb P(X = k) = \\binom nk p^k (1-p)^{n-k}, \\qquad \\mathbb E[X] = np, \\quad \\operatorname{Var}(X) = np(1-p)",
  "says": "Successes in n independent tries, each with chance p.",
  "lesson": "2.5"
 },
 {
  "name": "Geometric",
  "tex": "\\mathbb P(X = k) = (1-p)^{k-1}p, \\qquad \\mathbb E[X] = \\frac1p",
  "says": "Tries up to and including the first success.",
  "lesson": "2.5"
 },
 {
  "name": "No memory",
  "tex": "\\mathbb P(X > m + k \\mid X > m) = \\mathbb P(X > k)",
  "says": "After m failures, the wait starts anew.",
  "lesson": "2.5"
 },
 {
  "name": "Poisson",
  "tex": "\\mathbb P(N = k) = e^{-\\lambda}\\frac{\\lambda^k}{k!}, \\qquad \\mathbb E[N] = \\operatorname{Var}(N) = \\lambda",
  "says": "Events at a steady rate, with λ (lambda) expected in the stretch you look at.",
  "lesson": "2.5"
 },
 {
  "name": "Many tries, small chance",
  "tex": "\\text{binomial}(n, \\lambda/n) \\;\\longrightarrow\\; \\text{Poisson}(\\lambda) \\quad (n \\to \\infty)",
  "says": "Why rare events with many chances to happen are counted by a Poisson distribution.",
  "lesson": "2.5"
 },
 {
  "name": "Exponential waiting time",
  "tex": "\\mathbb P(T > t) = e^{-\\lambda t}, \\qquad \\mathbb E[T] = \\operatorname{sd}(T) = \\frac1\\lambda",
  "says": "The wait for something that happens at a constant rate λ. It has no memory.",
  "lesson": "2.6"
 },
 {
  "name": "Any normal from the standard one",
  "tex": "X = \\mu + \\sigma Z, \\qquad \\mathbb P(X \\le x) = \\Phi\\left(\\frac{x-\\mu}{\\sigma}\\right)",
  "says": "Count the distance from the mean in standard deviations, then use one table.",
  "lesson": "2.6"
 },
 {
  "name": "Lognormal: middle and average",
  "tex": "X = e^{m + sZ}: \\qquad \\text{median } e^{m}, \\qquad \\mathbb E[X] = e^{m + s^2/2}",
  "says": "The average is above the middle outcome, and the gap grows with the spread.",
  "lesson": "2.6"
 },
 {
  "name": "Inverse transform",
  "tex": "U \\text{ uniform on } (0,1) \\;\\Rightarrow\\; F^{-1}(U) \\text{ has distribution function } F",
  "says": "How a computer makes draws from any distribution.",
  "lesson": "2.6"
 },
 {
  "name": "Pareto tail",
  "tex": "\\mathbb P(X > x) = \\left(\\frac{x_m}{x}\\right)^{\\alpha}, \\qquad x \\ge x_m",
  "says": "Ten times larger is always 10^α times rarer.",
  "lesson": "2.7"
 },
 {
  "name": "Which moments exist",
  "tex": "\\mathbb E[X^k] = \\frac{\\alpha\\, x_m^k}{\\alpha - k} \\quad\\text{if } k < \\alpha, \\qquad \\infty \\text{ otherwise}",
  "says": "For the Pareto. A Student t follows the same rule with ν in place of α.",
  "lesson": "2.7"
 },
 {
  "name": "Average beyond a limit, Pareto",
  "tex": "\\mathbb E[X \\mid X > u] = \\frac{\\alpha}{\\alpha - 1}\\,u, \\qquad \\alpha > 1",
  "says": "However high the limit, a value beyond it is on average the same multiple of it.",
  "lesson": "2.7"
 },
 {
  "name": "Student t",
  "tex": "T = \\frac{Z}{\\sqrt{V/\\nu}}, \\qquad \\operatorname{Var}(T) = \\frac{\\nu}{\\nu-2} \\quad (\\nu > 2)",
  "says": "A normal divided by its own random spread. V is a sum of ν squared normals.",
  "lesson": "2.7"
 },
 {
  "name": "Covariance",
  "tex": "\\operatorname{Cov}(X,Y) = \\mathbb E\\bigl[(X-\\mu_X)(Y-\\mu_Y)\\bigr] = \\mathbb E[XY] - \\mu_X\\mu_Y",
  "says": "The average product of the two distances from the mean.",
  "lesson": "2.8"
 },
 {
  "name": "Correlation",
  "tex": "\\rho = \\frac{\\operatorname{Cov}(X,Y)}{\\sigma_X\\,\\sigma_Y}, \\qquad -1 \\le \\rho \\le 1",
  "says": "Covariance without units.",
  "lesson": "2.8"
 },
 {
  "name": "Variance of a weighted sum",
  "tex": "\\operatorname{Var}(aX+bY) = a^2\\sigma_X^2 + b^2\\sigma_Y^2 + 2ab\\,\\rho\\,\\sigma_X\\sigma_Y",
  "says": "Risks add up only when ρ = 1.",
  "lesson": "2.8"
 },
 {
  "name": "Many equal assets",
  "tex": "\\operatorname{Var}(\\text{average of } n) = \\sigma^2\\Bigl(\\rho + \\frac{1-\\rho}{n}\\Bigr)",
  "says": "More assets remove only the part of the risk they do not share.",
  "lesson": "2.8"
 },
 {
  "name": "Building a multivariate normal",
  "tex": "X = \\mu + L Z, \\qquad \\Sigma = L L^\\top",
  "says": "Z holds independent standard normals. Every multivariate normal can be made this way.",
  "lesson": "2.9"
 },
 {
  "name": "Distance of a pair",
  "tex": "r^2 = \\frac{z_1^2 - 2\\rho\\,z_1 z_2 + z_2^2}{1-\\rho^2}, \\qquad \\mathbb P(\\text{further out}) = e^{-r^2/2}",
  "says": "z₁ and z₂ are counted in standard deviations. The chance formula is for two quantities.",
  "lesson": "2.9"
 },
 {
  "name": "Best guess given the other",
  "tex": "\\mathbb E[Y \\mid X = x] = \\mu_Y + \\rho\\,\\frac{\\sigma_Y}{\\sigma_X}\\,(x - \\mu_X)",
  "says": "For a joint normal. ρ standard deviations for every one that X is away from its mean.",
  "lesson": "2.9"
 },
 {
  "name": "Spread that is left",
  "tex": "\\operatorname{sd}(Y \\mid X = x) = \\sigma_Y\\sqrt{1-\\rho^2}",
  "says": "The same for every x.",
  "lesson": "2.9"
 },
 {
  "name": "Conditional expectation",
  "tex": "\\mathbb E[X \\mid Y = y] = \\sum_x x\\;\\mathbb P(X = x \\mid Y = y)",
  "says": "Average over the outcomes that fit what you know.",
  "lesson": "2.10"
 },
 {
  "name": "Tower property",
  "tex": "\\mathbb E\\bigl[\\,\\mathbb E[X \\mid Y]\\,\\bigr] = \\mathbb E[X]",
  "says": "The average of the updated guesses is the first guess.",
  "lesson": "2.10"
 },
 {
  "name": "Known things come out",
  "tex": "\\mathbb E[\\,h(Y)\\,X \\mid Y\\,] = h(Y)\\;\\mathbb E[X \\mid Y]",
  "says": "Once Y is known, h(Y) is a plain number.",
  "lesson": "2.10"
 },
 {
  "name": "Total variance",
  "tex": "\\operatorname{Var}(X) = \\mathbb E[\\operatorname{Var}(X \\mid Y)] + \\operatorname{Var}(\\mathbb E[X \\mid Y])",
  "says": "Still open, plus already known.",
  "lesson": "2.10"
 },
 {
  "name": "Moment generating function",
  "tex": "M_X(s) = \\mathbb E\\bigl[e^{sX}\\bigr], \\qquad \\mathbb E[X^k] = M_X^{(k)}(0)",
  "says": "The slopes at zero give the moments. Needs M to be finite around zero.",
  "lesson": "2.11"
 },
 {
  "name": "Characteristic function",
  "tex": "\\varphi_X(u) = \\mathbb E\\bigl[e^{iuX}\\bigr] = \\mathbb E[\\cos uX] + i\\,\\mathbb E[\\sin uX]",
  "says": "Always exists, never longer than 1, and fixes the distribution.",
  "lesson": "2.11"
 },
 {
  "name": "Sums become products",
  "tex": "\\varphi_{X+Y}(u) = \\varphi_X(u)\\,\\varphi_Y(u)",
  "says": "For independent X and Y. The same holds for M.",
  "lesson": "2.11"
 },
 {
  "name": "The normal distribution",
  "tex": "M(s) = e^{\\mu s + \\sigma^2 s^2/2}, \\qquad \\varphi(u) = e^{i\\mu u - \\sigma^2u^2/2}",
  "says": "With μ = 0 and s = 1 it says that the average of e to a normal is e to half its variance.",
  "lesson": "2.11"
 },
 {
  "name": "A probability from a characteristic function",
  "tex": "\\mathbb P(X > x) = \\frac12 + \\frac1\\pi\\int_0^\\infty \\operatorname{Im}\\bigl[e^{-iux}\\varphi_X(u)\\bigr]\\frac{du}{u}",
  "says": "Where P(X = x) = 0. The step from a known φ to a tail probability or a digital option.",
  "lesson": "2.11"
 },
 {
  "name": "Markov's inequality",
  "tex": "\\mathbb P(X \\ge a) \\le \\frac{\\mathbb E[X]}{a}",
  "says": "Needs X never negative and a above zero. Nothing else.",
  "lesson": "2.12"
 },
 {
  "name": "Cantelli's inequality",
  "tex": "\\mathbb P(X \\ge \\mu + k\\sigma) \\le \\frac{1}{1+k^2}",
  "says": "The one-sided cap, for k above zero and any shape with that mean and spread. Used for a loss limit without a model.",
  "lesson": "2.12"
 },
 {
  "name": "Jensen's inequality",
  "tex": "f\\bigl(\\mathbb E[X]\\bigr) \\le \\mathbb E\\bigl[f(X)\\bigr] \\quad\\text{for convex } f",
  "says": "Turn the sign round for a concave function. Equal only if f is a straight line over the whole range of X.",
  "lesson": "2.12"
 },
 {
  "name": "Size of the Jensen gap",
  "tex": "\\mathbb E[f(X)] - f(\\mu) \\approx \\tfrac12 f''(\\mu)\\,\\sigma^2",
  "says": "Half the curvature times the variance. Good for small spreads and smooth f.",
  "lesson": "2.12"
 },
 {
  "name": "The central limit theorem",
  "tex": "\\frac{\\bar X_n - \\mu}{\\sigma/\\sqrt n} \\;\\xrightarrow{\\ d\\ }\\; N(0,1)",
  "says": "For independent draws from one distribution with a finite variance. The shape of the draws does not matter.",
  "lesson": "2.14"
 },
 {
  "name": "The normal size of a sum",
  "tex": "X_1 + \\cdots + X_n \\approx N\\bigl(n\\mu,\\; n\\sigma^2\\bigr)",
  "says": "The average part grows with n, the random part with the square root of n.",
  "lesson": "2.14"
 },
 {
  "name": "How far off the normal can be (Berry-Esseen)",
  "tex": "\\bigl|\\mathbb P(Z_n \\le z) - \\Phi(z)\\bigr| \\le \\frac{C}{\\sqrt n}\\,\\frac{\\mathbb E|X-\\mu|^3}{\\sigma^3}, \\quad C < 0.5",
  "says": "Four times the draws halve the largest possible error. Tail chances can still be wrong by a large factor.",
  "lesson": "2.14"
 },
 {
  "name": "Density after a change of variable",
  "tex": "f_Y(y) = f_X(x)\\,\\Bigl|\\frac{dx}{dy}\\Bigr|, \\quad x = g^{-1}(y)",
  "says": "For Y = g(X) with g one-to-one and smooth. Where g is steep the draws are spread thin, where it is flat they pile up.",
  "lesson": "2.15"
 },
 {
  "name": "Inverse transform",
  "tex": "U \\sim \\text{uniform}(0,1) \\;\\Rightarrow\\; F^{-1}(U) \\sim F",
  "says": "Turns evenly spread random numbers into draws from any distribution whose quantile function you know.",
  "lesson": "2.15"
 },
 {
  "name": "Largest and smallest of n",
  "tex": "\\mathbb P(\\max \\le x) = F(x)^n, \\quad \\mathbb P(\\min > x) = \\bigl(1-F(x)\\bigr)^n",
  "says": "For independent draws from one distribution. All must be below, or all must be above.",
  "lesson": "2.15"
 },
 {
  "name": "Hurdle for the best of n",
  "tex": "z_n = \\Phi^{-1}\\bigl((1-\\alpha)^{1/n}\\bigr)",
  "says": "The best of n independent results without skill passes this with chance α only. For n = 200 and 5% it is 3.47, not 1.64.",
  "lesson": "2.15"
 },
 {
  "name": "Error of an estimator",
  "tex": "\\mathbb E\\bigl[(\\hat\\theta-\\theta)^2\\bigr] = \\operatorname{bias}(\\hat\\theta)^2 + \\operatorname{Var}(\\hat\\theta)",
  "says": "A rule can be bad by being off, or by being unsteady. Both count, in squares.",
  "lesson": "3.1"
 },
 {
  "name": "Variance from a sample",
  "tex": "s^2 = \\frac{1}{n-1}\\sum_{i=1}^n (X_i-\\bar X_n)^2",
  "says": "Right on average for independent draws of any shape with a finite variance. Dividing by n would be too small.",
  "lesson": "3.1"
 },
 {
  "name": "Standard error of a volatility",
  "tex": "\\operatorname{SE}(\\hat\\sigma) \\approx \\frac{\\sigma}{\\sqrt{2n}}",
  "says": "For n independent normal returns. Twenty days give 16% of the volatility. Fat tails make it larger.",
  "lesson": "3.1"
 },
 {
  "name": "Delta method",
  "tex": "\\operatorname{SE}\\bigl(g(\\hat\\theta)\\bigr) \\approx |g'(\\theta)|\\,\\operatorname{SE}(\\hat\\theta)",
  "says": "Slope times standard error. Needs a small error and a smooth function.",
  "lesson": "3.1"
 },
 {
  "name": "Maximum likelihood",
  "tex": "\\hat\\theta = \\arg\\max_\\theta \\sum_{i=1}^{n} \\log f(x_i;\\theta)",
  "says": "For independent observations with density f. The data are fixed, and the parameter moves.",
  "lesson": "3.2"
 },
 {
  "name": "Error of the estimate",
  "tex": "\\operatorname{SE}(\\hat\\theta) \\approx \\frac{1}{\\sqrt{-\\ell''(\\hat\\theta)}}",
  "says": "A sharp peak means a small error. Needs a large sample, a right model and a true value that is not at the edge.",
  "lesson": "3.2"
 },
 {
  "name": "Likelihood range",
  "tex": "\\ell(\\hat\\theta) - \\ell(\\theta) \\le 1.92",
  "says": "Holds the truth in about 95% of large samples, for one parameter, if the model is right and the truth is not at the edge. For several parameters, maximise over the others first.",
  "lesson": "3.2"
 },
 {
  "name": "Rate of arrivals",
  "tex": "\\hat\\lambda = \\frac{n}{T}, \\quad \\operatorname{SE} \\approx \\frac{\\hat\\lambda}{\\sqrt n}",
  "says": "n events in the time T, if they come independently at a constant rate. The error of the rate in percent depends on the number of events, not on the time.",
  "lesson": "3.2"
 },
 {
  "name": "Centre of a Student t",
  "tex": "\\operatorname{SE} \\approx \\frac{s}{\\sqrt n}\\sqrt{\\frac{\\nu+3}{\\nu+1}}",
  "says": "For the maximum likelihood estimate of the centre from n independent draws with scale s. The plain average has the larger error with ν/(ν−2) under the root, for ν above 2.",
  "lesson": "3.2"
 },
 {
  "name": "95% confidence interval",
  "tex": "\\hat\\theta \\pm 1.96\\,\\mathrm{SE}(\\hat\\theta)",
  "says": "For an estimate that is close to normal, with an honest standard error. The rule holds the truth in 95% of samples.",
  "lesson": "3.3"
 },
 {
  "name": "z and the two-sided p-value",
  "tex": "z = \\frac{\\hat\\theta - \\theta_0}{\\mathrm{SE}(\\hat\\theta)}, \\qquad p = 2\\,\\bigl(1 - \\Phi(|z|)\\bigr)",
  "says": "How many standard errors the estimate lies from the claim, and how often luck alone goes at least as far.",
  "lesson": "3.3"
 },
 {
  "name": "Power of a two-sided test at 5%",
  "tex": "\\Phi(\\delta - 1.96) + \\Phi(-\\delta - 1.96), \\qquad \\delta = \\frac{\\theta}{\\mathrm{SE}}",
  "says": "The chance of finding a real effect. It reaches 80% when the effect is 2.8 standard errors large.",
  "lesson": "3.3"
 },
 {
  "name": "Any false alarm in m independent tests",
  "tex": "1 - (1-\\alpha)^m \\;\\le\\; m\\,\\alpha",
  "says": "At 5% and 20 tests of nothing it is 64%. Testing each at α/m brings it back to at most α.",
  "lesson": "3.3"
 },
 {
  "name": "Bayes' rule for an unknown number",
  "tex": "\\pi(\\theta \\mid x) = \\frac{f(x \\mid \\theta)\\,\\pi(\\theta)}{\\int f(x \\mid t)\\,\\pi(t)\\,dt}",
  "says": "Belief after the data is proportional to likelihood times belief before.",
  "lesson": "3.4"
 },
 {
  "name": "Beta prior, k good out of n",
  "tex": "\\text{Beta}(a,\\,b) \\;\\longrightarrow\\; \\text{Beta}(a+k,\\; b+n-k)",
  "says": "Count the new successes and failures on top of the old ones. The tries are independent, given the share.",
  "lesson": "3.4"
 },
 {
  "name": "Normal prior, normal average",
  "tex": "w = \\frac{1/\\mathrm{SE}^2}{1/\\tau^2 + 1/\\mathrm{SE}^2}, \\qquad \\mathbb E[\\theta \\mid \\bar x] = w\\,\\bar x + (1-w)\\,m",
  "says": "The record is weighted by its precision. The precisions add up.",
  "lesson": "3.4"
 },
 {
  "name": "Size of real differences",
  "tex": "\\operatorname{Var}(\\bar X) = \\tau^2 + \\mathrm{SE}^2",
  "says": "Averages of many managers differ through skill and through luck. Subtract the luck to learn the prior.",
  "lesson": "3.4"
 },
 {
  "name": "Least-squares line",
  "tex": "\\hat b = \\frac{\\sum (x_i-\\bar x)(y_i-\\bar y)}{\\sum (x_i-\\bar x)^2}, \\qquad \\hat a = \\bar y - \\hat b\\,\\bar x",
  "says": "The line with the smallest total of squared vertical distances. It passes through the point of the averages.",
  "lesson": "3.5"
 },
 {
  "name": "Least squares with several columns",
  "tex": "\\hat\\beta = (X^{\\top}X)^{-1}X^{\\top}y",
  "says": "What is left over is at right angles to every column. It needs columns of which none is a combination of the others.",
  "lesson": "3.5"
 },
 {
  "name": "Standard error of a slope",
  "tex": "\\mathrm{SE}(\\hat b) = \\frac{s}{\\sqrt{\\sum (x_i-\\bar x)^2}}, \\qquad s^2 = \\frac{\\sum r_i^2}{n-2}",
  "says": "Here r are the residuals. Less noise, more data and more variety in the input make the slope sharper. It assumes unlinked errors with equal variance.",
  "lesson": "3.5"
 },
 {
  "name": "Omitted variable bias",
  "tex": "\\mathbb E[\\hat b] = b + c\\,\\delta",
  "says": "Leave out a variable with effect c that rises by δ per unit of x, and the slope is wrong by c·δ, however much data you have.",
  "lesson": "3.5"
 },
 {
  "name": "Market model",
  "tex": "r = \\alpha + \\beta\\,r_m + e, \\qquad \\beta = \\frac{\\operatorname{Cov}(r, r_m)}{\\operatorname{Var}(r_m)}",
  "says": "Returns above the risk-free rate. Beta is the common part, alpha what is left on average, e the asset's own news.",
  "lesson": "3.6"
 },
 {
  "name": "Share of the variance from the market",
  "tex": "R^2 = \\frac{\\beta^2\\sigma_m^2}{\\beta^2\\sigma_m^2 + \\sigma_e^2/n}",
  "says": "For n equal positions with the same beta and unlinked own news. It goes to 1 as n grows.",
  "lesson": "3.6"
 },
 {
  "name": "White standard error of a slope",
  "tex": "\\sqrt{\\sum_i w_i^2\\,\\hat e_i^2}, \\qquad w_i = \\frac{x_i-\\bar x}{\\sum_j (x_j-\\bar x)^2}",
  "says": "Each day keeps its own squared residual. Right for uneven variance when the days are not linked.",
  "lesson": "3.6"
 },
 {
  "name": "Newey-West variance",
  "tex": "\\sum_i u_i^2 + 2\\sum_{\\ell=1}^{L}\\Bigl(1-\\frac{\\ell}{L+1}\\Bigr)\\sum_{i>\\ell} u_i\\,u_{i-\\ell}, \\qquad u_i = w_i \\hat e_i",
  "says": "Also counts pairs of days up to L apart, with weights that fall with the distance. It is never negative.",
  "lesson": "3.6"
 },
 {
  "name": "Bootstrap standard error",
  "tex": "\\mathrm{SE} \\approx \\sqrt{\\frac1B\\sum_{r=1}^{B}\\bigl(T^*_r - \\overline{T^*}\\bigr)^2}",
  "says": "The spread of the estimate T over B resamples. It works for any estimate you can compute, if the draws are independent pieces.",
  "lesson": "3.7"
 },
 {
  "name": "Bootstrap of an average, exact",
  "tex": "\\operatorname{Var}^*(\\bar X^*) = \\frac{1}{n^2}\\sum_i (x_i-\\bar x)^2",
  "says": "The usual s²/n with n in place of n − 1. For averages the bootstrap gives nothing new, which is a first check of the idea.",
  "lesson": "3.7"
 },
 {
  "name": "What blocks of length b keep",
  "tex": "1 + 2\\sum_{\\ell=1}^{b-1}\\Bigl(1-\\frac{\\ell}{b}\\Bigr)\\rho_\\ell",
  "says": "The variance of an average, compared with single days. Pairs of days at distance ℓ stay together in b − ℓ of b cases.",
  "lesson": "3.7"
 },
 {
  "name": "Noise from too few resamples",
  "tex": "\\frac{\\text{error of the SE}}{\\mathrm{SE}} \\approx \\frac{1}{\\sqrt{2B}}",
  "says": "With 2,000 resamples the standard error itself is off by about 1.6%. More resamples do not replace data.",
  "lesson": "3.7"
 },
 {
  "name": "First direction",
  "tex": "\\max_{v^\\top v = 1} v^\\top \\Sigma\\, v \\quad\\Rightarrow\\quad \\Sigma v = \\lambda v",
  "says": "The direction with the largest variance is the eigenvector with the largest eigenvalue, and that eigenvalue is the variance.",
  "lesson": "3.8"
 },
 {
  "name": "Explained share",
  "tex": "\\frac{\\lambda_1 + \\cdots + \\lambda_K}{\\lambda_1 + \\cdots + \\lambda_n}",
  "says": "How much of the total variance the first K directions carry.",
  "lesson": "3.8"
 },
 {
  "name": "Rebuilding a day",
  "tex": "X \\approx \\mu + \\sum_{k=1}^{K} s_k v_k, \\qquad s_k = v_k^\\top (X-\\mu)",
  "says": "K scores in place of n numbers. The average squared miss is the sum of the eigenvalues left out.",
  "lesson": "3.8"
 },
 {
  "name": "Risk of a position by direction",
  "tex": "h^\\top \\Sigma\\, h = \\sum_k \\lambda_k\\,(v_k^\\top h)^2",
  "says": "Scores on different directions are uncorrelated, so the parts of the variance add up.",
  "lesson": "3.8"
 },
 {
  "name": "AR(1)",
  "tex": "X_t - \\mu = \\varphi\\,(X_{t-1} - \\mu) + \\varepsilon_t",
  "says": "Each day keeps the share φ of yesterday's distance from the usual level. The rest is news.",
  "lesson": "3.9"
 },
 {
  "name": "Spread and memory of an AR(1)",
  "tex": "\\sigma^2 = \\frac{s^2}{1-\\varphi^2},\\qquad \\rho_\\ell = \\varphi^\\ell",
  "says": "s is the spread of the daily shocks. The correlation fades by the same factor each day.",
  "lesson": "3.9"
 },
 {
  "name": "Effective number of days",
  "tex": "n_{\\text{eff}} \\approx n\\,\\frac{1-\\varphi}{1+\\varphi}",
  "says": "With φ = 0.9, nineteen linked days are worth one independent day. It holds for an AR(1) and long records.",
  "lesson": "3.9"
 },
 {
  "name": "Half-life",
  "tex": "h = \\frac{\\ln 2}{-\\ln \\varphi}",
  "says": "Days until half of a gap is gone. For φ = 0.9 it is 6.6 days, for 0.97 it is 22.8.",
  "lesson": "3.9"
 },
 {
  "name": "Forecast",
  "tex": "\\hat X_{t+h} = \\mu + \\varphi^h (X_t - \\mu)",
  "says": "The distance shrinks each day. Far ahead, the forecast is the usual level.",
  "lesson": "3.9"
 },
 {
  "name": "Spread of a random walk",
  "tex": "\\operatorname{sd}(X_{t+n}\\mid X_t) = s\\sqrt n",
  "says": "It grows for ever. There is no level to come back to.",
  "lesson": "3.10"
 },
 {
  "name": "Dickey-Fuller regression",
  "tex": "X_t - X_{t-1} = c + \\gamma X_{t-1} + \\varepsilon_t,\\qquad \\gamma = \\varphi - 1",
  "says": "γ = 0 is a random walk, and γ < 0 a pull back. The 5% limit for the ratio of γ is about −2.87 for 250 days.",
  "lesson": "3.10"
 },
 {
  "name": "Cointegration",
  "tex": "Y_t - \\beta X_t \\ \\text{is stationary}",
  "says": "X and Y wander, and their gap does not.",
  "lesson": "3.10"
 },
 {
  "name": "False finds among k series",
  "tex": "0.05 \\times \\frac{k(k-1)}{2}",
  "says": "The number of links that a 5% test finds on average when there are none.",
  "lesson": "3.10"
 },
 {
  "name": "GARCH(1,1)",
  "tex": "\\sigma_{t+1}^2 = \\omega + \\alpha\\, r_t^2 + \\beta\\,\\sigma_t^2",
  "says": "Tomorrow's variance: a constant, a share of today's squared return, a share of today's variance.",
  "lesson": "3.11"
 },
 {
  "name": "Long-run variance",
  "tex": "\\bar\\sigma^2 = \\frac{\\omega}{1-\\alpha-\\beta}",
  "says": "Exists exactly if α + β < 1, for ω > 0.",
  "lesson": "3.11"
 },
 {
  "name": "Forecast",
  "tex": "\\mathbb E_t[\\sigma_{t+h}^2] = \\bar\\sigma^2 + (\\alpha+\\beta)^{h-1}\\,(\\sigma_{t+1}^2 - \\bar\\sigma^2)",
  "says": "The jump fades by the factor α + β each day.",
  "lesson": "3.11"
 },
 {
  "name": "EWMA",
  "tex": "\\sigma_{t+1}^2 = \\lambda\\,\\sigma_t^2 + (1-\\lambda)\\,r_t^2",
  "says": "GARCH with ω = 0 and α + β = 1. It has no long-run level, and its forecast is flat.",
  "lesson": "3.11"
 },
 {
  "name": "Log-likelihood",
  "tex": "\\ell = -\\tfrac12\\sum_t\\Bigl(\\ln 2\\pi + \\ln\\sigma_t^2 + \\frac{r_t^2}{\\sigma_t^2}\\Bigr)",
  "says": "For normal shocks. Each day is judged by the spread that was expected for it.",
  "lesson": "3.11"
 },
 {
  "name": "Noise of one covariance",
  "tex": "\\operatorname{Var}(S_{ij}) = \\frac{\\Sigma_{ij}^2 + \\Sigma_{ii}\\Sigma_{jj}}{n-1}",
  "says": "For n independent normal days.",
  "lesson": "3.12"
 },
 {
  "name": "Safest mix on paper and in truth",
  "tex": "\\frac{n-p}{n-1} \\qquad\\text{and}\\qquad \\frac{n-2}{n-p-1}",
  "says": "Average promised and average real variance of the safest mix of p shares, as multiples of the lowest possible variance. Independent normal days, n > p + 1.",
  "lesson": "3.12"
 },
 {
  "name": "Shrunk table",
  "tex": "\\hat\\Sigma = (1-\\delta)\\,S + \\delta\\,T",
  "says": "Mix the noisy estimate with a simple target.",
  "lesson": "3.12"
 },
 {
  "name": "Best share to replace",
  "tex": "\\delta^* = \\frac{\\text{luck}}{\\text{luck}+\\text{difference}}",
  "says": "Luck is the average squared error of S. Difference is the squared distance between the target and the truth. Holds for a fixed target and an estimate that is right on average.",
  "lesson": "3.12"
 },
 {
  "name": "Sklar's theorem",
  "tex": "F(x, y) = C\\bigl(F_X(x),\\, F_Y(y)\\bigr)",
  "says": "A joint distribution is two single distributions and a link C. The link is unique if both single distributions are continuous.",
  "lesson": "3.13"
 },
 {
  "name": "Tail dependence",
  "tex": "\\lambda = \\lim_{q \\to 0} \\frac{C(q,q)}{q}",
  "says": "The chance that B is in its worst share q, given that A is, for ever smaller q.",
  "lesson": "3.13"
 },
 {
  "name": "Normal link",
  "tex": "\\lambda = 0 \\quad\\text{for } \\lvert\\rho\\rvert < 1",
  "says": "However large the correlation, the worst days separate in the end.",
  "lesson": "3.13"
 },
 {
  "name": "Student t link",
  "tex": "\\lambda = 2\\,t_{\\nu+1}\\Bigl(-\\sqrt{\\tfrac{(\\nu+1)(1-\\rho)}{1+\\rho}}\\Bigr)",
  "says": "t with the index ν+1 is the distribution function of a Student t. The value is above 0 even at correlation 0.",
  "lesson": "3.13"
 },
 {
  "name": "Correlation of the link from the order",
  "tex": "\\rho = \\sin\\Bigl(\\frac{\\pi\\,\\tau}{2}\\Bigr)",
  "says": "For the normal and the Student t link. τ is Kendall's tau.",
  "lesson": "3.13"
 },
 {
  "name": "Model",
  "tex": "x_t = a\\,x_{t-1} + w_t, \\qquad y_t = h_t\\,x_t + v_t",
  "says": "The hidden state x moves with noise of variance q², the reading y has an error of variance r².",
  "lesson": "3.14"
 },
 {
  "name": "Predict",
  "tex": "m^- = a\\,m, \\qquad P^- = a^2 P + q^2",
  "says": "The belief moves with the state and becomes less certain.",
  "lesson": "3.14"
 },
 {
  "name": "Gain",
  "tex": "K = \\frac{h\\,P^-}{h^2 P^- + r^2}",
  "says": "How far to move for each unit of surprise.",
  "lesson": "3.14"
 },
 {
  "name": "Update",
  "tex": "m = m^- + K\\,(y - h\\,m^-), \\qquad P = (1 - K h)\\,P^-",
  "says": "Move towards the reading, and become more certain.",
  "lesson": "3.14"
 },
 {
  "name": "Random level in the long run",
  "tex": "P^- = \\tfrac12\\bigl(q^2 + \\sqrt{q^4 + 4q^2r^2}\\bigr), \\qquad K = \\frac{P^-}{P^- + r^2}",
  "says": "For a = h = 1 and q > 0 the gain settles here. Then the filter is an exponentially weighted average.",
  "lesson": "3.14"
 },
 {
  "name": "Simple random walk",
  "tex": "S_n = X_1 + \\cdots + X_n, \\qquad \\mathbb P(X_i = 1) = p, \\quad \\mathbb P(X_i = -1) = q = 1-p",
  "says": "Independent steps of one up or one down, added up from 0.",
  "lesson": "4.1"
 },
 {
  "name": "Average and variance of a walk",
  "tex": "\\mathbb E[S_n] = n(p-q), \\qquad \\operatorname{Var}(S_n) = 4pq\\,n",
  "says": "The known part grows with n, the random part with the square root of n. For a fair walk the standard deviation is √n.",
  "lesson": "4.1"
 },
 {
  "name": "Chance of being level",
  "tex": "u_{2m} = \\mathbb P(S_{2m} = 0) = \\binom{2m}{m}\\frac{1}{4^m} \\approx \\frac{1}{\\sqrt{\\pi m}}",
  "says": "For a fair walk, after 2m steps. After an odd number of steps it is never level.",
  "lesson": "4.1"
 },
 {
  "name": "Average number of ties",
  "tex": "\\sum_{k=1}^{m} u_{2k} = (2m+1)\\,u_{2m} - 1 \\approx 2\\sqrt{m/\\pi}",
  "says": "In the first 2m steps of a fair walk. About 24 in 1,000.",
  "lesson": "4.1"
 },
 {
  "name": "Arcsine law",
  "tex": "\\mathbb P(\\text{share of time in the lead} \\le x) \\longrightarrow \\frac{2}{\\pi}\\arcsin\\sqrt{x}",
  "says": "For a fair walk. Leading nearly always or nearly never is more likely than leading half the time.",
  "lesson": "4.1"
 },
 {
  "name": "Reaching the goal first",
  "tex": "h(a) = \\frac{1 - r^a}{1 - r^N}, \\qquad r = \\frac{1-p}{p}",
  "says": "From a, reaching N before 0. For a fair walk, p = 1/2, it is a/N.",
  "lesson": "4.2"
 },
 {
  "name": "Average number of steps",
  "tex": "D(a) = a\\,(N-a) \\quad\\text{for } p = \\tfrac12, \\qquad D(a) = \\frac{N h(a) - a}{2p - 1} \\quad\\text{otherwise}",
  "says": "Until the walk reaches 0 or N.",
  "lesson": "4.2"
 },
 {
  "name": "Ruin without a goal",
  "tex": "\\mathbb P(\\text{ever at } 0) = \\Bigl(\\frac{1-p}{p}\\Bigr)^a \\quad\\text{for } p > \\tfrac12, \\qquad 1 \\quad\\text{for } p \\le \\tfrac12",
  "says": "A fair walk with a floor and no goal ends at the floor for certain.",
  "lesson": "4.2"
 },
 {
  "name": "First-step equation",
  "tex": "h(a) = p\\,h(a+1) + (1-p)\\,h(a-1), \\qquad h(0) = 0, \\quad h(N) = 1",
  "says": "Look one step ahead, and ask the same question from there.",
  "lesson": "4.2"
 },
 {
  "name": "One step, and n steps",
  "tex": "\\mu_{n+1} = \\mu_n P, \\qquad \\mu_n = \\mu_0 P^n",
  "says": "μ is a row with the chances of the states, P the transition matrix.",
  "lesson": "4.3"
 },
 {
  "name": "Stationary distribution",
  "tex": "\\pi P = \\pi, \\qquad \\sum_i \\pi_i = 1, \\quad \\pi_i \\ge 0",
  "says": "One step changes nothing.",
  "lesson": "4.3"
 },
 {
  "name": "Share of time and time of return",
  "tex": "\\pi_i = \\frac{1}{m_i}",
  "says": "mᵢ is the average number of steps until a return to i. For an irreducible chain that is positive recurrent, so for every irreducible chain with finitely many states.",
  "lesson": "4.3"
 },
 {
  "name": "Two states",
  "tex": "\\pi_{\\text{storm}} = \\frac{a}{a+b}, \\qquad \\lambda = 1 - a - b",
  "says": "a is the chance that a storm begins, b that it ends. The distance from π shrinks by λ in every step.",
  "lesson": "4.3"
 },
 {
  "name": "Error of a measured share",
  "tex": "\\operatorname{Var} \\approx \\frac{\\pi(1-\\pi)}{n}\\cdot\\frac{1+\\lambda}{1-\\lambda}",
  "says": "For two states and a long record of n steps. The second factor is the price of the link between days.",
  "lesson": "4.3"
 },
 {
  "name": "Detailed balance",
  "tex": "\\pi_i\\,p_{ij} = \\pi_j\\,p_{ji}",
  "says": "If it holds for all pairs and π adds up to 1, then π is stationary.",
  "lesson": "4.3"
 },
 {
  "name": "Poisson process",
  "tex": "N_{t+s} - N_t \\sim \\text{Poisson}(\\lambda s), \\qquad \\mathbb E[N_t] = \\operatorname{Var}(N_t) = \\lambda t",
  "says": "The count in a stretch depends only on its length s. Counts in stretches that do not overlap are independent.",
  "lesson": "4.4"
 },
 {
  "name": "Waiting times",
  "tex": "\\mathbb P(\\text{gap} > t) = e^{-\\lambda t}",
  "says": "The gaps between events are independent and exponential with mean 1/λ.",
  "lesson": "4.4"
 },
 {
  "name": "Where the events fall",
  "tex": "\\mathbb P(\\text{all gaps} > d \\mid N_T = n) = \\Bigl(1 - \\frac{(n-1)\\,d}{T}\\Bigr)^n",
  "says": "Given their number, the times are independent uniform draws. For (n − 1)d ≤ T.",
  "lesson": "4.4"
 },
 {
  "name": "Sorting events into kinds",
  "tex": "\\lambda_1 = p\\,\\lambda, \\qquad \\lambda_2 = (1-p)\\,\\lambda",
  "says": "If each event is of the first kind with chance p, both kinds are Poisson processes, independent of each other.",
  "lesson": "4.4"
 },
 {
  "name": "Compound Poisson process",
  "tex": "X_t = \\sum_{i=1}^{N_t} J_i, \\qquad \\mathbb E[X_t] = \\lambda t\\,\\mathbb E[J], \\quad \\operatorname{Var}(X_t) = \\lambda t\\,\\mathbb E[J^2]",
  "says": "The variance uses the average square of a jump, and not its variance.",
  "lesson": "4.4"
 },
 {
  "name": "Filtration",
  "tex": "\\mathcal F_0 \\subseteq \\mathcal F_1 \\subseteq \\mathcal F_2 \\subseteq \\dots",
  "says": "What can be answered at one moment can also be answered later. Nothing is forgotten.",
  "lesson": "4.5"
 },
 {
  "name": "Average given what is known",
  "tex": "\\mathbb E[X \\mid \\mathcal F_t](\\omega) = \\frac{1}{\\mathbb P(B)}\\sum_{\\omega' \\in B} X(\\omega')\\,\\mathbb P(\\omega')",
  "says": "B is the block of worlds that cannot be told apart from ω at time t. For finitely many worlds.",
  "lesson": "4.5"
 },
 {
  "name": "Tower property",
  "tex": "\\mathbb E\\bigl[\\,\\mathbb E[X \\mid \\mathcal F_t] \\bigm| \\mathcal F_s\\,\\bigr] = \\mathbb E[X \\mid \\mathcal F_s], \\qquad s \\le t",
  "says": "An average of block averages is the average of the larger block.",
  "lesson": "4.5"
 },
 {
  "name": "Taking out what is known",
  "tex": "\\mathbb E[H X \\mid \\mathcal F_t] = H\\;\\mathbb E[X \\mid \\mathcal F_t]",
  "says": "If H is known at time t.",
  "lesson": "4.5"
 },
 {
  "name": "False gain from the average of the year",
  "tex": "\\mathbb E\\Bigl[\\sum_{t=0}^{n-1}(M - S_t)(S_{t+1}-S_t)\\Bigr] = \\frac{\\sigma^2 n}{2}",
  "says": "S is a random walk with steps of variance σ², and M is the average of all its values from day 0 to day n. The true gain is zero.",
  "lesson": "4.5"
 },
 {
  "name": "Martingale",
  "tex": "\\mathbb E[M_{t+1} \\mid \\mathcal F_t] = M_t",
  "says": "And M is adapted, with finite averages. It follows that E[M_t | F_s] = M_s for every s ≤ t.",
  "lesson": "4.6"
 },
 {
  "name": "Gain of a rule",
  "tex": "G_n = \\sum_{t=0}^{n-1} H_t\\,(M_{t+1} - M_t), \\qquad \\mathbb E[G_n] = 0",
  "says": "For a martingale M, stakes H that are known at time t and have an upper limit, and a fixed number of rounds.",
  "lesson": "4.6"
 },
 {
  "name": "Known part and fair part",
  "tex": "X_t = X_0 + A_t + M_t, \\qquad A_{t+1} - A_t = \\mathbb E[X_{t+1} - X_t \\mid \\mathcal F_t]",
  "says": "Every adapted process with finite averages splits in this way, and only in one way, if A starts at 0 and is known one step ahead.",
  "lesson": "4.6"
 },
 {
  "name": "Movement of a forecast",
  "tex": "\\mathbb E\\Bigl[\\sum_{t}(M_{t+1} - M_t)^2\\Bigr] = p\\,(1-p)",
  "says": "For the chance of an event that starts at p and ends at 0 or 1.",
  "lesson": "4.6"
 },
 {
  "name": "Fair price that cannot go below zero",
  "tex": "\\mathbb P\\bigl(\\max_{t \\le n} M_t \\ge c\\bigr) \\le \\frac{M_0}{c}",
  "says": "For a martingale with M ≥ 0 and a known start.",
  "lesson": "4.6"
 },
 {
  "name": "Stopping time",
  "tex": "\\{T \\le n\\} \\in \\mathcal F_n \\quad\\text{for every } n",
  "says": "At time n you know whether T has come.",
  "lesson": "4.7"
 },
 {
  "name": "Stopped martingale",
  "tex": "\\mathbb E[M_{T \\wedge n}] = \\mathbb E[M_0]",
  "says": "For a martingale M, any stopping time T and any fixed n. T ∧ n is the smaller of the two.",
  "lesson": "4.7"
 },
 {
  "name": "Optional stopping",
  "tex": "\\mathbb E[M_T] = \\mathbb E[M_0]",
  "says": "If T is certain to come and one of these holds: T ≤ N for a fixed N; or |M| stays below a fixed number up to T; or E[T] is finite and the steps up to T stay below a fixed number.",
  "lesson": "4.7"
 },
 {
  "name": "Doubling with a limit of m losses",
  "tex": "\\mathbb E[G] = 1 - (2q)^m",
  "says": "q is the chance to lose a round. You gain 1 with chance 1 − q^m and lose 2^m − 1 with chance q^m.",
  "lesson": "4.7"
 },
 {
  "name": "High level first",
  "tex": "\\mathbb P(\\text{touch } U \\text{ before } L) = \\frac{S_0 - L}{U - L}",
  "says": "For a martingale that moves without jumps from S₀ and is certain to reach one of the levels L < S₀ < U.",
  "lesson": "4.7"
 },
 {
  "name": "Sigma-algebra",
  "tex": "\\begin{aligned} &\\Omega \\in \\mathcal F, \\qquad A \\in \\mathcal F \\Rightarrow A^c \\in \\mathcal F \\\\ &A_1, A_2, \\dots \\in \\mathcal F \\Rightarrow \\textstyle\\bigcup_n A_n \\in \\mathcal F \\end{aligned}",
  "says": "The questions you can answer are closed under \"not\" and under countable \"or\".",
  "lesson": "5.1"
 },
 {
  "name": "Counting the questions",
  "tex": "m \\text{ atoms} \\;\\Rightarrow\\; 2^m \\text{ events}",
  "says": "Each block is in or out. One more block doubles the number of questions.",
  "lesson": "5.1"
 },
 {
  "name": "Touching a level between two known prices",
  "tex": "\\mathbb P(\\text{touch } H \\mid a, b) = e^{-2(a-H)(b-H)/(\\sigma^2 \\Delta t)}",
  "says": "For a Brownian path that starts at a and ends at b, both above H. The drift plays no part.",
  "lesson": "5.1"
 },
 {
  "name": "Measure",
  "tex": "\\mu(\\varnothing) = 0, \\qquad \\mu\\Bigl(\\bigcup_n A_n\\Bigr) = \\sum_n \\mu(A_n)",
  "says": "For events A₁, A₂, … that do not overlap. A probability is a measure with P(Ω) = 1.",
  "lesson": "5.2"
 },
 {
  "name": "Union bound",
  "tex": "\\mathbb P\\Bigl(\\bigcup_n A_n\\Bigr) \\le \\sum_n \\mathbb P(A_n)",
  "says": "For any events, overlapping or not, linked or not.",
  "lesson": "5.2"
 },
 {
  "name": "Growing events",
  "tex": "A_1 \\subseteq A_2 \\subseteq \\cdots \\;\\Rightarrow\\; \\mathbb P\\Bigl(\\bigcup_n A_n\\Bigr) = \\lim_{n\\to\\infty} \\mathbb P(A_n)",
  "says": "The chance of \"ever\" is the limit of the chances of \"by step n\".",
  "lesson": "5.2"
 },
 {
  "name": "Ever falling k below the start",
  "tex": "\\Bigl(\\frac{1-p}{p}\\Bigr)^k \\quad (p > \\tfrac12)",
  "says": "For steps of +1 with probability p and −1 otherwise, for ever. For p ≤ ½ the chance is 1.",
  "lesson": "5.2"
 },
 {
  "name": "Expected value as an integral",
  "tex": "\\mathbb E[X] = \\int_\\Omega X\\,d\\mathbb P",
  "says": "Value times probability, added up over the outcomes. Defined by staircases from below.",
  "lesson": "5.3"
 },
 {
  "name": "Average in layers",
  "tex": "\\mathbb E[X] = \\int_0^\\infty \\mathbb P(X > x)\\,dx \\quad (X \\ge 0)",
  "says": "Add up, over all levels, the chance to be above the level.",
  "lesson": "5.3"
 },
 {
  "name": "One formula for lumps and densities",
  "tex": "\\mathbb E[g(X)] = \\int g(x)\\,dF(x)",
  "says": "It is a sum where F jumps, and the integral of g times the density where F has one.",
  "lesson": "5.3"
 },
 {
  "name": "A call in layers",
  "tex": "C = e^{-rT}\\int_K^\\infty \\mathbb Q(S_T > s)\\,ds",
  "says": "Each layer pays 1 if the price ends above s.",
  "lesson": "5.3"
 },
 {
  "name": "Four kinds of convergence",
  "tex": "\\begin{aligned} &\\mathbb P(X_n \\to X) = 1 \\\\ &\\mathbb E|X_n - X|^p \\to 0 \\\\ &\\mathbb P(|X_n - X| > \\varepsilon) \\to 0 \\text{ for all } \\varepsilon > 0 \\\\ &F_n(x) \\to F(x) \\text{ where } F \\text{ is continuous} \\end{aligned}",
  "says": "Almost surely, on average, in probability, in distribution. The first two each give the third, and the third gives the fourth.",
  "lesson": "5.4"
 },
 {
  "name": "Monotone convergence",
  "tex": "0 \\le X_1 \\le X_2 \\le \\cdots \\to X \\;\\Rightarrow\\; \\mathbb E[X_n] \\to \\mathbb E[X]",
  "says": "Both sides may be infinite.",
  "lesson": "5.4"
 },
 {
  "name": "Dominated convergence",
  "tex": "X_n \\to X,\\; |X_n| \\le Y,\\; \\mathbb E[Y] < \\infty \\;\\Rightarrow\\; \\mathbb E[X_n] \\to \\mathbb E[X]",
  "says": "One lid Y with a finite average must cover all members of the sequence.",
  "lesson": "5.4"
 },
 {
  "name": "Fatou's lemma",
  "tex": "X_n \\ge 0 \\;\\Rightarrow\\; \\mathbb E\\bigl[\\liminf_n X_n\\bigr] \\le \\liminf_n \\mathbb E[X_n]",
  "says": "In the limit an average can lose mass, and never gain it.",
  "lesson": "5.4"
 },
 {
  "name": "Conditional expectation, defined",
  "tex": "\\mathbb E[Z\\,\\mathbf 1_A] = \\mathbb E[X\\,\\mathbf 1_A] \\quad \\text{for all } A \\in \\mathcal G",
  "says": "Z is settled by the information, and has the same average as X over every event that the information can recognise.",
  "lesson": "5.5"
 },
 {
  "name": "Best guess",
  "tex": "\\mathbb E[(X-g)^2] = \\mathbb E[(X-Z)^2] + \\mathbb E[(Z-g)^2]",
  "says": "Any other guess g made from the same information is worse by its squared distance from Z.",
  "lesson": "5.5"
 },
 {
  "name": "Right angle",
  "tex": "\\mathbb E[(X - Z)\\,g] = 0",
  "says": "The error of the best guess is orthogonal to everything that the information settles.",
  "lesson": "5.5"
 },
 {
  "name": "Tower property",
  "tex": "\\mathbb E\\bigl[\\mathbb E[X\\mid\\mathcal H]\\,\\big|\\,\\mathcal G\\bigr] = \\mathbb E[X\\mid\\mathcal G] \\quad (\\mathcal G \\subseteq \\mathcal H)",
  "says": "First with much information and then with little is the same as with little at once.",
  "lesson": "5.5"
 },
 {
  "name": "Change of measure",
  "tex": "\\mathbb E_{\\mathbb Q}[X] = \\mathbb E_{\\mathbb P}[L\\,X], \\qquad L = \\frac{d\\mathbb Q}{d\\mathbb P}",
  "says": "Weight each outcome with L and average under the old probability. The weights are at least 0 and average 1.",
  "lesson": "5.6"
 },
 {
  "name": "When it is possible",
  "tex": "\\mathbb P(A) = 0 \\;\\Rightarrow\\; \\mathbb Q(A) = 0",
  "says": "The new probability must not allow what the old one rules out. Then the weight exists (Radon-Nikodym).",
  "lesson": "5.6"
 },
 {
  "name": "Moving a bell by θ",
  "tex": "L = e^{\\theta Z - \\theta^2/2}",
  "says": "Z is standard normal under P and normal with mean θ and variance 1 under Q.",
  "lesson": "5.6"
 },
 {
  "name": "Best guess under new weights",
  "tex": "\\mathbb E_{\\mathbb Q}[X \\mid \\mathcal G] = \\frac{\\mathbb E_{\\mathbb P}[L X \\mid \\mathcal G]}{\\mathbb E_{\\mathbb P}[L \\mid \\mathcal G]}",
  "says": "Weight, average over what is still possible, and divide by the average weight there.",
  "lesson": "5.6"
 },
 {
  "name": "Usual conditions",
  "tex": "\\mathcal F_t = \\bigcap_{s > t} \\mathcal F_s, \\qquad \\{\\text{null sets}\\} \\subseteq \\mathcal F_0",
  "says": "Nothing new in the instant after t, and what has probability zero counts as known.",
  "lesson": "5.7"
 },
 {
  "name": "Martingale in continuous time",
  "tex": "\\mathbb E[M_t \\mid \\mathcal F_s] = M_s \\quad\\text{for all } s \\le t",
  "says": "M is adapted and has finite averages.",
  "lesson": "5.7"
 },
 {
  "name": "A fair count",
  "tex": "M_t = N_t - \\lambda t",
  "says": "A martingale if N is a Poisson process with rate λ and the information does not see its events coming.",
  "lesson": "5.7"
 },
 {
  "name": "Fair price of protection",
  "tex": "\\text{price per year} = \\lambda \\times \\text{payment}",
  "says": "For an event with a constant rate λ, paid for until it happens, without interest.",
  "lesson": "5.7"
 },
 {
  "name": "Optional stopping in continuous time",
  "tex": "\\mathbb E[M_{T \\wedge t}] = \\mathbb E[M_0]",
  "says": "For a right-continuous martingale M, a stopping time T and any fixed t.",
  "lesson": "5.7"
 },
 {
  "name": "Donsker's theorem",
  "tex": "W_n(t) = \\frac{S_{\\lfloor nt\\rfloor}}{\\sqrt n} \\;\\xrightarrow{\\ d\\ }\\; B_t \\quad (0 \\le t \\le 1)",
  "says": "As whole paths. The steps must be independent with one distribution, mean 0 and variance 1. Their shape does not matter.",
  "lesson": "6.1"
 },
 {
  "name": "Spread from steps",
  "tex": "\\text{variance per day} = (\\text{size of a step})^2 \\times (\\text{steps per day})",
  "says": "For independent steps up or down with equal chance. Smaller steps that come more often can give the same spread.",
  "lesson": "6.1"
 },
 {
  "name": "Average of a Brownian path",
  "tex": "\\operatorname{Var}\\Bigl(\\int_0^1 B_t\\,dt\\Bigr) = \\tfrac13",
  "says": "The average over the whole time is less uncertain than the end point, which has variance 1.",
  "lesson": "6.1"
 },
 {
  "name": "Covariance of Brownian motion",
  "tex": "\\operatorname{Cov}(B_s, B_t) = \\min(s,t)",
  "says": "Two values of one path share the time up to the earlier one, and that shared time is their covariance.",
  "lesson": "6.2"
 },
 {
  "name": "Correlation of two moments",
  "tex": "\\operatorname{Corr}(B_s, B_t) = \\sqrt{s/t} \\quad (0 < s \\le t)",
  "says": "Close to 1 when the two times are close in proportion. It fades slowly.",
  "lesson": "6.2"
 },
 {
  "name": "Variance of a weighted sum",
  "tex": "\\operatorname{Var}\\Bigl(\\sum_i w_i B_{t_i}\\Bigr) = \\sum_{i,j} w_i w_j \\min(t_i, t_j)",
  "says": "The rule for any contract or cost that depends on one path at several times.",
  "lesson": "6.2"
 },
 {
  "name": "Self-similarity",
  "tex": "\\left(\\frac{B_{ct}}{\\sqrt c}\\right)_{t\\ge0} \\text{ is again a Brownian motion} \\quad (c > 0)",
  "says": "Time shrunk by c, height shrunk by the square root of c. The picture has the same law at every scale.",
  "lesson": "6.3"
 },
 {
  "name": "Speed over a time h",
  "tex": "\\frac{B_{t+h}-B_t}{h} \\sim N\\!\\left(0, \\tfrac1h\\right)",
  "says": "Its typical size is one over the square root of h. It grows without limit as h shrinks, so there is no derivative.",
  "lesson": "6.3"
 },
 {
  "name": "Average range",
  "tex": "\\mathbb E\\Bigl[\\max_{[0,h]} B - \\min_{[0,h]} B\\Bigr] = \\sqrt{\\tfrac{8h}{\\pi}} \\approx 1.6\\,\\sqrt h",
  "says": "How much height a Brownian path needs, on average, over a time h.",
  "lesson": "6.3"
 },
 {
  "name": "Quadratic variation of Brownian motion",
  "tex": "\\sum_{i}\\bigl(B_{t_i}-B_{t_{i-1}}\\bigr)^2 \\;\\longrightarrow\\; t",
  "says": "In mean square, for cuts of [0, t] chosen in advance, when the longest piece shrinks to 0. The limit is the time and not random.",
  "lesson": "6.4"
 },
 {
  "name": "Error with n equal pieces",
  "tex": "t\\,\\sqrt{2/n}",
  "says": "Standard deviation of the sum of squares. For the volatility measured from it, the relative error is about 1/√(2n).",
  "lesson": "6.4"
 },
 {
  "name": "Rules for small moves",
  "tex": "(dB)^2 = dt, \\qquad dB\\,dt = 0, \\qquad (dt)^2 = 0",
  "says": "Short for statements about sums over fine cuts. They are the reason for the extra term in Itô's lemma.",
  "lesson": "6.4"
 },
 {
  "name": "Realised volatility",
  "tex": "\\hat\\sigma = \\sqrt{\\frac1T\\sum_{i=1}^{n} r_i^2}",
  "says": "r are log returns that cover a period of T years. No average is subtracted.",
  "lesson": "6.4"
 },
 {
  "name": "Markov property of Brownian motion",
  "tex": "\\mathbb E[f(B_t) \\mid \\mathcal F_s] = \\int f(y)\\, p(t-s, B_s, y)\\,dy",
  "says": "For s < t. Of the whole past, only the present value enters.",
  "lesson": "6.5"
 },
 {
  "name": "Transition density",
  "tex": "p(u, x, y) = \\frac{1}{\\sqrt{2\\pi u}}\\; e^{-(y-x)^2/(2u)}",
  "says": "Normal, with mean x (now) and variance u (the time ahead).",
  "lesson": "6.5"
 },
 {
  "name": "The three key martingales",
  "tex": "B_t, \\qquad B_t^2 - t, \\qquad e^{\\sigma B_t - \\sigma^2 t/2}",
  "says": "For every σ. They describe the average, the spread and, all together, the whole distribution.",
  "lesson": "6.5"
 },
 {
  "name": "Reflection principle",
  "tex": "\\mathbb P(M_t \\ge a) = 2\\,\\mathbb P(B_t \\ge a), \\qquad a > 0",
  "says": "For the running maximum M of a Brownian motion without drift that starts at 0.",
  "lesson": "6.6"
 },
 {
  "name": "Leaving a band",
  "tex": "\\mathbb P(b \\text{ before } {-a}) = \\frac{a}{a+b}, \\qquad \\mathbb E[T] = a\\,b",
  "says": "For a Brownian path from 0 without drift and a, b > 0. For the band from −a to a the average time is a².",
  "lesson": "6.6"
 },
 {
  "name": "First passage time",
  "tex": "\\mathbb P(T_a \\le t) = 2\\,\\Phi\\Bigl(-\\frac{a}{\\sqrt t}\\Bigr), \\qquad \\mathbb E[T_a] = \\infty",
  "says": "The level a > 0 is reached with probability one, and the average time is infinite. The median is about 2.2 a².",
  "lesson": "6.6"
 },
 {
  "name": "A touch between two known points",
  "tex": "\\mathbb P(\\text{touch } H \\mid a, b) = e^{-2(a-H)(b-H)/\\sigma^2}",
  "says": "For a Brownian path between the values a and b, both on the same side of H, with the standard deviation σ for the time between them.",
  "lesson": "6.6"
 },
 {
  "name": "The bridge as a tilted path",
  "tex": "b_t = B_t - \\frac tT\\,B_T",
  "says": "Take the straight line to the end point away. What is left starts and ends at 0 and is independent of the end point.",
  "lesson": "6.7"
 },
 {
  "name": "Mean and variance of a bridge",
  "tex": "x + \\frac tT\\,(y - x), \\qquad \\sigma^2\\,\\frac{t\\,(T-t)}{T}",
  "says": "From x at time 0 to y at time T. The variance does not depend on x and y.",
  "lesson": "6.7"
 },
 {
  "name": "Covariance of a bridge",
  "tex": "\\operatorname{Cov}(b_s, b_t) = \\frac{s\\,(T-t)}{T}, \\quad s \\le t",
  "says": "For the standard bridge, with σ = 1.",
  "lesson": "6.7"
 },
 {
  "name": "Midpoint rule",
  "tex": "\\frac{p+q}{2} + \\sigma\\,\\frac{\\sqrt{h}}{2}\\,Z",
  "says": "The middle between p and q, which are a time h apart. Z is a new standard normal.",
  "lesson": "6.7"
 },
 {
  "name": "Chance to touch a barrier in between",
  "tex": "\\exp\\Bigl(-\\frac{2\\,(x-H)(y-H)}{\\sigma^2 T}\\Bigr)",
  "says": "For a bridge from x to y over a time T, with both ends on the same side of the barrier H.",
  "lesson": "6.7"
 },
 {
  "name": "Brownian motion with drift",
  "tex": "X_t = X_0 + \\mu t + \\sigma B_t \\;\\sim\\; N\\bigl(X_0 + \\mu t,\\; \\sigma^2 t\\bigr)",
  "says": "The average grows like the time, the swing like its root.",
  "lesson": "6.8"
 },
 {
  "name": "A new unit of time",
  "tex": "\\mu \\to \\mu c, \\qquad \\sigma \\to \\sigma\\sqrt c",
  "says": "One new unit is c old ones. From years to trading days, c = 1/252.",
  "lesson": "6.8"
 },
 {
  "name": "When the drift wins",
  "tex": "\\mu t = \\sigma\\sqrt t \\iff t = (\\sigma/\\mu)^2",
  "says": "Before this time a typical swing is larger than the average gain.",
  "lesson": "6.8"
 },
 {
  "name": "Error of a measured drift",
  "tex": "\\operatorname{sd}(\\hat\\mu) = \\frac{\\sigma}{\\sqrt T}",
  "says": "Only the length T of the record counts, and not how often you look.",
  "lesson": "6.8"
 },
 {
  "name": "Correlated pair",
  "tex": "B_2 = \\rho\\,B_1 + \\sqrt{1-\\rho^2}\\,Z",
  "says": "B₁ and Z are independent Brownian motions.",
  "lesson": "6.8"
 },
 {
  "name": "Products of moves",
  "tex": "\\sum \\Delta B_1\\,\\Delta B_2 \\to \\rho\\,T",
  "says": "In mean square, when the steps become ever finer.",
  "lesson": "6.8"
 },
 {
  "name": "Any number of paths",
  "tex": "B = L\\,W, \\qquad L L^\\top = R",
  "says": "W holds independent Brownian motions, R is the correlation matrix.",
  "lesson": "6.8"
 },
 {
  "name": "The leftover of a square",
  "tex": "B_T^2 = \\sum_i 2B_{t_i}\\,\\Delta B_i + \\sum_i (\\Delta B_i)^2, \\qquad \\sum_i (\\Delta B_i)^2 \\to T",
  "says": "Slope times move, plus the squares of the moves. On a Brownian path the squares add up to the time that has passed.",
  "lesson": "7.1"
 },
 {
  "name": "Which powers of Brownian moves survive",
  "tex": "\\mathbb E\\Bigl[\\sum_i |\\Delta B_i|^p\\Bigr] = c_p\\,T\\,h^{\\frac p2 - 1}",
  "says": "For pieces of length h. The number c is the average of |Z| to the power p, for a standard normal Z. Sizes add up without limit, squares add up to the time, cubes vanish.",
  "lesson": "7.1"
 },
 {
  "name": "Gain of a simple strategy",
  "tex": "\\int_0^T H_t\\,dB_t = \\sum_i \\xi_i\\,(B_{t_{i+1}} - B_{t_i})",
  "says": "Position times move, added up. Each position is known when its move begins.",
  "lesson": "7.2"
 },
 {
  "name": "The integral of Brownian motion against itself",
  "tex": "\\int_0^T B_t\\,dB_t = \\tfrac12\\bigl(B_T^2 - T\\bigr)",
  "says": "Half the square, as in school, minus half the time that has passed.",
  "lesson": "7.2"
 },
 {
  "name": "Reading at a share λ of each move",
  "tex": "\\sum_i \\bigl(B_{t_i} + \\lambda\\,\\Delta B_i\\bigr)\\,\\Delta B_i \\;\\to\\; \\tfrac12\\bigl(B_T^2 + (2\\lambda - 1)\\,T\\bigr)",
  "says": "Before the move, halfway, after the move: three different limits, half the time apart.",
  "lesson": "7.2"
 },
 {
  "name": "Martingale property",
  "tex": "\\mathbb E\\Bigl[\\int_0^t H\\,dB \\;\\Big|\\; \\text{past up to } s\\Bigr] = \\int_0^s H\\,dB",
  "says": "No rule that uses only the past, with a finite average squared position over time, has an expected gain on a price without direction.",
  "lesson": "7.3"
 },
 {
  "name": "Itô isometry",
  "tex": "\\mathbb E\\Bigl[\\Bigl(\\int_0^T H\\,dB\\Bigr)^2\\Bigr] = \\mathbb E\\int_0^T H_t^2\\,dt",
  "says": "The variance of the gain is the average squared position, added up over time.",
  "lesson": "7.3"
 },
 {
  "name": "Covariance of two gains",
  "tex": "\\mathbb E\\Bigl[\\int_0^T G\\,dB\\int_0^T H\\,dB\\Bigr] = \\mathbb E\\int_0^T G_tH_t\\,dt",
  "says": "Two strategies on one price share risk where they hold positions at the same time.",
  "lesson": "7.3"
 },
 {
  "name": "A plan fixed in advance",
  "tex": "\\int_0^T h(t)\\,dB_t \\sim N\\Bigl(0, \\int_0^T h(t)^2\\,dt\\Bigr)",
  "says": "If the position does not depend on chance, the gain is normal. If it does, only mean and variance are certain.",
  "lesson": "7.3"
 },
 {
  "name": "Itô's lemma for Brownian motion",
  "tex": "df(B_t) = f'(B_t)\\,dB_t + \\tfrac12 f''(B_t)\\,dt",
  "says": "Slope times move, as in school, plus half the bend times the time that passes.",
  "lesson": "7.4"
 },
 {
  "name": "Itô's lemma for dX = a dt + b dB",
  "tex": "df(X_t) = \\bigl(a\\,f' + \\tfrac12 b^2 f''\\bigr)dt + b\\,f'\\,dB_t",
  "says": "The drift of X times the slope, plus half the squared noise times the bend. The noise is stretched by the slope.",
  "lesson": "7.4"
 },
 {
  "name": "The logarithm of a price",
  "tex": "d\\log S_t = \\bigl(\\mu - \\tfrac12\\sigma^2\\bigr)dt + \\sigma\\,dB_t",
  "says": "The logarithm bends downwards, so half the squared volatility is taken away from the trend.",
  "lesson": "7.4"
 },
 {
  "name": "Drift from a bend",
  "tex": "\\frac{d}{dt}\\,\\mathbb E[f(B_t)] = \\tfrac12\\,\\mathbb E[f''(B_t)]",
  "says": "The dB part has mean zero, if slope and bend do not grow too fast. So the average moves only because of the bend.",
  "lesson": "7.4"
 },
 {
  "name": "Itô's lemma with time",
  "tex": "df(t,X_t) = \\bigl(f_t + a f_x + \\tfrac12b^2f_{xx}\\bigr)dt + b f_x\\,dB_t",
  "says": "For dX = a dt + b dB. The passing of time adds its own slope. No other term is new.",
  "lesson": "7.5"
 },
 {
  "name": "Product rule",
  "tex": "d(XY) = X\\,dY + Y\\,dX + dX\\,dY",
  "says": "The two sides of the rectangle, and the corner.",
  "lesson": "7.5"
 },
 {
  "name": "The corner of two Itô processes",
  "tex": "dX\\,dY = \\rho\\,b_X\\,b_Y\\,dt",
  "says": "Correlation times the two noises times the time. If one of the two paths is smooth, it is 0.",
  "lesson": "7.5"
 },
 {
  "name": "Products of small steps",
  "tex": "dt\\,dt = 0,\\quad dt\\,dB = 0,\\quad dB_1\\,dB_2 = \\rho\\,dt",
  "says": "Short for statements about sums over ever finer cuts.",
  "lesson": "7.5"
 },
 {
  "name": "The stock equation, solved",
  "tex": "S_t = S_0\\,e^{(\\mu - \\sigma^2/2)t + \\sigma B_t}",
  "says": "It satisfies dS = μS dt + σS dB. Lesson 8.2 works with it.",
  "lesson": "7.5"
 },
 {
  "name": "From Stratonovich to Itô",
  "tex": "\\int_0^T H\\circ dB = \\int_0^T H\\,dB + \\tfrac12\\int_0^T \\beta_t\\,dt",
  "says": "For a position with dH = α dt + β dB. The extra term is half the covariation of position and noise.",
  "lesson": "7.6"
 },
 {
  "name": "The same for an equation",
  "tex": "dX = a\\,dt + b(X)\\circ dB \\iff dX = \\bigl(a + \\tfrac12 b\\,b'\\bigr)dt + b\\,dB",
  "says": "One process, written in two ways. The drift changes by half the noise size times its slope. If the noise size is constant, nothing changes.",
  "lesson": "7.6"
 },
 {
  "name": "The ordinary chain rule",
  "tex": "df(X) = f'(X)\\circ dX",
  "says": "With the midpoint reading, the rule from school holds on rough paths. The price is that the average gain is no longer 0.",
  "lesson": "7.6"
 },
 {
  "name": "Lévy's characterisation",
  "tex": "M \\text{ continuous local martingale},\\ M_0 = 0,\\ [M]_t = t \\ \\Rightarrow\\ M \\text{ Brownian}",
  "says": "For the information to which the local martingale belongs. The clock must be right on every path, up to probability zero, and not only on average.",
  "lesson": "7.7"
 },
 {
  "name": "When fair at every instant is fair",
  "tex": "\\mathbb E\\,[M]_T < \\infty \\ \\Rightarrow\\ \\mathbb E[M_T] = \\mathbb E[M_0]",
  "says": "For a continuous local martingale with a fixed start. Sufficient, not necessary.",
  "lesson": "7.7"
 },
 {
  "name": "Fair at every instant and never negative",
  "tex": "M \\ge 0 \\ \\Rightarrow\\ \\mathbb E[M_t \\mid \\mathcal F_s] \\le M_s",
  "says": "For a local martingale with a finite average at the start. The average can fall and cannot rise.",
  "lesson": "7.7"
 },
 {
  "name": "A price that leaks",
  "tex": "dX = \\sigma X^2\\,dB,\\ X_0 = 1: \\quad \\mathbb E[X_T] = 2\\,\\Phi\\Bigl(\\frac{1}{\\sigma\\sqrt T}\\Bigr) - 1",
  "says": "Φ is the normal distribution function. The answer is below 1 at every time T > 0.",
  "lesson": "7.7"
 },
 {
  "name": "Girsanov's weight",
  "tex": "L_T = \\exp\\Bigl(-\\int_0^T\\theta_t\\,dB_t - \\frac12\\int_0^T\\theta_t^2\\,dt\\Bigr), \\quad B^{\\mathbb Q}_t = B_t + \\int_0^t\\theta_s\\,ds",
  "says": "If the weights average 1 under P, then B^Q is a Brownian motion under Q, up to the finite time T.",
  "lesson": "7.8"
 },
 {
  "name": "Novikov's condition",
  "tex": "\\mathbb E^{\\mathbb P}\\Bigl[\\exp\\Bigl(\\frac12\\int_0^T\\theta_t^2\\,dt\\Bigr)\\Bigr] < \\infty",
  "says": "Enough for the weights to average 1, and not necessary.",
  "lesson": "7.8"
 },
 {
  "name": "What happens to a price",
  "tex": "dX = a\\,dt + b\\,dB \\;=\\; (a - b\\,\\theta)\\,dt + b\\,dB^{\\mathbb Q}",
  "says": "The drift changes by b θ. The volatility b does not.",
  "lesson": "7.8"
 },
 {
  "name": "Expected variance in two worlds",
  "tex": "\\mathbb E^{\\mathbb Q}[V] - \\mathbb E^{\\mathbb P}[V] = \\operatorname{Cov}^{\\mathbb P}(L_T, V)",
  "says": "For the realised variance V of a path, if both averages and the covariance are finite. It is 0 if V is not random.",
  "lesson": "7.8"
 },
 {
  "name": "Martingale representation",
  "tex": "X = \\mathbb E[X] + \\int_0^T H_t\\,dB_t",
  "says": "For X with a finite variance, decided by the path of B up to T. There is one such H with a finite average of the integral of H squared.",
  "lesson": "7.9"
 },
 {
  "name": "The holding, if the best guess is a smooth function",
  "tex": "\\mathbb E[X \\mid \\mathcal F_t] = V(B_t, t) \\ \\Rightarrow\\ H_t = V_x(B_t, t)",
  "says": "From Itô's lemma. V_x is the slope of V in its first argument.",
  "lesson": "7.9"
 },
 {
  "name": "From the holding to shares",
  "tex": "\\varphi_t = \\frac{H_t}{\\sigma\\,\\tilde S_t}",
  "says": "Number of shares that copy a claim under Q, in a market with one share, constant volatility σ and discounted price S-tilde.",
  "lesson": "7.9"
 },
 {
  "name": "What a second noise leaves",
  "tex": "\\frac{\\text{spread left}}{\\text{spread}} = \\sqrt{1 - \\rho^2}",
  "says": "For every payoff decided by a Brownian motion that has the constant correlation ρ with the traded one, after the best trading without pause.",
  "lesson": "7.9"
 },
 {
  "name": "Stochastic differential equation",
  "tex": "dX_t = a(t, X_t)\\,dt + b(t, X_t)\\,dB_t, \\qquad X_0 = x_0",
  "says": "Short for X = x₀ + ∫ a ds + ∫ b dB. The push a and the luck b read the time and the value of now.",
  "lesson": "8.1"
 },
 {
  "name": "Lipschitz condition",
  "tex": "|a(t,x) - a(t,y)| + |b(t,x) - b(t,y)| \\le K\\,|x - y|",
  "says": "For all x, y and all t up to T, with one constant K. It gives uniqueness.",
  "lesson": "8.1"
 },
 {
  "name": "Linear growth condition",
  "tex": "|a(t,x)| + |b(t,x)| \\le K\\,(1 + |x|)",
  "says": "Together with the Lipschitz condition it gives exactly one strong solution. Both are sufficient and not necessary.",
  "lesson": "8.1"
 },
 {
  "name": "Average herd with luck",
  "tex": "\\mathbb E[X_\\infty] = K\\Bigl(1 - \\frac{\\sigma^2}{2r}\\Bigr)",
  "says": "Long-run average of dX = rX(1 − X/K) dt + σX dB, for σ² < 2r. Luck with mean zero lowers it.",
  "lesson": "8.1"
 },
 {
  "name": "Geometric Brownian motion",
  "tex": "S_T = S_0\\,e^{(\\mu - \\frac12\\sigma^2)T + \\sigma B_T}",
  "says": "The only solution of dS = μS dt + σS dB. Exact for every T, with one normal draw.",
  "lesson": "8.2"
 },
 {
  "name": "Mean and median of a stock",
  "tex": "\\mathbb E[S_T] = S_0e^{\\mu T}, \\qquad \\operatorname{med}(S_T) = S_0e^{(\\mu - \\frac12\\sigma^2)T}",
  "says": "The average grows at μ, the middle at μ − σ²/2. Their ratio grows for ever.",
  "lesson": "8.2"
 },
 {
  "name": "Growth of a rebalanced portfolio",
  "tex": "\\mu - \\frac{\\sigma^2}{2}\\Bigl(\\rho + \\frac{1-\\rho}{n}\\Bigr)",
  "says": "Typical growth of n equal shares with the same μ, σ and correlation ρ, traded back to equal weights all the time, without costs.",
  "lesson": "8.2"
 },
 {
  "name": "Ornstein-Uhlenbeck process",
  "tex": "dX = \\kappa(\\theta - X)\\,dt + \\sigma\\,dB",
  "says": "Pull towards θ with speed κ, luck of constant size σ.",
  "lesson": "8.3"
 },
 {
  "name": "Mean and variance under a pull",
  "tex": "\\mathbb E[X_t] = \\theta + (x_0-\\theta)e^{-\\kappa t}, \\qquad \\operatorname{Var}(X_t) = \\frac{\\sigma^2}{2\\kappa}\\bigl(1 - e^{-2\\kappa t}\\bigr)",
  "says": "The gap shrinks by a constant factor. The spread grows and stops at σ/√(2κ).",
  "lesson": "8.3"
 },
 {
  "name": "Half-life of a gap",
  "tex": "h = \\frac{\\ln 2}{\\kappa}",
  "says": "Time until half of a gap is gone on average. It is not the time until the gap is closed.",
  "lesson": "8.3"
 },
 {
  "name": "Exact step of the Ornstein-Uhlenbeck process",
  "tex": "X_{t+\\Delta} = \\theta + e^{-\\kappa\\Delta}(X_t - \\theta) + \\sigma\\sqrt{\\frac{1 - e^{-2\\kappa\\Delta}}{2\\kappa}}\\;Z",
  "says": "Exact for every Δ. It is an AR(1) with φ = e^{−κΔ}.",
  "lesson": "8.3"
 },
 {
  "name": "Error of a measured speed of return",
  "tex": "\\operatorname{SE}(\\hat\\kappa) \\approx \\sqrt{\\frac{2\\kappa}{T}}, \\qquad \\text{bias} \\approx +\\frac{4}{T}",
  "says": "T is the length of the record in years. For a record of many half-lives with a constant level that is estimated too. More data within the same years do not help.",
  "lesson": "8.3"
 },
 {
  "name": "Square-root process",
  "tex": "dX = \\kappa(\\theta - X)\\,dt + \\xi\\sqrt X\\,dB",
  "says": "Pull towards θ with speed κ. The luck fades with the root of X, so X stays at or above zero.",
  "lesson": "8.4"
 },
 {
  "name": "Feller condition",
  "tex": "2\\kappa\\theta \\ge \\xi^2",
  "says": "If it holds, zero is never reached from a start above zero. If it fails, zero is reached at some time for certain, and left again.",
  "lesson": "8.4"
 },
 {
  "name": "Mean and variance of a square-root process",
  "tex": "\\begin{aligned} \\mathbb E[X_t] &= \\theta + (x_0-\\theta)e^{-\\kappa t} \\\\ \\operatorname{Var}(X_t) &= \\frac{x_0\\xi^2}{\\kappa}\\bigl(e^{-\\kappa t} - e^{-2\\kappa t}\\bigr) + \\frac{\\theta\\xi^2}{2\\kappa}\\bigl(1 - e^{-\\kappa t}\\bigr)^2 \\end{aligned}",
  "says": "The mean is that of the Ornstein-Uhlenbeck process. Feller's condition plays no part here.",
  "lesson": "8.4"
 },
 {
  "name": "Exact step of a square-root process",
  "tex": "\\begin{aligned} X_{t+\\Delta} &= c\\,\\chi^2_d(\\lambda) \\\\ c &= \\frac{\\xi^2}{4\\kappa}\\bigl(1 - e^{-\\kappa\\Delta}\\bigr) \\\\ d &= \\frac{4\\kappa\\theta}{\\xi^2}, \\quad \\lambda = \\frac{X_t\\,e^{-\\kappa\\Delta}}{c} \\end{aligned}",
  "says": "Noncentral chi-square with d degrees of freedom and noncentrality λ. Exact for every Δ, whether Feller's condition holds or not.",
  "lesson": "8.4"
 },
 {
  "name": "Long-run distribution of a square-root process",
  "tex": "X_\\infty \\sim \\text{Gamma}\\Bigl(\\text{shape } \\frac{2\\kappa\\theta}{\\xi^2},\\ \\text{scale } \\frac{\\xi^2}{2\\kappa}\\Bigr)",
  "says": "Mean θ, variance θξ²/(2κ). The shape is Feller's ratio.",
  "lesson": "8.4"
 },
 {
  "name": "Average variance over a time T",
  "tex": "\\mathbb E\\Bigl[\\frac1T\\int_0^T v_t\\,dt\\Bigr] = \\theta + (v_0 - \\theta)\\frac{1 - e^{-\\kappa T}}{\\kappa T}",
  "says": "For a variance that is pulled back to θ. The size of the luck does not matter.",
  "lesson": "8.4"
 },
 {
  "name": "Generator of an SDE",
  "tex": "Lf(x) = a(x)\\,f'(x) + \\tfrac12\\,b^2(x)\\,f''(x)",
  "says": "The expected rate of change of f(X) when X is at x and dX = a(X) dt + b(X) dB.",
  "lesson": "8.5"
 },
 {
  "name": "Kolmogorov backward equation",
  "tex": "u_t = a\\,u_x + \\tfrac12\\,b^2\\,u_{xx}, \\qquad u(0,x) = g(x)",
  "says": "u(t, x) is the expected value of g after a time t, from the start x. The variable is the start.",
  "lesson": "8.5"
 },
 {
  "name": "Kolmogorov forward equation (Fokker-Planck)",
  "tex": "p_t = -(a\\,p)_y + \\tfrac12\\,(b^2 p)_{yy}",
  "says": "p(t, y) is the density of the place y after a time t, for one start. The variable is the end point.",
  "lesson": "8.5"
 },
 {
  "name": "Probability flow",
  "tex": "J = a\\,p - \\tfrac12\\,(b^2 p)_y, \\qquad p_t = -J_y",
  "says": "What passes the point y per unit of time, from left to right.",
  "lesson": "8.5"
 },
 {
  "name": "Stationary density without flow",
  "tex": "p(y) = \\frac{C}{b^2(y)}\\,\\exp\\Bigl(\\int^y \\frac{2a(z)}{b^2(z)}\\,dz\\Bigr)",
  "says": "Valid if the constant C can be chosen so that the total is 1, and if nothing is lost at the ends.",
  "lesson": "8.5"
 },
 {
  "name": "Feynman-Kac, the equation",
  "tex": "v_t + a\\,v_x + \\tfrac12 b^2 v_{xx} - c\\,v = 0, \\qquad v(T,x) = g(x)",
  "says": "Backward in time from known final values g. Push a, luck b, cost rate c.",
  "lesson": "8.6"
 },
 {
  "name": "Feynman-Kac, the average",
  "tex": "v(t,x) = \\mathbb E\\Bigl[e^{-\\int_t^T c(X_s)\\,ds}\\,g(X_T)\\,\\Big|\\,X_t = x\\Bigr], \\quad dX = a\\,dt + b\\,dB",
  "says": "The same number as the solution of the equation, if the solution does not grow too fast.",
  "lesson": "8.6"
 },
 {
  "name": "Feynman-Kac with running payments",
  "tex": "v(t,x) = \\mathbb E\\Bigl[\\int_t^T D_s\\,f(X_s)\\,ds + D_T\\,g(X_T)\\,\\Big|\\,X_t = x\\Bigr], \\quad D_s = e^{-\\int_t^s c(X_u)\\,du}",
  "says": "For the equation with + f on the left side. f is what is paid per unit of time.",
  "lesson": "8.6"
 },
 {
  "name": "Zero-coupon bond with a mean-reverting rate",
  "tex": "P = \\exp\\Bigl(\\bigl(\\theta - \\tfrac{\\sigma^2}{2\\kappa^2}\\bigr)(\\beta - \\tau) - \\tfrac{\\sigma^2\\beta^2}{4\\kappa} - \\beta\\,r\\Bigr), \\quad \\beta = \\frac{1 - e^{-\\kappa\\tau}}{\\kappa}",
  "says": "Average of exp(−∫r) under Q over the time τ that is left, when dr = κ(θ − r)dt + σ dB.",
  "lesson": "8.6"
 },
 {
  "name": "Milstein scheme",
  "tex": "\\begin{aligned} \\hat X_{t+h} ={}& \\hat X_t + a\\,h + b\\,\\Delta B \\\\ &+ \\tfrac12\\,b\\,b'\\,(\\Delta B^2 - h) \\end{aligned}",
  "says": "a, b and the slope b′ are taken at the start of the step. In one dimension. Without the last term it is Euler's rule.",
  "lesson": "8.7"
 },
 {
  "name": "Strong and weak error",
  "tex": "\\mathbb E\\,\\lvert\\hat X_T - X_T\\rvert, \\qquad \\bigl\\lvert\\mathbb E[g(\\hat X_T)] - \\mathbb E[g(X_T)]\\bigr\\rvert",
  "says": "The average of the misses, and the miss of the average. For the first, both paths have the same Brownian motion.",
  "lesson": "8.7"
 },
 {
  "name": "Orders of the two schemes",
  "tex": "\\text{Euler: } h^{1/2} \\text{ strong}, \\ h \\text{ weak} \\qquad \\text{Milstein: } h \\text{ strong}, \\ h \\text{ weak}",
  "says": "For smooth push and luck with the usual growth conditions. For constant luck the two schemes are the same.",
  "lesson": "8.7"
 },
 {
  "name": "Error of a simulated price",
  "tex": "\\sqrt{(c\\,h)^2 + s^2/N}",
  "says": "Weak error of order one plus sampling error of N paths, whose payments have standard deviation s.",
  "lesson": "8.7"
 },
 {
  "name": "Best step for a fixed budget",
  "tex": "h^3 = \\frac{s^2\\,T}{2\\,c^2\\,C}",
  "says": "C is the total number of steps, N·T/h. At the best split the sampling variance is twice the squared weak error.",
  "lesson": "8.7"
 },
 {
  "name": "Itô's lemma with jumps",
  "tex": "\\begin{aligned} f(X_t) = f(X_0) &+ \\int_0^t f'(X_{s-})\\,dX^c_s + \\frac12\\int_0^t f''(X_{s-})\\,b_s^2\\,ds \\\\ &+ \\sum_{s \\le t}\\bigl[f(X_s) - f(X_{s-})\\bigr] \\end{aligned}",
  "says": "For finitely many jumps. The smooth part follows the usual rule. At each jump the full change of f is added.",
  "lesson": "8.8"
 },
 {
  "name": "Compensated jumps",
  "tex": "M_t = \\sum_{i=1}^{N_t} J_i - \\lambda t\\,\\mathbb E[J]",
  "says": "A martingale, if E|J| is finite. Its variance is λt E[J²].",
  "lesson": "8.8"
 },
 {
  "name": "Share price with jumps",
  "tex": "S_t = S_0\\exp\\Bigl(\\bigl(\\mu - \\lambda k - \\tfrac{\\sigma^2}{2}\\bigr)t + \\sigma B_t + \\sum_{i=1}^{N_t} J_i\\Bigr), \\quad k = \\mathbb E[e^J] - 1",
  "says": "The term λk gives back in quiet times what the jumps take on average, so that E[S_t] = S₀e^{μt}.",
  "lesson": "8.8"
 },
 {
  "name": "The term that looks at distant points",
  "tex": "\\lambda\\,\\mathbb E\\bigl[f(x + J) - f(x)\\bigr]",
  "says": "What jumps add to the expected change of f(X) per unit of time. It uses values of f far from x.",
  "lesson": "8.8"
 },
 {
  "name": "HJB equation (smallest cost)",
  "tex": "\\begin{aligned} &v_t + \\min_u\\bigl\\{u\\,v_x + f(x,u)\\bigr\\} + \\tfrac12\\sigma^2v_{xx} = 0, \\\\ &v(T,x) = g(x) \\end{aligned}",
  "says": "For dX = u dt + σ dB with cost f per unit of time and g at the end. The best action is the u that gives the minimum.",
  "lesson": "8.9"
 },
 {
  "name": "Best steering, square costs",
  "tex": "u^* = -\\frac{x}{k + (T-t)}, \\qquad v = \\frac{x^2}{1+\\frac{T-t}{k}} + \\sigma^2k\\ln\\Bigl(1+\\frac{T-t}{k}\\Bigr)",
  "says": "Pushing costs k u² per unit of time, a miss at the end costs x². The size σ of the luck is not in the rule.",
  "lesson": "8.9"
 },
 {
  "name": "Stop or wait",
  "tex": "\\max\\bigl\\{\\,g - V,\\ \\ rSV' + \\tfrac12\\sigma^2S^2V'' - rV\\,\\bigr\\} = 0",
  "says": "For a payoff g without a last day, under Q. Where the first part is 0 you act, and where the second is 0 you wait.",
  "lesson": "8.9"
 },
 {
  "name": "Perpetual put",
  "tex": "V(S) = (K-L)\\Bigl(\\frac SL\\Bigr)^{-\\gamma}, \\quad \\gamma = \\frac{2r}{\\sigma^2}, \\quad L = \\frac{\\gamma K}{1+\\gamma}",
  "says": "For S ≥ L, with r > 0, no dividends and constant volatility. Act as soon as the price is at L or below.",
  "lesson": "8.9"
 },
 {
  "name": "Spread and middle price",
  "tex": "s = a - b, \\qquad m = \\frac{a+b}{2}",
  "says": "a is the ask and b the bid. Buying at a costs half a spread more than the middle.",
  "lesson": "9.1"
 },
 {
  "name": "Cost of walking the book",
  "tex": "C(q) = \\sum_k p_k x_k, \\qquad x_k = \\min\\bigl(n_k, \\max(q - D_{k-1}, 0)\\bigr)",
  "says": "An order for q shares takes the best price first. n is the size at each level and D the shares waiting at better prices.",
  "lesson": "9.1"
 },
 {
  "name": "Loss on a round trip",
  "tex": "L(q) = C_{\\text{ask}}(q) - C_{\\text{bid}}(q) \\ge s\\,q",
  "says": "Buy q and sell q at once. The spread is only the smallest possible cost.",
  "lesson": "9.1"
 },
 {
  "name": "Netting",
  "tex": "\\text{net}_i = \\sum_j x_{ji} - \\sum_j x_{ij}, \\qquad \\sum_i \\text{net}_i = 0",
  "says": "x with indices i and j is what i owes to j. Through a clearing house, each member pays or receives one number.",
  "lesson": "9.1"
 },
 {
  "name": "Discount factor",
  "tex": "D(T) = e^{-rT}",
  "says": "What 1 paid for certain at time T is worth today. r is the continuously compounded rate per year.",
  "lesson": "9.2"
 },
 {
  "name": "Price of a bond",
  "tex": "P = \\sum_{k=1}^{n} c\\,e^{-yk} + N e^{-yn} = c\\,\\frac{1-e^{-yn}}{e^{y}-1} + N e^{-yn}",
  "says": "One coupon c a year for n years, and the face value N at the end. y is the yield.",
  "lesson": "9.2"
 },
 {
  "name": "Coupon of a bond at par",
  "tex": "c = N\\,(e^{y}-1) \\iff P = N",
  "says": "A bond whose coupon matches the rate costs its face value, whatever its life.",
  "lesson": "9.2"
 },
 {
  "name": "Duration",
  "tex": "-\\frac{1}{P}\\frac{dP}{dy} = \\frac{\\sum_k t_k A_k e^{-y t_k}}{P}",
  "says": "The payments are A, at times t. The average waiting time is also the sensitivity of the price to the rate.",
  "lesson": "9.2"
 },
 {
  "name": "The drop on the ex-dividend day",
  "tex": "S_{\\text{after}} = S_{\\text{before}} - D",
  "says": "Without other news and without taxes, the price falls by the dividend D.",
  "lesson": "9.3"
 },
 {
  "name": "Shares after reinvesting",
  "tex": "\\frac{1}{(1-\\delta)^n} = e^{qT}, \\quad q = -\\frac{n}{T}\\log(1-\\delta)",
  "says": "One share grows into this many after n dividends, each a part δ of the price. The path of the price does not matter.",
  "lesson": "9.3"
 },
 {
  "name": "Index level",
  "tex": "I = \\frac{1}{d}\\sum_i N_i S_i",
  "says": "N shares of each company at price S, divided by the divisor d.",
  "lesson": "9.3"
 },
 {
  "name": "Index return",
  "tex": "R_I = \\sum_i w_i R_i, \\quad w_i = \\frac{N_i S_i}{\\sum_j N_j S_j}",
  "says": "The average of the companies' returns, weighted with their values at the start of the period.",
  "lesson": "9.3"
 },
 {
  "name": "Return in your own currency",
  "tex": "1 + R_{\\text{home}} = (1 + R_{\\text{abroad}})(1 + R_{\\text{currency}})",
  "says": "The growth factors of the share and of the currency are multiplied.",
  "lesson": "9.3"
 },
 {
  "name": "Forward price",
  "tex": "F = S\\,e^{(r-q)T}",
  "says": "Today's price S plus interest at the rate r, less income at the rate q, until T.",
  "lesson": "9.4"
 },
 {
  "name": "Forward price with known payments",
  "tex": "F = \\Bigl(S - \\sum_i D_i e^{-r t_i}\\Bigr) e^{rT}",
  "says": "Take off the present value of the dividends that fall before T, then add interest.",
  "lesson": "9.4"
 },
 {
  "name": "Value of an old contract",
  "tex": "V = (F_{\\text{now}} - K)\\,e^{-r\\tau}",
  "says": "What the right and duty to buy at K is worth, when the forward price has moved and τ years are left.",
  "lesson": "9.4"
 },
 {
  "name": "A future adds up",
  "tex": "\\sum_{i=1}^{n}(G_i - G_{i-1}) = S_T - G_0",
  "says": "All daily payments together are the last level less the price at the start.",
  "lesson": "9.4"
 },
 {
  "name": "Payoffs",
  "tex": "C_T = \\max(S_T-K,\\,0), \\quad P_T = \\max(K-S_T,\\,0)",
  "says": "What the owner of a call and of a put receives at expiry T, with strike K.",
  "lesson": "9.5"
 },
 {
  "name": "Right, duty and put",
  "tex": "\\max(S_T-K,0) - \\max(K-S_T,0) = S_T - K",
  "says": "A call bought and a put sold is the same as the duty to buy at K.",
  "lesson": "9.5"
 },
 {
  "name": "The right is worth at least the duty",
  "tex": "\\mathbb{E}[\\max(X-K,0)] \\ge \\max(\\mathbb{E}[X]-K,\\,0)",
  "says": "The average of the payoff is never below the payoff of the average.",
  "lesson": "9.5"
 },
 {
  "name": "Moneyness in typical moves",
  "tex": "k = \\frac{\\log(K/F)}{\\sigma\\sqrt{T}}",
  "says": "How many typical moves the strike K lies above the forward price F. Negative if it lies below.",
  "lesson": "9.5"
 },
 {
  "name": "Cash at expiry",
  "tex": "\\text{cash} = n \\times \\text{size} \\times \\max(S_{\\text{final}} - K,\\,0)",
  "says": "For n index calls settled in cash. For puts the difference is the other way round.",
  "lesson": "9.5"
 },
 {
  "name": "Any payoff with corners",
  "tex": "g(S) = g(0) + m_0 S + \\sum_{i=1}^{n} (m_i - m_{i-1})\\max(S - K_i, 0)",
  "says": "For a continuous payoff made of straight pieces. The m are the slopes between the corners K. Each corner takes one strike.",
  "lesson": "9.6"
 },
 {
  "name": "Payoff of a straddle",
  "tex": "\\max(S_T-K,0) + \\max(K-S_T,0) = |S_T - K|",
  "says": "The buyer gains only if the move is larger than the price paid.",
  "lesson": "9.6"
 },
 {
  "name": "Price of a straddle, roughly",
  "tex": "\\text{straddle} \\approx 0.8\\; S\\,\\sigma\\sqrt{T}",
  "says": "For a strike at the current price, no interest, and a small σ√T, in the Black-Scholes model.",
  "lesson": "9.6"
 },
 {
  "name": "Put-call parity",
  "tex": "C - P = S_0 - K e^{-rT}",
  "says": "European options with the same strike and expiry on a share without dividends. No model of the share is needed.",
  "lesson": "9.7"
 },
 {
  "name": "Parity with the forward",
  "tex": "C - P = D\\,(F - K), \\qquad D = e^{-rT}",
  "says": "The same link when dividends are paid. European options with the same strike and expiry. F is the forward price for that day.",
  "lesson": "9.7"
 },
 {
  "name": "Bounds for a call",
  "tex": "\\max(S_0 - K e^{-rT},\\,0) \\le C \\le S_0",
  "says": "European call, no dividends.",
  "lesson": "9.7"
 },
 {
  "name": "Bounds for a put",
  "tex": "\\max(K e^{-rT} - S_0,\\,0) \\le P \\le K e^{-rT}",
  "says": "European put, no dividends.",
  "lesson": "9.7"
 },
 {
  "name": "Shape in the strike",
  "tex": "-D \\le \\frac{C(K_2)-C(K_1)}{K_2-K_1} \\le 0, \\qquad C(K-h) - 2\\,C(K) + C(K+h) \\ge 0",
  "says": "European calls with the same expiry. Their prices never rise with the strike, fall by at most D per point, and bend upwards.",
  "lesson": "9.7"
 },
 {
  "name": "Floating rate of a period, compounded in arrears",
  "tex": "1 + \\tau_i R_i = \\prod_{d}\\,(1 + \\delta_d\\, r_d)",
  "says": "Multiply the growth of all working days. Here r is the overnight rate of day d, and δ is the time until the next working day, in years.",
  "lesson": "9.8"
 },
 {
  "name": "Forward rate from discount factors",
  "tex": "1 + \\tau_i F_i = \\frac{D_{i-1}}{D_i}",
  "says": "The rate for period i that can be locked in today.",
  "lesson": "9.8"
 },
 {
  "name": "Swap rate",
  "tex": "S = \\frac{1 - D_n}{\\sum_i \\tau_i D_i} = \\frac{\\sum_i \\tau_i D_i\\, F_i}{\\sum_i \\tau_i D_i}",
  "says": "The fixed rate that makes a new swap worth zero, with one curve for everything.",
  "lesson": "9.8"
 },
 {
  "name": "Value for the side that pays fixed",
  "tex": "V = N\\bigl(1 - D_n - K A\\bigr) = N\\,(S - K)\\,A, \\qquad A = \\sum_i \\tau_i D_i",
  "says": "Right after a payment, with one curve, and with D, A and S taken from the curve of that day and the dates that are left.",
  "lesson": "9.8"
 },
 {
  "name": "Shares in the copy",
  "tex": "\\Delta = \\frac{V_u - V_d}{S_u - S_d}",
  "says": "One period, two outcomes. How much the claim moves for each unit the share moves.",
  "lesson": "10.1"
 },
 {
  "name": "Money in the copy",
  "tex": "B = e^{-rT}\\,(V_u - \\Delta S_u)",
  "says": "Negative means a loan.",
  "lesson": "10.1"
 },
 {
  "name": "Price by replication",
  "tex": "V_0 = \\Delta S_0 + B",
  "says": "Holds if there is no arbitrage. The real chances of the outcomes do not appear.",
  "lesson": "10.1"
 },
 {
  "name": "No arbitrage in one period",
  "tex": "S_d < S_0\\,e^{rT} < S_u",
  "says": "The bank must lie strictly between the two outcomes. Otherwise one of share and bank is never worse than the other, and sometimes better.",
  "lesson": "10.1"
 },
 {
  "name": "Risk-neutral weight of a rise",
  "tex": "q = \\frac{S_0 e^{rT} - S_d}{S_u - S_d}",
  "says": "One period, two outcomes, no dividends. It lies strictly between 0 and 1 exactly when there is no arbitrage.",
  "lesson": "10.2"
 },
 {
  "name": "Price as an average under Q",
  "tex": "V_0 = e^{-rT}\\,\\mathbb E^{\\mathbb Q}[V_T]",
  "says": "The same number as the cost of the copy.",
  "lesson": "10.2"
 },
 {
  "name": "Price as an average under P",
  "tex": "V_0 = e^{-rT}\\,\\mathbb E^{\\mathbb P}[L\\,V_T], \\qquad L = \\frac{q}{p} \\text{ or } \\frac{1-q}{1-p}",
  "says": "Real chances, corrected by a weight for each outcome. The weights average to 1 under P.",
  "lesson": "10.2"
 },
 {
  "name": "One step back in a tree",
  "tex": "V_k(S) = e^{-r\\Delta t}\\bigl(q\\,V_{k+1}(uS) + (1-q)\\,V_{k+1}(dS)\\bigr)",
  "says": "Start with the payoff at the last step. European claims.",
  "lesson": "10.3"
 },
 {
  "name": "Weight of an up move",
  "tex": "q = \\frac{e^{r\\Delta t} - d}{u - d}",
  "says": "Under Q, the same at every node if u, d and r are. The growth of the bank in one step must lie strictly between d and u.",
  "lesson": "10.3"
 },
 {
  "name": "Shares to hold at a node",
  "tex": "\\Delta_k(S) = \\frac{V_{k+1}(uS) - V_{k+1}(dS)}{(u-d)\\,S}",
  "says": "From this node until the next step.",
  "lesson": "10.3"
 },
 {
  "name": "A common choice of moves",
  "tex": "u = e^{\\sigma\\sqrt{\\Delta t}}, \\qquad d = 1/u",
  "says": "Fits the volatility of the share. Works if √Δt < σ/|r|.",
  "lesson": "10.3"
 },
 {
  "name": "Price in one go",
  "tex": "V_0 = e^{-rT}\\sum_{j=0}^{n}\\binom nj q^j(1-q)^{n-j}\\,g\\bigl(S_0u^jd^{\\,n-j}\\bigr)",
  "says": "Only for claims that depend on the last price alone.",
  "lesson": "10.3"
 },
 {
  "name": "First fundamental theorem",
  "tex": "\\text{no arbitrage} \\iff \\text{some } \\mathbb Q \\text{ with } S_0^i = e^{-rT}\\,\\mathbb E^{\\mathbb Q}[S_T^i]",
  "says": "Finitely many outcomes. Q gives every possible outcome a weight above zero, and one Q must fit all traded instruments i.",
  "lesson": "10.4"
 },
 {
  "name": "Second fundamental theorem",
  "tex": "\\text{complete} \\iff \\text{exactly one } \\mathbb Q",
  "says": "In a market without arbitrage. Complete means that every claim has a copy.",
  "lesson": "10.4"
 },
 {
  "name": "Test for completeness",
  "tex": "\\text{independent instruments} = \\text{number of outcomes}",
  "says": "One period, with the bank counted as an instrument. Over many steps, compare them at each node with its number of branches.",
  "lesson": "10.4"
 },
 {
  "name": "Range of prices",
  "tex": "\\Bigl(\\inf_{\\mathbb Q} e^{-rT}\\,\\mathbb E^{\\mathbb Q}[V],\\ \\sup_{\\mathbb Q} e^{-rT}\\,\\mathbb E^{\\mathbb Q}[V]\\Bigr)",
  "says": "For a claim without a copy. The ends do not belong to it. For a claim with a copy it shrinks to one price.",
  "lesson": "10.4"
 },
 {
  "name": "American option, one step back",
  "tex": "V_k(S) = \\max\\Bigl(g(S),\\ e^{-r\\Delta t}\\bigl(q\\,V_{k+1}(uS) + (1-q)\\,V_{k+1}(dS)\\bigr)\\Bigr)",
  "says": "The larger of using it now and waiting. Start with the payoff g on the last day.",
  "lesson": "10.5"
 },
 {
  "name": "The best stopping time",
  "tex": "V_0 = \\max_\\tau\\ \\mathbb E^{\\mathbb Q}\\bigl[e^{-r\\tau\\Delta t}\\,g(S_\\tau)\\bigr]",
  "says": "Over all stopping times τ up to the last step. The first time at which V equals the payoff is a best one.",
  "lesson": "10.5"
 },
 {
  "name": "Why a call waits",
  "tex": "C \\ge S - Ke^{-r(T-t)} \\ge S - K",
  "says": "Before the last day, for a share that pays no dividend and an interest rate that is not negative. No model is needed.",
  "lesson": "10.5"
 },
 {
  "name": "Parity for American options",
  "tex": "S - K \\le C - P \\le S - Ke^{-rT}",
  "says": "No dividends, and r not negative. For European options the right side is an equation.",
  "lesson": "10.5"
 },
 {
  "name": "From the tree to the lognormal",
  "tex": "\\log u_n, \\log d_n \\to 0, \\quad n\\,q_n(1-q_n)\\Bigl(\\log\\frac{u_n}{d_n}\\Bigr)^2 \\to \\sigma^2T",
  "says": "The two conditions on the moves, with q the weight that makes the share grow like the bank. Then log Sₙ becomes normal with variance σ²T, and tree prices converge.",
  "lesson": "10.6"
 },
 {
  "name": "Price of a call in the limit",
  "tex": "C = S_0N(d_1) - Ke^{-rT}N(d_2), \\quad d_{1,2} = \\frac{\\log\\frac{S_0}{K} + (r \\pm \\frac{\\sigma^2}{2})T}{\\sigma\\sqrt T}",
  "says": "The limit of the tree price for a European call without dividends. d₁ takes the plus sign.",
  "lesson": "10.6"
 },
 {
  "name": "Two trees combined",
  "tex": "2P_{2n} - P_n",
  "says": "Removes an error of the form c/n. Only if the error really has this form, so smooth the payoff first.",
  "lesson": "10.6"
 },
 {
  "name": "The Black-Scholes model",
  "tex": "dS_t = \\mu S_t\\,dt + \\sigma S_t\\,dB_t, \\qquad dM_t = r M_t\\,dt",
  "says": "The share S under the real-world probabilities P, and the bank M. Growth μ, volatility σ and rate r are constants.",
  "lesson": "11.1"
 },
 {
  "name": "Log returns in the model",
  "tex": "\\log\\frac{S_t}{S_s} \\sim \\mathcal N\\Bigl((\\mu - \\tfrac12\\sigma^2)(t-s),\\ \\sigma^2(t-s)\\Bigr)",
  "says": "Normal under P, and independent of everything up to time s.",
  "lesson": "11.1"
 },
 {
  "name": "How well history shows the growth rate",
  "tex": "\\operatorname{sd}(\\hat\\mu) = \\frac{\\sigma}{\\sqrt T}",
  "says": "T is the length of the history in years. More frequent prices do not help.",
  "lesson": "11.1"
 },
 {
  "name": "Volatility that changes in a known way",
  "tex": "\\bar\\sigma^2 = \\frac1T\\int_0^T \\sigma(t)^2\\,dt",
  "says": "Average the variances. The final price then has the same distribution as with the constant volatility σ̄.",
  "lesson": "11.1"
 },
 {
  "name": "Self-financing",
  "tex": "d\\Pi_t = \\varphi_t\\,dS_t + \\psi_t\\,dM_t, \\qquad \\Pi_t = \\varphi_tS_t + \\psi_tM_t",
  "says": "φ shares and ψ units of the bank account. The value changes only through prices, not through swaps.",
  "lesson": "11.2"
 },
 {
  "name": "The Black-Scholes equation",
  "tex": "\\frac{\\partial V}{\\partial t} + \\tfrac12\\sigma^2S^2\\frac{\\partial^2V}{\\partial S^2} + rS\\frac{\\partial V}{\\partial S} - rV = 0",
  "says": "For S > 0 and before expiry T, in the model of lesson 11.1. The payoff sets the values at T.",
  "lesson": "11.2"
 },
 {
  "name": "A hedged buyer's day",
  "tex": "\\tfrac12\\,\\Gamma S^2\\Bigl[\\Bigl(\\frac{\\Delta S}{S}\\Bigr)^2 - \\sigma^2\\,\\Delta t\\Bigr]",
  "says": "To second order. Zero when the share moves by one standard deviation, σ√Δt.",
  "lesson": "11.2"
 },
 {
  "name": "The weight of a path",
  "tex": "\\frac{d\\mathbb Q}{d\\mathbb P} = e^{-\\theta B_T - \\frac12\\theta^2T}, \\qquad \\theta = \\frac{\\mu - r}{\\sigma}",
  "says": "B is a Brownian motion under P. With these weights B_t + θt is one, and the share grows at r on average.",
  "lesson": "11.3"
 },
 {
  "name": "The price as an average",
  "tex": "V_0 = e^{-rT}\\,\\mathbb E^{\\mathbb Q}[g(S_T)]",
  "says": "For a payoff g that grows at most like a straight line, in the model of lesson 11.1.",
  "lesson": "11.3"
 },
 {
  "name": "The Black-Scholes formula",
  "tex": "C = S\\,N(d_1) - Ke^{-rT}N(d_2), \\quad d_{1,2} = \\frac{\\log(S/K) + (r \\pm \\frac12\\sigma^2)T}{\\sigma\\sqrt T}",
  "says": "A European call without dividends. N is the standard normal distribution function, and d₁ takes the plus sign.",
  "lesson": "11.3"
 },
 {
  "name": "From price to heat",
  "tex": "u(y,\\tau) = e^{r\\tau}\\,V(S,\\,T-\\tau), \\qquad y = \\log S + (r - \\tfrac12\\sigma^2)\\tau",
  "says": "τ is the time left. V solves the Black-Scholes equation exactly when u solves the heat equation.",
  "lesson": "11.4"
 },
 {
  "name": "Heat equation of an option",
  "tex": "\\frac{\\partial u}{\\partial\\tau} = \\frac12\\sigma^2\\,\\frac{\\partial^2u}{\\partial y^2}, \\qquad u(y,0) = g(e^y)",
  "says": "The payoff is the starting temperature. For constant rate and volatility.",
  "lesson": "11.4"
 },
 {
  "name": "Its solution, as a price",
  "tex": "V = e^{-r\\tau}\\,\\mathbb E\\bigl[g\\bigl(S\\,e^{(r-\\sigma^2/2)\\tau + \\sigma\\sqrt\\tau Z}\\bigr)\\bigr]",
  "says": "The same average as under Q in lesson 11.3. Z is standard normal.",
  "lesson": "11.4"
 },
 {
  "name": "The second number",
  "tex": "N(d_2) = \\mathbb Q(S_T > K)",
  "says": "The part of the futures under Q in which the call pays. Not the real chance.",
  "lesson": "11.5"
 },
 {
  "name": "The first number",
  "tex": "N(d_1) = \\frac{\\mathbb E^{\\mathbb Q}[S_T\\,\\mathbf 1\\{S_T > K\\}]}{\\mathbb E^{\\mathbb Q}[S_T]} = \\frac{\\partial C}{\\partial S}",
  "says": "The same futures, each counted by its share price. It is the delta, the number of shares in the hedge. No dividends.",
  "lesson": "11.5"
 },
 {
  "name": "Average share price where the call pays",
  "tex": "\\mathbb E^{\\mathbb Q}[S_T \\mid S_T > K] = S\\,e^{rT}\\,\\frac{N(d_1)}{N(d_2)}",
  "says": "119.63 for the call of this module.",
  "lesson": "11.5"
 },
 {
  "name": "Call at the money, by heart",
  "tex": "C \\approx 0.4\\,S\\,\\sigma\\sqrt T",
  "says": "If the strike is the forward price S·exp(rT), and σ√T is small.",
  "lesson": "11.5"
 },
 {
  "name": "The forward price of each market",
  "tex": "F = S\\,e^{(r-q)T}",
  "says": "q is 0 for a share without dividends, the dividend yield of an index, or the interest rate abroad for a currency. For an option on a future, F is the quoted price itself.",
  "lesson": "11.6"
 },
 {
  "name": "Black-76",
  "tex": "\\begin{aligned}C &= D\\,\\bigl[F\\,N(d_1) - K\\,N(d_2)\\bigr] \\\\ P &= D\\,\\bigl[K\\,N(-d_2) - F\\,N(-d_1)\\bigr] \\\\ d_{1,2} &= \\frac{\\log(F/K) \\pm \\tfrac12\\sigma^2T}{\\sigma\\sqrt T}\\end{aligned}",
  "says": "For exercise at expiry only, known interest rates, and a forward price that moves in percent with a known volatility. D is the discount factor.",
  "lesson": "11.6"
 },
 {
  "name": "Bachelier",
  "tex": "\\begin{aligned}C &= D\\,\\bigl[(F-K)\\,N(d) + s\\,\\varphi(d)\\bigr] \\\\ s &= \\sigma_N\\sqrt T, \\qquad d = \\frac{F-K}{s}\\end{aligned}",
  "says": "The forward price moves in points, σ_N of them per square root of a year. F and K may be negative.",
  "lesson": "11.6"
 },
 {
  "name": "The same hedge in two instruments",
  "tex": "\\text{futures} = \\text{shares}\\times e^{-(r-q)T}",
  "says": "A future of the same expiry gains e^{(r−q)T} for each point of the index, if the rates stay where they are.",
  "lesson": "11.6"
 },
 {
  "name": "Points and percent",
  "tex": "\\sigma_N \\approx F\\,\\sigma\\Bigl(1 - \\frac{\\sigma^2T}{24}\\Bigr)",
  "says": "Gives both models the same price for a strike at the forward price, if σ√T is small.",
  "lesson": "11.6"
 },
 {
  "name": "Price in any unit",
  "tex": "V_0 = U_0\\,\\mathbb E^{U}\\Bigl[\\frac{H}{U_T}\\Bigr]",
  "says": "H is the payment at T, U the numéraire. Every U gives the same price, if each average uses the weights that belong to its U.",
  "lesson": "11.7"
 },
 {
  "name": "Weights for a new unit",
  "tex": "\\frac{d\\mathbb Q^{U}}{d\\mathbb Q} = \\frac{U_T/U_0}{M_T/M_0}",
  "says": "M is the old unit (for Q, money in the bank), U the new one. A future counts more if U has done better there than M.",
  "lesson": "11.7"
 },
 {
  "name": "Growth under the measure of B",
  "tex": "r + \\rho\\,\\sigma_A\\sigma_B \\ \\text{ for } A, \\qquad r + \\sigma_B^2 \\ \\text{ for } B",
  "says": "Constant volatilities, no dividends. The ratio A/B then has no trend.",
  "lesson": "11.7"
 },
 {
  "name": "Volatility of a ratio",
  "tex": "\\sigma^2 = \\sigma_A^2 + \\sigma_B^2 - 2\\rho\\,\\sigma_A\\sigma_B",
  "says": "The same for A/B and B/A, and under all of these measures.",
  "lesson": "11.7"
 },
 {
  "name": "Margrabe's formula",
  "tex": "\\begin{aligned} V &= A\\,N(d_1) - B\\,N(d_2), \\\\ d_{1,2} &= \\frac{\\ln(A/B) \\pm \\frac12\\sigma^2T}{\\sigma\\sqrt T} \\end{aligned}",
  "says": "The right to give B and get A at T. Both without dividends, σ the constant volatility of the ratio. No interest rate.",
  "lesson": "11.7"
 },
 {
  "name": "Forward measure",
  "tex": "V_0 = D(0,T)\\;\\mathbb E^{T}[H]",
  "says": "D(0,T) is today's price of a bond that pays 1 at T. It holds also when the interest rate moves at random.",
  "lesson": "11.7"
 },
 {
  "name": "The seller's ledger",
  "tex": "\\frac{E_T}{M_T} = \\int_0^T\\!\\frac{1}{M_t}\\Bigl[\\tfrac12S^2\\Gamma(\\sigma^2-\\sigma_t^2) + (r_t-r)(V-S\\Delta)\\Bigr]dt - \\sum_{\\text{jumps}}\\frac{G}{M}",
  "says": "What is left in the account of a hedged seller, path by path. The growth of the share is not in it.",
  "lesson": "11.8"
 },
 {
  "name": "Gap at a jump from S to S'",
  "tex": "G = V(S') - V(S) - \\Delta(S)\\,(S'-S)",
  "says": "Never negative for a call or a put. A hedged seller loses at every jump, up or down.",
  "lesson": "11.8"
 },
 {
  "name": "Break-even volatility",
  "tex": "\\sigma_{\\text{imp}}^2 = \\frac{\\mathbb E^{\\mathbb Q}\\int_0^T e^{-rt}S_t^2\\Gamma_t\\,\\sigma_t^2\\,dt}{\\mathbb E^{\\mathbb Q}\\int_0^T e^{-rt}S_t^2\\Gamma_t\\,dt}",
  "says": "Without jumps, the quoted variance is an average of the variances to come. The gamma sets the weights.",
  "lesson": "11.8"
 },
 {
  "name": "Delta",
  "tex": "\\Delta_{\\text{call}} = N(d_1), \\qquad \\Delta_{\\text{put}} = N(d_1) - 1",
  "says": "The slope of the value in the share price, and the shares in the copy. Black-Scholes, no dividends.",
  "lesson": "12.1"
 },
 {
  "name": "Gamma",
  "tex": "\\Gamma = \\frac{\\varphi(d_1)}{S\\sigma\\sqrt\\tau}",
  "says": "How many shares the copy changes by when the price moves by 1. The same for call and put. τ is the time left.",
  "lesson": "12.1"
 },
 {
  "name": "Gamma at the strike",
  "tex": "\\Gamma \\approx \\frac{0.4}{S\\sigma\\sqrt\\tau} \\quad (S = K,\\ \\tau \\to 0)",
  "says": "It grows without limit as expiry comes closer. Away from the strike it goes to zero.",
  "lesson": "12.1"
 },
 {
  "name": "Area under the gamma",
  "tex": "\\int_0^\\infty \\Gamma\\,dS = 1",
  "says": "Without dividends, because the delta of a call then climbs from 0 to 1. A narrower hill must be a higher one.",
  "lesson": "12.1"
 },
 {
  "name": "A whole book",
  "tex": "\\Delta_{\\text{book}} = \\sum_i n_i\\Delta_i, \\qquad \\Gamma_{\\text{book}} = \\sum_i n_i\\Gamma_i",
  "says": "Sold contracts count as negative. Shares have delta 1 and gamma 0.",
  "lesson": "12.1"
 },
 {
  "name": "Theta in two parts",
  "tex": "\\Theta = -\\tfrac12\\sigma^2S^2\\Gamma + r\\,(V - S\\Delta)",
  "says": "The rent for the bend, plus the interest on the money in the copy. The Black-Scholes equation, solved for theta.",
  "lesson": "12.2"
 },
 {
  "name": "Theta of a call and a put",
  "tex": "\\begin{aligned} \\Theta_{\\text{call}} &= -\\frac{S\\varphi(d_1)\\sigma}{2\\sqrt\\tau} - rKe^{-r\\tau}N(d_2) \\\\ \\Theta_{\\text{put}} &= -\\frac{S\\varphi(d_1)\\sigma}{2\\sqrt\\tau} + rKe^{-r\\tau}N(-d_2) \\end{aligned}",
  "says": "Per year, without dividends. Divide by 252 for a trading day.",
  "lesson": "12.2"
 },
 {
  "name": "One day of a hedged owner",
  "tex": "\\tfrac12\\Gamma S^2\\Bigl[\\Bigl(\\frac{\\Delta S}{S}\\Bigr)^2 - \\sigma^2\\Delta t\\Bigr]",
  "says": "Interest on the cash included. σ is the volatility in the price, and the seller has the opposite.",
  "lesson": "12.2"
 },
 {
  "name": "Break-even move",
  "tex": "\\Bigl|\\frac{\\Delta S}{S}\\Bigr| = \\sigma\\sqrt{\\Delta t}",
  "says": "1.26% a day for 20%. The same for every option with that volatility, as long as expiry is not near.",
  "lesson": "12.2"
 },
 {
  "name": "Vega from the bend",
  "tex": "\\mathcal V = \\frac{\\partial V}{\\partial\\sigma} = \\sigma\\,\\tau\\,S^2\\,\\Gamma",
  "says": "European claims, one constant volatility, no dividends. Also right with a constant dividend yield, if Γ is the gamma with that yield.",
  "lesson": "12.3"
 },
 {
  "name": "Vega of a call or a put",
  "tex": "\\mathcal V = S\\,\\varphi(d_1)\\sqrt\\tau",
  "says": "Without dividends. At the strike about 0.004·S·√τ for one point of volatility.",
  "lesson": "12.3"
 },
 {
  "name": "Rho from the copy",
  "tex": "\\rho = \\frac{\\partial V}{\\partial r} = \\tau\\,(S\\Delta - V)",
  "says": "The time left times what the copy owes the bank. Positive for a call, negative for a put. The share price is held fixed.",
  "lesson": "12.3"
 },
 {
  "name": "Three Greeks on one line",
  "tex": "\\Theta = -\\frac{1}{\\tau}\\Bigl(\\tfrac12\\,\\sigma\\,\\mathcal V + r\\,\\rho\\Bigr)",
  "says": "Theta is what vega and rho lose because less time is left.",
  "lesson": "12.3"
 },
 {
  "name": "Vanna",
  "tex": "\\frac{\\partial\\Delta}{\\partial\\sigma} = \\frac{\\partial\\mathcal V}{\\partial S} = -\\frac{\\varphi(d_1)\\,d_2}{\\sigma}",
  "says": "Call or put, no dividends, τ > 0. Positive for strikes above the forward price, negative below (nearly).",
  "lesson": "12.4"
 },
 {
  "name": "Volga",
  "tex": "\\frac{\\partial\\mathcal V}{\\partial\\sigma} = \\mathcal V\\,\\frac{d_1d_2}{\\sigma}",
  "says": "Nearly zero at the strike, positive on both sides of it.",
  "lesson": "12.4"
 },
 {
  "name": "Charm",
  "tex": "\\frac{\\partial\\Delta}{\\partial t} = \\varphi(d_1)\\Bigl(\\frac{d_2}{2\\tau} - \\frac{r}{\\sigma\\sqrt\\tau}\\Bigr)",
  "says": "Per year. Without interest it is −σ/(2τ) times vanna: less time works like less volatility.",
  "lesson": "12.4"
 },
 {
  "name": "A day, to second order",
  "tex": "\\begin{aligned} dV \\approx{}& \\Delta\\,dS + \\mathcal V\\,d\\sigma + \\Theta\\,dt \\\\ &+ \\tfrac12\\Gamma\\,dS^2 + \\text{Vanna}\\,dS\\,d\\sigma \\\\ &+ \\tfrac12\\text{Volga}\\,d\\sigma^2 \\end{aligned}",
  "says": "The parts with time in second order (charm among them) are small over a day, and large over a weekend near expiry.",
  "lesson": "12.4"
 },
 {
  "name": "The hedge that varies least",
  "tex": "h = \\Delta + b\\,\\mathcal V",
  "says": "If the volatility moves by b·dS on average, and the rest has no correlation with the share.",
  "lesson": "12.4"
 },
 {
  "name": "Error of one step",
  "tex": "e = \\tfrac12\\,\\Gamma S^2\\sigma^2\\Delta t\\,(1 - Z^2)",
  "says": "For the seller, main term. Z is the move of the share in units of its standard deviation. Average 0.",
  "lesson": "12.5"
 },
 {
  "name": "Hedging error of n steps",
  "tex": "\\operatorname{SD} \\approx \\sqrt{\\frac{\\pi}{4}}\\;\\frac{\\sigma\\,\\mathcal V}{\\sqrt n}",
  "says": "Leading term for many dates and a strike near the forward price, with a constant volatility that is known, and without fees. For another strike the constant is different, the root of n stays.",
  "lesson": "12.5"
 },
 {
  "name": "Average fees of n steps",
  "tex": "c\\,\\sqrt{\\frac2\\pi}\\;\\mathcal V\\,\\sqrt{\\frac nT}",
  "says": "A fee c on each amount traded, without the first purchase. European options with one sign of gamma.",
  "lesson": "12.5"
 },
 {
  "name": "Best number of trades",
  "tex": "n^* \\approx 1.11\\,k\\,\\frac{\\sigma\\sqrt T}{c}",
  "says": "For a strike near the forward price, for the smallest sum of average fees and k standard deviations of the error.",
  "lesson": "12.5"
 },
 {
  "name": "Hedged at the implied volatility",
  "tex": "\\Pi_T = \\int_0^T e^{r(T-t)}\\,\\tfrac12 S_t^2\\,\\Gamma_i(S_t,t)\\,\\bigl(\\sigma_t^2 - \\sigma_i^2\\bigr)\\,dt",
  "says": "Result at expiry of an owner who paid the price at σᵢ and hedges with it at every moment. No jumps, no fees, no dividends, constant rate.",
  "lesson": "12.6"
 },
 {
  "name": "Hedged at another volatility",
  "tex": "\\begin{aligned} e^{-rT}\\,\\Pi_T &= V_h - V_i \\\\ &+ \\int_0^T e^{-rt}\\,\\tfrac12 S_t^2\\,\\Gamma_h\\,\\bigl(\\sigma_t^2 - \\sigma_h^2\\bigr)\\,dt \\end{aligned}",
  "says": "Paid at σᵢ, hedged with σₕ. If σₕ is the constant volatility that the share really has, the integral is 0.",
  "lesson": "12.6"
 },
 {
  "name": "A jump, for the hedged owner",
  "tex": "V(S+J) - V(S) - \\Delta\\,J",
  "says": "Never negative for a call or a put. Use it in place of the half square.",
  "lesson": "12.6"
 },
 {
  "name": "Rule of thumb",
  "tex": "e^{-rT}\\,\\Pi_T \\approx \\mathcal V\\,\\bigl(\\sigma_{\\text{real}} - \\sigma_i\\bigr)",
  "says": "Only an average, for a small gap, a constant real volatility and a share that grows with the rate r. A single path can be far away.",
  "lesson": "12.6"
 },
 {
  "name": "Greeks add up",
  "tex": "V = \\sum_i n_iV_i \\;\\Rightarrow\\; \\frac{\\partial V}{\\partial x} = \\sum_i n_i\\frac{\\partial V_i}{\\partial x}",
  "says": "For any input x that is the same for all positions. The volatility of different expiries is not one input.",
  "lesson": "12.7"
 },
 {
  "name": "Quotes that move apart",
  "tex": "\\Bigl\\lvert\\sum_j\\mathcal V_j\\,\\delta_j\\Bigr\\rvert \\le m\\sum_j\\lvert\\mathcal V_j\\rvert",
  "says": "If each bucket's volatility moves by at most m. Also for a total vega of zero.",
  "lesson": "12.7"
 },
 {
  "name": "Netting never adds risk",
  "tex": "\\max_s\\sum_iL_i(s) \\le \\sum_i\\max_sL_i(s)",
  "says": "The worst loss of the book in a table is at most the sum of the worst losses of its parts.",
  "lesson": "12.7"
 },
 {
  "name": "Hedge in this order",
  "tex": "\\begin{aligned} n_1\\Gamma_1 + n_2\\Gamma_2 &= -\\Gamma \\\\ n_1\\mathcal V_1 + n_2\\mathcal V_2 &= -\\mathcal V \\\\ \\text{shares} &= -(\\Delta + n_1\\Delta_1 + n_2\\Delta_2) \\end{aligned}",
  "says": "Two options for gamma and vega first, shares last. Shares have a delta and nothing else.",
  "lesson": "12.7"
 },
 {
  "name": "Digital from calls",
  "tex": "D(K) = -\\frac{\\partial C}{\\partial K} \\approx \\frac{C(K-h) - C(K)}{h}",
  "says": "Pays 1 above K. No model is needed, only prices of calls and no weight exactly on K.",
  "lesson": "13.1"
 },
 {
  "name": "Digital in the Black-Scholes model",
  "tex": "D = e^{-r\\tau}N(d_2), \\qquad \\Delta = \\frac{e^{-r\\tau}\\varphi(d_2)}{S\\sigma\\sqrt\\tau}, \\qquad \\Gamma = -\\frac{d_1\\,\\Delta}{S\\sigma\\sqrt\\tau}",
  "says": "One volatility, no dividends. At the strike the delta grows like one over the root of the time left.",
  "lesson": "13.1"
 },
 {
  "name": "What a cover of width h costs extra",
  "tex": "\\frac{C(K-h)-C(K)}{h} - D \\approx \\frac h2\\,e^{-rT}f(K)",
  "says": "f is the pricing density of the final price. Half of the chance to end on the ramp.",
  "lesson": "13.1"
 },
 {
  "name": "Digital with a smile",
  "tex": "D = e^{-rT}N(d_2) - \\mathcal V\\,\\frac{\\partial\\sigma}{\\partial K}",
  "says": "The vega at the strike times the slope of the smile. A falling smile makes a digital call dearer.",
  "lesson": "13.1"
 },
 {
  "name": "In-out parity",
  "tex": "V_{\\text{out}} + V_{\\text{in}} = V_{\\text{ordinary}}",
  "says": "Same payoff, same barrier, same way of looking, exercise only at expiry, and no payment at the touch. No model is needed.",
  "lesson": "13.2"
 },
 {
  "name": "Price behind a barrier",
  "tex": "V_{\\text{out}}(S) = V(S) - \\Bigl(\\frac SH\\Bigr)^{\\alpha}\\,V\\Bigl(\\frac{H^2}{S}\\Bigr), \\qquad \\alpha = 1 - \\frac{2(r-q)}{\\sigma^2}",
  "says": "V is the price without a barrier of a payoff that is zero beyond H. Constant r, q and σ, no jumps, and somebody watches all the time.",
  "lesson": "13.2"
 },
 {
  "name": "Chance of a touch with a trend",
  "tex": "\\mathbb Q(\\text{touch } H) = N\\Bigl(\\frac{m-\\nu T}{\\sigma\\sqrt T}\\Bigr) + e^{2\\nu m/\\sigma^2}\\,N\\Bigl(\\frac{m+\\nu T}{\\sigma\\sqrt T}\\Bigr)",
  "says": "For H below S, with m = log(H/S) and ν = r − q − σ²/2. Below at the end, plus touched and back.",
  "lesson": "13.2"
 },
 {
  "name": "Two legs for a knock-out on a futures price",
  "tex": "C(K) - \\frac KH\\,P\\Bigl(\\frac{H^2}{K}\\Bigr)",
  "says": "Worth zero whenever the futures price is at H. For H ≤ K, a price without a trend under Q, one volatility and no jumps.",
  "lesson": "13.2"
 },
 {
  "name": "Spread of an average of logs",
  "tex": "\\operatorname{Var}(\\log G) = \\frac{\\sigma^2}{n^2}\\sum_{i,j}\\min(t_i, t_j)",
  "says": "G is the geometric average of the prices on n dates. For even dates up to T and many of them, this comes close to σ²T/3.",
  "lesson": "13.3"
 },
 {
  "name": "Two bounds",
  "tex": "C_G \\;\\le\\; C_A \\;\\le\\; C_G + D\\bigl(\\mathbb E[A] - \\mathbb E[G]\\bigr)",
  "says": "The call on the arithmetic average A lies just above the call on the geometric average G. True in every model, same dates and strike.",
  "lesson": "13.3"
 },
 {
  "name": "Price of the geometric call",
  "tex": "C_G = D\\,\\bigl(\\bar F\\,N(d_+) - K\\,N(d_-)\\bigr), \\qquad d_\\pm = \\frac{\\log(\\bar F/K)}{\\sigma_G} \\pm \\frac{\\sigma_G}{2}",
  "says": "With F̄ the average of G under Q and σ_G the spread of log G. For constant rate and volatility.",
  "lesson": "13.3"
 },
 {
  "name": "Average over the last stretch",
  "tex": "\\text{time that counts} = T - \\tfrac23 w",
  "says": "Averaging over every moment of the last stretch w leaves the variance of an option that lives T − 2w/3. Constant volatility, logs of prices.",
  "lesson": "13.3"
 },
 {
  "name": "The right to buy at the lowest price",
  "tex": "V = S - e^{-rT}\\,\\mathbb E^{\\mathbb Q}\\Bigl[\\min_{t \\le T} S_t\\Bigr]",
  "says": "No dividends. The average of the minimum is S less the chances of a touch, added up over all levels below S.",
  "lesson": "13.4"
 },
 {
  "name": "Two options in one",
  "tex": "\\mathbb E\\bigl[X_T - \\min_{t\\le T} X_t\\bigr] = 2\\,\\mathbb E\\bigl[\\max(X_T - X_0, 0)\\bigr]",
  "says": "For a price X that is a Brownian motion without a trend: hindsight is worth two ordinary options at the money.",
  "lesson": "13.4"
 },
 {
  "name": "Option that starts later",
  "tex": "V = S\\,\\mathbb E^{S}\\bigl[c_{t_1}(k)\\bigr]",
  "says": "c is the price on day t₁ of a call with strike k, per unit of the share. The average is under the share measure. No dividends.",
  "lesson": "13.4"
 },
 {
  "name": "One piece of a ratchet",
  "tex": "\\min\\bigl(\\max(R, 0), c\\bigr) = \\max(R, 0) - \\max(R - c, 0)",
  "says": "The rise R of one period, never below 0 and never above the cap c, is a call spread that starts later.",
  "lesson": "13.4"
 },
 {
  "name": "The American option in one line",
  "tex": "\\min\\bigl(V - g,\\ -\\mathcal L V\\bigr) = 0, \\qquad V(S,T) = g(S)",
  "says": "Value at least the payoff, waiting never a gain on average, and at each point one of the two holds with equality.",
  "lesson": "13.5"
 },
 {
  "name": "Where the line ends",
  "tex": "b(T-) = \\min\\Bigl(K,\\ \\frac{rK}{q}\\Bigr) \\ \\text{(put)}, \\qquad \\max\\Bigl(K,\\ \\frac{rK}{q}\\Bigr) \\ \\text{(call)}",
  "says": "With r > 0 and dividend yield q. Without dividends: the strike for a put, and no line at all for a call.",
  "lesson": "13.5"
 },
 {
  "name": "Early exercise premium of a put",
  "tex": "P^{\\text{am}} - P^{\\text{eu}} = \\mathbb E^{\\mathbb Q}\\int_0^T e^{-ru}(rK - qS_u)\\,\\mathbf 1\\{S_u < b(u)\\}\\,du",
  "says": "Interest on the strike, less dividends, collected while the share is below the line.",
  "lesson": "13.5"
 },
 {
  "name": "Option on a mix",
  "tex": "V_{\\text{basket}} \\;\\le\\; w_1C_1 + w_2C_2",
  "says": "One call on the mix w₁S₁ + w₂S₂ with strike w₁K₁ + w₂K₂ costs at most the calls on the parts. Weights above zero, every model.",
  "lesson": "13.6"
 },
 {
  "name": "Which way correlation counts",
  "tex": "\\operatorname{sign}\\frac{\\partial V}{\\partial\\rho} = \\operatorname{sign}(ab)",
  "says": "For the payoff max(aS₁ + bS₂ − K, 0) on two shares with constant volatilities. Sums gain from correlation, differences lose. If the sign of aS₁ + bS₂ − K is certain, there is no effect.",
  "lesson": "13.6"
 },
 {
  "name": "Growth of a foreign share at a fixed rate",
  "tex": "r_f - \\rho\\,\\sigma_S\\sigma_X",
  "says": "Under the pricing measure at home. X is the home price of foreign money, ρ the correlation of S and X. Constant volatilities, no dividends.",
  "lesson": "13.6"
 },
 {
  "name": "Quanto forward",
  "tex": "F_{\\text{quanto}} = S\\,e^{(r_f - \\rho\\sigma_S\\sigma_X)T}",
  "says": "The fair fixed price at home, in home money, for one foreign share price paid out at the rate 1.",
  "lesson": "13.6"
 },
 {
  "name": "Realised volatility",
  "tex": "\\hat\\sigma = \\sqrt{\\frac{252}{n}\\sum_{i=1}^{n} r_i^2}",
  "says": "From n daily log returns. No average is subtracted, and 252 trading days make a year.",
  "lesson": "14.1"
 },
 {
  "name": "Its typical error",
  "tex": "\\operatorname{SE}(\\hat\\sigma) \\approx \\frac{\\sigma}{2}\\sqrt{\\frac{\\kappa-1}{n}}",
  "says": "κ is the kurtosis of the daily returns, 3 for a bell curve. For independent returns with one distribution, mean 0 and a finite fourth moment, and large n.",
  "lesson": "14.1"
 },
 {
  "name": "Implied volatility",
  "tex": "V^{\\text{BS}}(\\sigma_{\\text{imp}}) = \\text{market price}",
  "says": "The one volatility at which the Black-Scholes price of this contract equals its market price.",
  "lesson": "14.1"
 },
 {
  "name": "Implied volatility when volatility is known",
  "tex": "\\sigma_{\\text{imp}}^2 = \\frac1T\\int_0^T \\sigma(t)^2\\,dt",
  "says": "Only if the volatility is known in advance and the price does not jump. Then it is the same at every strike.",
  "lesson": "14.1"
 },
 {
  "name": "Where a gap comes from",
  "tex": "\\begin{aligned}\\sigma_{\\text{imp}}^2 - \\hat\\sigma^2 = {}&\\bigl(\\sigma_{\\text{imp}}^2 - \\mathbb E^{\\mathbb Q}[\\hat\\sigma^2]\\bigr) \\\\ &+ \\bigl(\\mathbb E^{\\mathbb Q}[\\hat\\sigma^2] - \\mathbb E^{\\mathbb P}[\\hat\\sigma^2]\\bigr) \\\\ &+ \\bigl(\\mathbb E^{\\mathbb P}[\\hat\\sigma^2] - \\hat\\sigma^2\\bigr)\\end{aligned}",
  "says": "One strike is not the whole average, pricing is not forecasting, and what comes is not what was expected. The last part has mean 0 under P.",
  "lesson": "14.1"
 },
 {
  "name": "At the forward, with random volatility",
  "tex": "\\sigma_{\\text{imp}} \\le \\mathbb E^{\\mathbb Q}\\bigl[\\sqrt{\\bar V}\\bigr] \\le \\sqrt{\\mathbb E^{\\mathbb Q}[\\bar V]}, \\qquad \\bar V = \\frac1T\\int_0^T\\sigma_t^2\\,dt",
  "says": "For a strike at the forward price, no jumps, and a volatility that is independent of the moves of the price under Q.",
  "lesson": "14.1"
 },
 {
  "name": "When an implied volatility exists",
  "tex": "\\begin{aligned}\\text{call:}\\quad D\\max(F-K,0) &< C < DF \\\\ \\text{put:}\\quad D\\max(K-F,0) &< P < DK\\end{aligned}",
  "says": "For a price strictly between the bounds there is exactly one volatility above 0. For any other price there is none.",
  "lesson": "14.2"
 },
 {
  "name": "How strongly the price reacts",
  "tex": "\\mathcal V = \\frac{\\partial C}{\\partial\\sigma} = \\frac{\\partial P}{\\partial\\sigma} = D\\,F\\sqrt T\\,\\varphi(d_1)",
  "says": "Vega, for a volatility of 1.00. Divide by 100 for one point. It is never negative, and almost zero many typical moves from the forward.",
  "lesson": "14.2"
 },
 {
  "name": "A price error on the volatility axis",
  "tex": "\\Delta\\sigma \\approx \\frac{\\Delta\\text{price}}{\\mathcal V}",
  "says": "Only for errors so small that vega hardly changes. For a tick far from the forward, use the two ends of the tick.",
  "lesson": "14.2"
 },
 {
  "name": "Distance in typical moves",
  "tex": "d = \\frac{\\log(K/F)}{\\sigma_{\\text{ATM}}\\sqrt T}",
  "says": "How many typical moves until expiry lie between the forward and the strike.",
  "lesson": "14.3"
 },
 {
  "name": "Level, skew and curvature",
  "tex": "\\begin{aligned}\\text{level} &= \\sigma(0) \\\\ \\text{skew} &= \\sigma(-1) - \\sigma(+1) \\\\ \\text{curvature} &= \\tfrac12\\bigl(\\sigma(-1)+\\sigma(+1)\\bigr) - \\sigma(0)\\end{aligned}",
  "says": "One common choice, with the smile as a function of the distance d in typical moves. Others choose other points or another sign.",
  "lesson": "14.3"
 },
 {
  "name": "Slope on two rulers",
  "tex": "\\frac{\\partial\\sigma}{\\partial d} = \\sigma_{\\text{ATM}}\\sqrt T\\;\\frac{\\partial\\sigma}{\\partial k}",
  "says": "The same smile. If its slope per percent stays, its slope per typical move shrinks with the root of the time.",
  "lesson": "14.3"
 },
 {
  "name": "A fixed maturity",
  "tex": "w(k,T) = w_1(k) + \\frac{T-T_1}{T_2-T_1}\\bigl(w_2(k) - w_1(k)\\bigr), \\quad w = \\sigma^2 T",
  "says": "Total variance on a straight line between two expiries, at the same k and with each expiry's own forward. Only if w₂(k) is not below w₁(k).",
  "lesson": "14.3"
 },
 {
  "name": "Forward volatility",
  "tex": "\\sigma_{12}^2 = \\frac{\\sigma_2^2T_2 - \\sigma_1^2T_1}{T_2 - T_1}",
  "says": "The variance between two expiries, per year. It exists only if total variance does not fall.",
  "lesson": "14.3"
 },
 {
  "name": "SVI for one expiry",
  "tex": "w(k) = a + b\\left(\\rho(k-m) + \\sqrt{(k-m)^2 + s^2}\\right)",
  "says": "Total implied variance against log-moneyness. b ≥ 0, |ρ| < 1, s > 0, and the lowest point a + b s √(1 − ρ²) above 0. Papers write σ for s.",
  "lesson": "14.4"
 },
 {
  "name": "Test for butterfly arbitrage",
  "tex": "g(k) = \\Bigl(1 - \\frac{k\\,w'}{2w}\\Bigr)^2 - \\frac{(w')^2}{4}\\Bigl(\\frac1w + \\frac14\\Bigr) + \\frac{w''}{2} \\ge 0",
  "says": "For all k, together with d₊ → −∞ for k → ∞. Then, and only then, the slice has a law. For w above 0 with two continuous derivatives.",
  "lesson": "14.4"
 },
 {
  "name": "Test for calendar arbitrage",
  "tex": "w(k, T_1) \\le w(k, T_2) \\quad\\text{for all } k,\\ T_1 < T_2",
  "says": "At the same log-moneyness, each measured from its own forward. For known interest rates and dividends that are a known share of the price.",
  "lesson": "14.4"
 },
 {
  "name": "Lee's bound on the wings",
  "tex": "\\limsup_{\\lvert k\\rvert\\to\\infty} \\frac{w(k)}{\\lvert k\\rvert} \\le 2",
  "says": "Whenever the price at expiry has a finite mean. For SVI it means b(1 + |ρ|) ≤ 2. Necessary, not sufficient.",
  "lesson": "14.4"
 },
 {
  "name": "Density from option prices",
  "tex": "q(K) = \\frac{1}{D}\\,\\frac{\\partial^2 C}{\\partial K^2} = \\frac{1}{D}\\,\\frac{\\partial^2 P}{\\partial K^2}",
  "says": "The Breeden-Litzenberger result. European options, one expiry, a discount factor known today, and a density that is continuous at K. The density is the one under Q.",
  "lesson": "14.5"
 },
 {
  "name": "Chance from option prices",
  "tex": "\\mathbb Q(S_T > K) = -\\frac{1}{D}\\,\\frac{\\partial C}{\\partial K}, \\qquad \\mathbb Q(S_T \\le K) = \\frac{1}{D}\\,\\frac{\\partial P}{\\partial K}",
  "says": "With slopes taken to the right of K. Where no single price has a chance of its own, both sides agree.",
  "lesson": "14.5"
 },
 {
  "name": "Chance on a smile",
  "tex": "\\mathbb Q(S_T > K) = N(d_2) - F\\sqrt T\\,\\varphi(d_1)\\,\\sigma'(K)",
  "says": "With the implied volatility of the strike K in d₁ and d₂. The second part vanishes only on a flat smile.",
  "lesson": "14.5"
 },
 {
  "name": "Error of a density from three prices",
  "tex": "\\text{noise } \\frac{\\sqrt 6\\,\\varepsilon}{D\\,h^2}, \\qquad \\text{bias } \\approx \\frac{h^2}{12}\\,q''(K)",
  "says": "For independent price errors of size ε and strikes a distance h apart. A smaller h makes the first larger and the second smaller.",
  "lesson": "14.5"
 },
 {
  "name": "Dupire's formula in forward prices",
  "tex": "\\sigma_{\\text{loc}}^2(T,K) = \\frac{2\\,c_T}{K^2\\,c_{KK}}",
  "says": "c is the undiscounted call price for a forward price without a trend. Needs all strikes and expiries, smooth prices, a density above 0 and no jumps.",
  "lesson": "14.6"
 },
 {
  "name": "With interest and dividends",
  "tex": "C_T = \\tfrac12\\sigma_{\\text{loc}}^2K^2C_{KK} - (r-q)K\\,C_K - q\\,C",
  "says": "The same statement for discounted call prices on a share, with constant r and dividend yield q.",
  "lesson": "14.6"
 },
 {
  "name": "From total implied variance",
  "tex": "\\sigma_{\\text{loc}}^2 = \\frac{\\partial w/\\partial T}{g(k)}",
  "says": "w(k, T) is total implied variance, k = log(K/F) is held fixed in the derivative, and g is the test function of lesson 14.4.",
  "lesson": "14.6"
 },
 {
  "name": "Average over the way",
  "tex": "\\frac{1}{\\sigma_{\\text{imp}}(k)} = \\frac1k\\int_0^k\\frac{dy}{\\sigma_{\\text{loc}}(y)}",
  "says": "For expiries close to zero. So near the forward the slope of the implied volatility is half the slope of the local one.",
  "lesson": "14.6"
 },
 {
  "name": "Heston's model under Q",
  "tex": "\\begin{aligned}dS_t &= rS_t\\,dt + \\sqrt{v_t}\\,S_t\\,dB_t \\\\ dv_t &= \\kappa(\\theta - v_t)\\,dt + \\xi\\sqrt{v_t}\\,dW_t \\\\ dB_t\\,dW_t &= \\rho\\,dt\\end{aligned}",
  "says": "v is the variance per year, so √v is the volatility. All five parameters v₀, κ, θ, ξ, ρ are those of the pricing measure.",
  "lesson": "14.7"
 },
 {
  "name": "Characteristic function of Heston's model",
  "tex": "\\begin{aligned}\\mathbb E^{\\mathbb Q}[e^{iuX_T}] &= e^{A(T) + B(T)v_0} \\\\ B' &= \\tfrac{\\xi^2}2B^2 + (iu\\rho\\xi - \\kappa)B - \\tfrac{u^2+iu}2 \\\\ A' &= \\kappa\\theta B, \\quad A(0) = B(0) = 0\\end{aligned}",
  "says": "X is the log of the price at expiry over the forward price, u is real. Lesson 15.8 turns it into prices.",
  "lesson": "14.7"
 },
 {
  "name": "Tilt of the smile near expiry",
  "tex": "\\frac{\\partial\\sigma_{\\text{imp}}}{\\partial\\log K} \\to \\frac{\\rho\\,\\xi}{4\\sqrt{v_0}}, \\qquad T \\to 0",
  "says": "In Heston's model, at the forward price. It stays finite, and so does the volatility at any fixed strike.",
  "lesson": "14.7"
 },
 {
  "name": "Shares that leave the least risk",
  "tex": "\\frac{\\partial V}{\\partial S} + \\frac{\\rho\\,\\xi}{S}\\,\\frac{\\partial V}{\\partial v}",
  "says": "If only the share is traded. The second term covers the part of the variance's moves that comes with the share.",
  "lesson": "14.7"
 },
 {
  "name": "The SABR model",
  "tex": "\\begin{aligned} dF_t &= \\alpha_t\\,F_t^\\beta\\,dW_t \\\\ d\\alpha_t &= \\nu\\,\\alpha_t\\,dZ_t, \\qquad dW_t\\,dZ_t = \\rho\\,dt \\end{aligned}",
  "says": "Under the measure in which the forward price is a fair game. Four numbers: α today, β, ρ and ν.",
  "lesson": "14.8"
 },
 {
  "name": "The volatility for a very short time",
  "tex": "\\begin{aligned} \\sigma(K) &\\approx \\frac{\\nu\\,\\log(K/F)}{x(z)}, \\quad z = \\frac{\\nu}{\\alpha}\\int_F^K\\frac{du}{u^\\beta} \\\\ x(z) &= \\log\\frac{\\sqrt{1 + 2\\rho z + z^2} + z + \\rho}{1 + \\rho} \\end{aligned}",
  "says": "Exact in the limit T → 0. For a finite time a factor 1 + (…)T is added.",
  "lesson": "14.8"
 },
 {
  "name": "Level, slope and bend",
  "tex": "\\begin{aligned} \\sigma(k) &\\approx s\\,(1 + m\\,k + c\\,k^2) \\\\ s &= \\alpha F^{\\beta - 1}, \\qquad \\lambda = \\nu / s \\\\ m &= \\tfrac12\\bigl(\\rho\\lambda - (1 - \\beta)\\bigr) \\\\ c &= \\tfrac1{12}\\bigl((1-\\beta)^2 + (2 - 3\\rho^2)\\lambda^2\\bigr) \\end{aligned}",
  "says": "Near the forward, for a short time. Three numbers are seen, and there are four unknowns.",
  "lesson": "14.8"
 },
 {
  "name": "How the level moves with the forward",
  "tex": "\\mathbb E\\Bigl[\\frac{ds}{s}\\,\\Big|\\,dF\\Bigr] = 2m\\,\\frac{dF}{F}",
  "says": "Twice the slope of the smile, whatever β is. To first order in small moves and a short time.",
  "lesson": "14.8"
 },
 {
  "name": "The share under Q",
  "tex": "\\begin{aligned}\\frac{dS_t}{S_{t-}} &= (r - \\lambda k)\\,dt + \\sigma\\,dB_t + (e^{J}-1)\\,dN_t \\\\ k &= \\mathbb E^{\\mathbb Q}[e^{J}] - 1\\end{aligned}",
  "says": "The rate λ and the sizes J are those of the pricing measure. The drift gives back what the jumps take on average.",
  "lesson": "14.9"
 },
 {
  "name": "What the reward pays for",
  "tex": "\\mu - r = \\sigma\\theta + \\bigl(\\lambda k - \\lambda^{\\mathbb Q}k^{\\mathbb Q}\\bigr)",
  "says": "Total growth μ in the real world. One equation for θ, the rate and the sizes under Q, so arbitrage alone does not fix them.",
  "lesson": "14.9"
 },
 {
  "name": "Far options near expiry",
  "tex": "\\frac{P(T)}{T} \\to \\lambda\\,\\mathbb E^{\\mathbb Q}\\bigl[\\max(K - S_0e^{J},\\,0)\\bigr], \\qquad T \\to 0",
  "says": "For a put below today's price, if jumps can carry the price past the strike. The price is proportional to the time left.",
  "lesson": "14.9"
 },
 {
  "name": "Without jumps",
  "tex": "\\frac{d\\log(P/T)}{d\\log T} \\approx \\frac12 + \\frac{d^2}{2}, \\qquad d = \\frac{\\log(K/F)}{\\sigma\\sqrt T}",
  "says": "For a constant volatility and a strike several typical moves d away. The slope grows without limit as T goes to 0.",
  "lesson": "14.9"
 },
 {
  "name": "Slope of the smile at the forward",
  "tex": "\\frac{\\partial\\sigma_{\\text{imp}}}{\\partial \\log K} \\to \\frac{\\lambda k}{\\sigma}, \\qquad T \\to 0",
  "says": "Negative if the jumps go down on average. Only for jumps at a finite rate and σ > 0.",
  "lesson": "14.9"
 },
 {
  "name": "The squares as a gain and a logarithm",
  "tex": "\\int_0^T\\sigma_t^2\\,dt = 2\\int_0^T\\frac{dF_t}{F_t} - 2\\log\\frac{F_T}{F_0}",
  "says": "On every path of a positive price without jumps. The volatility may be random.",
  "lesson": "14.10"
 },
 {
  "name": "Any curve from options",
  "tex": "\\begin{aligned} f(x) &= f(F) + f'(F)(x-F) \\\\ &+ \\int_0^F f''(K)\\,(K-x)^+\\,dK \\\\ &+ \\int_F^\\infty f''(K)\\,(x-K)^+\\,dK \\end{aligned}",
  "says": "For x > 0 and an f with a continuous second derivative on the positive numbers. The bend says how many options.",
  "lesson": "14.10"
 },
 {
  "name": "Expected variance from a strip",
  "tex": "\\begin{aligned} &\\mathbb E^{\\mathbb Q}\\Bigl[\\frac1T\\int_0^T\\sigma_t^2\\,dt\\Bigr] = \\frac{2}{T D}\\Bigl(\\int_0^{F}\\frac{P(K)}{K^2}\\,dK \\\\ &\\qquad + \\int_{F}^\\infty\\frac{C(K)}{K^2}\\,dK\\Bigr) \\end{aligned}",
  "says": "No jumps, European options at every strike, interest known in advance. F is the forward price today.",
  "lesson": "14.10"
 },
 {
  "name": "A jump, for swap and strip",
  "tex": "\\text{swap: } x^2 \\qquad \\text{strip: } 2\\,(e^x - 1 - x) \\approx x^2 + \\tfrac13x^3",
  "says": "x is the log of the new price over the old. After a fall the strip brings less than the swap costs.",
  "lesson": "14.10"
 },
 {
  "name": "Gaps between strikes",
  "tex": "\\text{variance too high by about } \\frac{h^2}{6\\,F^2\\,T}",
  "says": "For strikes a distance h apart, if the price at expiry spreads over many of them. Per year.",
  "lesson": "14.10"
 },
 {
  "name": "Fractional Brownian motion",
  "tex": "\\mathbb E\\bigl[(W^H_t - W^H_s)^2\\bigr] = \\lvert t - s\\rvert^{2H}",
  "says": "Gaussian, with average zero, 0 < H < 1. The typical move over a time h is h to the power H.",
  "lesson": "14.11"
 },
 {
  "name": "Neighbouring moves",
  "tex": "\\operatorname{Corr} = 2^{2H-1} - 1",
  "says": "The correlation of two moves of equal length, one right after the other. Negative for H < ½.",
  "lesson": "14.11"
 },
 {
  "name": "Measured with errors",
  "tex": "\\mathbb E\\bigl[(Y_{t+h} - Y_t)^2\\bigr] = \\nu^2h^{2H} + 2\\eta^2",
  "says": "Independent errors with variance η² add a constant. The fitted slope is then too small, most of all for short times.",
  "lesson": "14.11"
 },
 {
  "name": "Error of a measured log volatility",
  "tex": "\\eta \\approx \\frac1{\\sqrt{2m}}",
  "says": "If the volatility of a day is computed from m independent normal returns with the same volatility.",
  "lesson": "14.11"
 },
 {
  "name": "Slope of the smile at the forward",
  "tex": "\\begin{aligned} \\frac{\\partial\\sigma}{\\partial k}\\Big|_{k=0} &\\approx \\rho\\,\\nu\\,c_H\\,\\tau^{H-1/2} \\\\ c_H &= \\tfrac{\\sqrt{2H}}{(H+\\frac12)(H+\\frac32)} \\end{aligned}",
  "says": "For short times, and to first order in ν. For H < ½ it grows without limit as expiry comes near, but only if ρ is not zero.",
  "lesson": "14.11"
 },
 {
  "name": "Range of a simulated price",
  "tex": "\\hat C_n \\pm 1.96\\,\\frac{\\hat s_n}{\\sqrt n}",
  "says": "Covers the luck of the paths, if their payoffs have a finite variance. It knows nothing about a mistake that every path shares.",
  "lesson": "15.1"
 },
 {
  "name": "Paths for a range of ± h",
  "tex": "n = \\Bigl(\\frac{1.96\\,s}{h}\\Bigr)^2",
  "says": "Measure s in a pilot run. Half the range costs four times the paths.",
  "lesson": "15.1"
 },
 {
  "name": "Two errors",
  "tex": "\\mathbb E\\bigl[(\\hat C_n - C)^2\\bigr] = (C' - C)^2 + \\frac{s^2}{n}",
  "says": "What the program gets wrong on average, squared, plus the luck.",
  "lesson": "15.1"
 },
 {
  "name": "Best split of a budget",
  "tex": "m^* = \\Bigl(\\frac{2\\beta\\,b^2\\,W}{s^2}\\Bigr)^{1/(2\\beta+1)}",
  "says": "Steps per path, if W random numbers are to be shared out and m steps leave an error of b/m^β.",
  "lesson": "15.1"
 },
 {
  "name": "Mirrored pair",
  "tex": "\\operatorname{Var}\\Bigl(\\frac{X + X'}2\\Bigr) = \\frac{s^2}{2}\\,(1 + \\rho)",
  "says": "Two independent payoffs give s²/2. The mirror helps only if the two payoffs have a negative correlation.",
  "lesson": "15.2"
 },
 {
  "name": "Control variate",
  "tex": "X - c^*\\,(Y - \\mathbb E[Y]), \\qquad c^* = \\frac{\\operatorname{Cov}(X, Y)}{\\operatorname{Var}(Y)}",
  "says": "Take the luck that the control shows out of the payoff.",
  "lesson": "15.2"
 },
 {
  "name": "What a control saves",
  "tex": "\\operatorname{Var} = (1 - \\rho^2)\\,s^2",
  "says": "The share of the paths that is still needed with the best coefficient.",
  "lesson": "15.2"
 },
 {
  "name": "Moved bell",
  "tex": "\\mathbb E\\bigl[h(Z)\\bigr] = \\mathbb E\\bigl[h(Z + \\theta)\\,e^{-\\theta Z - \\theta^2/2}\\bigr]",
  "says": "Draw around θ in the place of 0 and give each draw its weight.",
  "lesson": "15.2"
 },
 {
  "name": "Mirrored digits",
  "tex": "i = \\sum_k a_k\\,b^k \\;\\Rightarrow\\; x_i = \\sum_k a_k\\,b^{-k-1}",
  "says": "Write the counter in base b and mirror it at the point. In base 2: 1/2, 1/4, 3/4, 1/8, …",
  "lesson": "15.3"
 },
 {
  "name": "Koksma's bound",
  "tex": "\\Bigl|\\frac1n\\sum_i f(x_i) - \\int_0^1 f\\Bigr| \\le D_n^*\\int_0^1 |f'(u)|\\,du",
  "says": "Error at most: the largest gap of the points times the way that the function goes up and down.",
  "lesson": "15.3"
 },
 {
  "name": "Range from R shifts",
  "tex": "\\bar C \\pm t_{0.975,\\,R-1}\\,\\frac{s_R}{\\sqrt R}",
  "says": "The R averages are independent and right on average. Their spread gives the error, not the spread of the payoffs.",
  "lesson": "15.3"
 },
 {
  "name": "Bump with common numbers",
  "tex": "\\frac1n\\sum_i \\frac{X_i(S+h) - X_i(S-h)}{2h}",
  "says": "Both payoffs come from the same random numbers. Without a jump, h may be as small as you like.",
  "lesson": "15.4"
 },
 {
  "name": "Delta, path by path",
  "tex": "\\mathbb E\\Bigl[e^{-rT}\\,\\mathbf 1\\{S_T > K\\}\\,\\frac{S_T}{S}\\Bigr]",
  "says": "The slope of the call's payoff times the slope of the last price.",
  "lesson": "15.4"
 },
 {
  "name": "Delta, with weights",
  "tex": "\\mathbb E\\Bigl[X\\,\\frac{Z}{S\\sigma\\sqrt T}\\Bigr]",
  "says": "For a payoff X of the last price that does not contain S itself and grows no faster than a power. It may jump. The weight is the slope of the log density in S.",
  "lesson": "15.4"
 },
 {
  "name": "Gamma, one weight and one slope",
  "tex": "\\mathbb E\\Bigl[e^{-rT}\\,\\mathbf 1\\{S_T > K\\}\\,\\frac{K\\,Z}{S^2\\sigma\\sqrt T}\\Bigr]",
  "says": "First the weight, then the slope along the path. For the call.",
  "lesson": "15.4"
 },
 {
  "name": "The decision at each date",
  "tex": "V_k = \\max(g_k,\\ W_k), \\qquad W_k(s) = e^{-r\\Delta}\\,\\mathbb E^{\\mathbb Q}\\bigl[V_{k+1} \\mid S_k = s\\bigr]",
  "says": "Use the option if it pays at least what waiting is worth. What waiting is worth is an average, given the price now.",
  "lesson": "15.5"
 },
 {
  "name": "What a wrong curve costs",
  "tex": "V_0 - J = \\sum_k \\mathbb E^{\\mathbb Q}\\bigl[e^{-rk\\Delta}\\,\\lvert g_k - W_k\\rvert\\,\\mathbf 1\\{\\text{wrong side at date } k\\}\\bigr]",
  "says": "The rule loses the distance between payoff and waiting, and only where it still holds the option and picks the wrong side.",
  "lesson": "15.5"
 },
 {
  "name": "Explicit step in the log price",
  "tex": "V_j^{\\text{new}} = (\\lambda - \\mu)V_{j-1} + (1 - 2\\lambda - r\\Delta\\tau)V_j + (\\lambda + \\mu)V_{j+1}",
  "says": "Three old values with weights. λ = σ²Δτ/(2Δx²) comes from the bend, μ = (r − σ²/2)Δτ/(2Δx) from the drift.",
  "lesson": "15.6"
 },
 {
  "name": "When it is stable",
  "tex": "\\Delta\\tau\\Bigl(\\frac{\\sigma^2}{\\Delta x^2} + r\\Bigr) \\le 1, \\qquad \\Delta x \\le \\frac{\\sigma^2}{\\lvert r - \\sigma^2/2\\rvert}",
  "says": "No weight is negative, and that is enough. Half the distance then needs about four times as many time steps.",
  "lesson": "15.6"
 },
 {
  "name": "One step on a wave",
  "tex": "1 - 4\\lambda\\sin^2\\frac{\\theta}{2}",
  "says": "Factor of a wave that turns by θ from node to node, for the heat equation. For the shortest wave it is 1 − 4λ.",
  "lesson": "15.6"
 },
 {
  "name": "Average of two moments",
  "tex": "\\frac{V^{\\text{new}} - V}{\\Delta\\tau} = \\theta\\,LV^{\\text{new}} + (1-\\theta)\\,LV",
  "says": "θ = 0 is the explicit scheme, θ = 1 the implicit one and θ = ½ Crank-Nicolson. L is the right side of the pricing equation, made from three neighbours.",
  "lesson": "15.7"
 },
 {
  "name": "One step on the shortest wave",
  "tex": "\\text{implicit } \\frac{1}{1+4\\lambda}, \\qquad \\text{Crank-Nicolson } \\frac{1-2\\lambda}{1+2\\lambda}",
  "says": "Both lie between −1 and 1 for every λ. For long steps the first goes to 0 and the second to −1.",
  "lesson": "15.7"
 },
 {
  "name": "Early exercise inside the step",
  "tex": "x \\ge g, \\quad Ax \\ge d, \\quad (x - g)\\cdot(Ax - d) = 0",
  "says": "At each node the option is worth its payoff, or the equation of the scheme holds.",
  "lesson": "15.7"
 },
 {
  "name": "Transform of a damped call price",
  "tex": "\\begin{aligned}\\psi(u) &= \\int_{-\\infty}^\\infty e^{iuk}\\,e^{\\alpha k}c(k)\\,dk \\\\ &= \\frac{\\varphi(u - i(\\alpha+1))}{(\\alpha+iu)(\\alpha+1+iu)}\\end{aligned}",
  "says": "c is the undiscounted call price over the forward price, k the log of strike over forward. Needs α > 0 and a finite average of the price to the power 1 + α.",
  "lesson": "15.8"
 },
 {
  "name": "Carr-Madan price",
  "tex": "c(k) = \\frac{e^{-\\alpha k}}{\\pi}\\int_0^\\infty \\operatorname{Re}\\bigl[e^{-iuk}\\,\\psi(u)\\bigr]\\,du",
  "says": "Any allowed α gives the same price. Times the discounted forward price this is the call.",
  "lesson": "15.8"
 },
 {
  "name": "Heights of the waves",
  "tex": "A_j \\approx \\frac{2}{b-a}\\operatorname{Re}\\bigl[\\varphi(u_j)\\,e^{-iu_ja}\\bigr], \\quad u_j = \\frac{j\\pi}{b-a}",
  "says": "The density on [a, b] is the sum of A_j cos(u_j (x − a)), with the first term halved. The error comes from the mass outside [a, b].",
  "lesson": "15.8"
 },
 {
  "name": "COS price",
  "tex": "V \\approx D\\sum_{j=0}^{N-1}{}^{\\prime}\\,A_j\\int_a^b \\text{payoff}(x)\\cos(u_j(x-a))\\,dx",
  "says": "The prime says that the first term counts half. For puts and calls the integrals are elementary.",
  "lesson": "15.8"
 },
 {
  "name": "Weighted fit",
  "tex": "\\min_p\\sum_i\\Bigl(\\frac{m_i(p)-y_i}{s_i}\\Bigr)^2",
  "says": "p: the parameters. m: what the model says for quote i. y: the quote. s: the typical error of that quote.",
  "lesson": "15.9"
 },
 {
  "name": "Error along a direction",
  "tex": "\\hat\\delta = \\sum_j\\frac{z_j}{\\sqrt{\\lambda_j}}\\,v_j",
  "says": "For errors so small that the model is almost linear. v: the directions of the curvature matrix, λ its eigenvalues, z: uncorrelated draws with spread 1. The fitted quotes move by one unit along each direction, however soft it is.",
  "lesson": "15.9"
 },
 {
  "name": "Penalty that fits a typical change",
  "tex": "\\mu = \\frac{1}{r^2}",
  "says": "r: the typical distance between the reference and the truth, for example the change of a day.",
  "lesson": "15.9"
 },
 {
  "name": "Total variance with a pull",
  "tex": "w(T) = \\theta T + (v_0-\\theta)\\frac{1-e^{-\\kappa T}}{\\kappa}",
  "says": "v₀: today's variance, θ: the long run, κ: the pull. For short expiries only the product κ(θ − v₀) can be seen.",
  "lesson": "15.9"
 },
 {
  "name": "Forward mode",
  "tex": "\\dot v_j = \\sum_{i \\to j} \\frac{\\partial v_j}{\\partial v_i}\\,\\dot v_i",
  "says": "The slope of a line comes from the slopes of its sources. One walk for each input.",
  "lesson": "15.10"
 },
 {
  "name": "Reverse mode",
  "tex": "\\bar v_i = \\sum_{i \\to j} \\bar v_j\\,\\frac{\\partial v_j}{\\partial v_i}",
  "says": "How much the result reacts to line i: add up over all lines that use it. One walk for each result.",
  "lesson": "15.10"
 },
 {
  "name": "Dual numbers",
  "tex": "f(a + a'\\varepsilon) = f(a) + f'(a)\\,a'\\varepsilon, \\quad \\varepsilon^2 = 0",
  "says": "Computing with a value and its slope at the same time, without a bump.",
  "lesson": "15.10"
 },
 {
  "name": "The same growth, quoted in three ways",
  "tex": "1 + R = \\Bigl(1 + \\frac{R_m}{m}\\Bigr)^{m} = e^{r}",
  "says": "R is paid once a year, R_m in m payments a year, r at every instant.",
  "lesson": "16.1"
 },
 {
  "name": "Simple rate with a day count",
  "tex": "\\frac1D = 1 + L\\,\\frac{\\text{days}}{\\text{basis}}, \\qquad L_{365} = L_{360}\\times\\frac{365}{360}",
  "says": "Actual days over a basis of 360 or 365. The second formula gives the same money for the same days.",
  "lesson": "16.1"
 },
 {
  "name": "Zero rate",
  "tex": "z(T) = -\\frac{\\ln D(T)}{T}",
  "says": "Continuously compounded, from the discount factor.",
  "lesson": "16.1"
 },
 {
  "name": "Forward rate between two dates",
  "tex": "f(T_1, T_2) = \\frac{z_2 T_2 - z_1 T_1}{T_2 - T_1}",
  "says": "The rate for the time in between that makes the short and the long loan agree.",
  "lesson": "16.1"
 },
 {
  "name": "Instantaneous forward rate",
  "tex": "f(T) = z(T) + T\\,z'(T), \\qquad z(T) = \\frac1T\\int_0^T f(s)\\,ds",
  "says": "The zero rate is the average of the forward rates up to T.",
  "lesson": "16.1"
 },
 {
  "name": "Par rate, yearly payments",
  "tex": "c_n = \\frac{1 - D_n}{D_1 + D_2 + \\cdots + D_n}",
  "says": "The coupon with which a bond costs its face value.",
  "lesson": "16.1"
 },
 {
  "name": "Next discount factor, yearly quotes without a gap",
  "tex": "D_n = \\frac{1 - S_n\\,(D_1 + \\dots + D_{n-1})}{1 + S_n}",
  "says": "The quote S_n and the earlier discount factors fix the next one.",
  "lesson": "16.2"
 },
 {
  "name": "Flat forward rates between two dates",
  "tex": "\\ln D(T) = \\ln D_a + \\frac{T - T_a}{T_b - T_a}\\,\\ln\\frac{D_b}{D_a}, \\qquad f = \\frac{\\ln (D_a / D_b)}{T_b - T_a}",
  "says": "Straight lines through the logarithm of the discount factor.",
  "lesson": "16.2"
 },
 {
  "name": "Straight lines in the zero rate",
  "tex": "z(T) = z_a + m\\,(T - T_a) \\;\\Rightarrow\\; f(T) = z_a + m\\,(2T - T_a)",
  "says": "The forward rate climbs twice as fast as the zero rate, and jumps by T_b times the change of slope at a quoted date.",
  "lesson": "16.2"
 },
 {
  "name": "Duration and convexity",
  "tex": "D = \\sum_k t_k\\,w_k, \\quad C = \\sum_k t_k^2\\,w_k, \\quad w_k = \\frac{A_k e^{-z_k t_k}}{V}",
  "says": "Averages of the payment times and of their squares, weighted by value. For a parallel shift of continuous zero rates.",
  "lesson": "16.3"
 },
 {
  "name": "Change of value under a parallel shift h",
  "tex": "\\frac{\\Delta V}{V} \\approx -D\\,h + \\tfrac12\\,C\\,h^2",
  "says": "The first term is the duration, the second one the convexity.",
  "lesson": "16.3"
 },
 {
  "name": "DV01",
  "tex": "\\text{DV01} = V \\times D \\times 0.0001",
  "says": "Money lost when all rates rise by one basis point. It adds up over positions.",
  "lesson": "16.3"
 },
 {
  "name": "Modified and Macaulay duration",
  "tex": "D_{\\text{mod}} = \\frac{D_{\\text{Mac}}}{1 + y_m/m}",
  "says": "For a yield y_m with m payments a year. With continuous interest the two are equal.",
  "lesson": "16.3"
 },
 {
  "name": "Convexity is duration squared plus a spread",
  "tex": "C = D^2 + \\sum_k w_k\\,(t_k - D)^2",
  "says": "For the same duration, payments that are further apart give more convexity.",
  "lesson": "16.3"
 },
 {
  "name": "Value of a swap with two curves",
  "tex": "V = N\\sum_i \\tau_i\\,(L_i - K)\\,D_i",
  "says": "To the side that pays the fixed rate K. L_i comes from the forecasting curve, D_i from the discounting curve.",
  "lesson": "16.4"
 },
 {
  "name": "Fair fixed rate with two curves",
  "tex": "S = \\frac{\\sum_i \\tau_i L_i D_i}{\\sum_i \\tau_i D_i}",
  "says": "An average of the forward rates of the floating rate, weighted with the discount factors.",
  "lesson": "16.4"
 },
 {
  "name": "The short cut and what it leaves out",
  "tex": "S = \\frac{1 - D_n}{A} + \\frac{1}{A}\\sum_i \\tau_i\\,(L_i - F_i)\\,D_i, \\qquad A = \\sum_i \\tau_i D_i",
  "says": "F_i are the forward rates of the discounting curve. The second part is zero only if one curve does both jobs.",
  "lesson": "16.4"
 },
 {
  "name": "Next forward rate of the forecasting curve",
  "tex": "L_n = \\frac{K_n A_n - \\sum_{i<n} \\tau_i L_i D_i}{\\tau_n D_n}",
  "says": "From the quoted swap rate K_n, when the discount factors are already known.",
  "lesson": "16.4"
 },
 {
  "name": "Bond price from the short rate",
  "tex": "P(t,T) = \\mathbb{E}^{Q}_t\\Bigl[e^{-\\int_t^T r_s\\,ds}\\Bigr]",
  "says": "The average under Q, seen from time t, of what one unit at T is worth along each path.",
  "lesson": "16.5"
 },
 {
  "name": "Vasicek bond price",
  "tex": "\\begin{aligned} P &= e^{A(\\tau) - B(\\tau)\\,r_t}, \\quad B = \\frac{1 - e^{-\\kappa\\tau}}{\\kappa} \\\\ A &= \\Bigl(\\theta - \\frac{\\sigma^2}{2\\kappa^2}\\Bigr)(B - \\tau) - \\frac{\\sigma^2 B^2}{4\\kappa} \\end{aligned}",
  "says": "τ is the time left. θ is the level under Q.",
  "lesson": "16.5"
 },
 {
  "name": "CIR bond price",
  "tex": "\\begin{aligned} P &= e^{A(\\tau) - B(\\tau)\\,r_t}, \\quad \\gamma = \\sqrt{\\kappa^2 + 2\\xi^2} \\\\ B &= \\frac{2(e^{\\gamma\\tau} - 1)}{(\\gamma + \\kappa)(e^{\\gamma\\tau} - 1) + 2\\gamma} \\\\ A &= \\frac{2\\kappa\\theta}{\\xi^2}\\ln\\frac{2\\gamma\\,e^{(\\kappa+\\gamma)\\tau/2}}{(\\gamma + \\kappa)(e^{\\gamma\\tau} - 1) + 2\\gamma} \\end{aligned}",
  "says": "The same shape. The luck enters B as well, because it depends on the rate.",
  "lesson": "16.5"
 },
 {
  "name": "Forward rate in the Vasicek model",
  "tex": "f(\\tau) = \\theta + (r_t - \\theta)\\,e^{-\\kappa\\tau} - \\tfrac12\\sigma^2 B(\\tau)^2",
  "says": "The expected short rate under Q, minus a term for convexity.",
  "lesson": "16.5"
 },
 {
  "name": "Law of a later Vasicek rate",
  "tex": "r_t \\sim \\mathcal{N}\\Bigl(\\theta + (r_0 - \\theta)e^{-\\kappa t},\\; \\frac{\\sigma^2}{2\\kappa}\\bigl(1 - e^{-2\\kappa t}\\bigr)\\Bigr)",
  "says": "Exact for any time step. The chance of a negative rate is never zero.",
  "lesson": "16.5"
 },
 {
  "name": "Hull-White model",
  "tex": "dr = \\kappa\\,(\\theta(t) - r)\\,dt + \\sigma\\,dB",
  "says": "Vasicek with a level that depends on time. You will also meet θ(t) for the product κθ(t).",
  "lesson": "16.6"
 },
 {
  "name": "Level that fits today's curve",
  "tex": "\\begin{aligned} \\theta(t) &= f(t) + \\frac{f'(t)}{\\kappa} \\\\ &\\quad + \\frac{\\sigma^2}{2\\kappa^2}\\bigl(1 - e^{-2\\kappa t}\\bigr) \\end{aligned}",
  "says": "f is today's forward curve. It must have a slope at t. At a jump of f the level has an infinite spike.",
  "lesson": "16.6"
 },
 {
  "name": "The same model without a slope",
  "tex": "\\begin{aligned} r_t &= \\varphi(t) + x_t, \\quad dx = -\\kappa x\\,dt + \\sigma\\,dB, \\\\ \\varphi(t) &= f(t) + \\tfrac12\\sigma^2 B(t)^2, \\quad x_0 = 0 \\end{aligned}",
  "says": "B(t) = (1 − e^(−κt))/κ. No derivative of the curve is needed.",
  "lesson": "16.6"
 },
 {
  "name": "Bond price at a later date",
  "tex": "\\begin{aligned} P(t,T) &= \\frac{D(T)}{D(t)}\\,e^{B\\,(f(t) - r_t) - C}, \\\\ C &= \\frac{\\sigma^2}{4\\kappa}\\bigl(1 - e^{-2\\kappa t}\\bigr)B^2, \\quad B = B(T - t) \\end{aligned}",
  "says": "Today's forward price, moved by the gap between the short rate and today's forward rate.",
  "lesson": "16.6"
 },
 {
  "name": "Forward rates move",
  "tex": "df(t,T) = \\alpha(t,T)\\,dt + \\sum_i \\sigma_i(t,T)\\,dB_i",
  "says": "One equation for each date T. All dates share the same few Brownian motions.",
  "lesson": "16.7"
 },
 {
  "name": "HJM drift condition",
  "tex": "\\alpha(t,T) = \\sum_i \\sigma_i(t,T)\\int_t^T\\!\\sigma_i(t,u)\\,du",
  "says": "Under Q, and for all dates T. With this drift, and with no other, all discounted bonds are martingales.",
  "lesson": "16.7"
 },
 {
  "name": "Bond price in the HJM framework",
  "tex": "\\frac{dP(t,T)}{P(t,T)} = r_t\\,dt - \\sum_i S_i(t,T)\\,dB_i, \\quad S_i = \\int_t^T\\!\\sigma_i(t,u)\\,du",
  "says": "Under Q every bond grows at the short rate on average. S is its volatility.",
  "lesson": "16.7"
 },
 {
  "name": "Hull-White as a case",
  "tex": "\\begin{aligned} \\sigma(t,T) &= \\sigma e^{-\\kappa(T-t)}, \\\\ f(t,T) &= f(0,T) + \\tfrac12\\sigma^2\\bigl[B(T)^2 - B(T-t)^2\\bigr] + e^{-\\kappa(T-t)}x_t \\end{aligned}",
  "says": "One number x describes the whole later curve. B(τ) = (1 − e^(−κτ))/κ.",
  "lesson": "16.7"
 },
 {
  "name": "Simple forward rate",
  "tex": "1 + \\tau_iF_i(t) = \\frac{P(t,T_{i-1})}{P(t,T_i)}",
  "says": "Period i runs from T(i−1) to T(i) and is τ(i) years long. Two bonds decide about the rate.",
  "lesson": "16.8"
 },
 {
  "name": "A rate at home",
  "tex": "dF_i = \\sigma_i(t)\\,F_i\\,dW_i \\ \\text{ under } \\mathbb Q^{T_i}",
  "says": "No drift, if you count in the bond that ends with the period.",
  "lesson": "16.8"
 },
 {
  "name": "Drift counted in a later bond T(k), i < k",
  "tex": "\\frac{dF_i}{F_i} = -\\sum_{j=i+1}^{k}\\rho_{ij}\\,\\sigma_i\\sigma_j\\,\\frac{\\tau_jF_j}{1+\\tau_jF_j}\\,dt + \\sigma_i\\,dW_i",
  "says": "Counted in an earlier bond (i > k) the sign is plus, and j runs from k + 1 to i.",
  "lesson": "16.8"
 },
 {
  "name": "Compounded rate",
  "tex": "1 + \\tau_iR_i = \\frac{M_{T_i}}{M_{T_{i-1}}}",
  "says": "What the bank account earns in the period. Before the period begins, its forward rate is F(i).",
  "lesson": "16.8"
 },
 {
  "name": "Variance of the two kinds of rate",
  "tex": "s^2\\,T_{i-1} \\ \\text{ fixed at the start}, \\qquad s^2\\bigl(T_{i-1} + \\tfrac13\\tau_i\\bigr) \\ \\text{ compounded}",
  "says": "All rates move together by s a year, normal moves. Exact for continuously compounded rates.",
  "lesson": "16.8"
 },
 {
  "name": "Caplet",
  "tex": "V = \\tau_i\\,P(0,T_i)\\;\\mathbb E^{T_i}\\bigl[\\max(F_i(T_{i-1})-K,\\,0)\\bigr]",
  "says": "For a loan of 1. The rate is known at the start of the period and paid for at its end.",
  "lesson": "16.9"
 },
 {
  "name": "Cap less floor",
  "tex": "\\text{cap} - \\text{floor} = \\sum_i\\tau_iP(0,T_i)\\,(F_i-K) = A\\,(S-K)",
  "says": "With the same strike and dates. It holds without any model for the rates.",
  "lesson": "16.9"
 },
 {
  "name": "Swap rate and annuity",
  "tex": "S(t) = \\frac{P(t,T_0)-P(t,T_n)}{A(t)}, \\qquad A(t) = \\sum_{i=1}^n\\tau_iP(t,T_i)",
  "says": "One curve. S has no drift if you count in A.",
  "lesson": "16.9"
 },
 {
  "name": "Payer swaption",
  "tex": "V = A(0)\\;\\mathbb E^{A}\\bigl[\\max(S(T_0)-K,\\,0)\\bigr]",
  "says": "For a loan of 1. Payer less receiver is A(0)(S(0) − K).",
  "lesson": "16.9"
 },
 {
  "name": "At the money, moves in points",
  "tex": "V = \\text{factor}\\times\\sigma_N\\sqrt{\\frac{T}{2\\pi}} \\approx 0.4\\times\\text{factor}\\times\\sigma_N\\sqrt T",
  "says": "The factor is τP(0, T(i)) for a caplet and A(0) for a swaption.",
  "lesson": "16.9"
 },
 {
  "name": "Hazard rate",
  "tex": "\\lambda(t) = \\lim_{h \\to 0}\\frac{\\mathbb P(\\tau \\le t + h \\mid \\tau > t)}{h}",
  "says": "τ is the time of default. The chance per year of failing now, given survival until now.",
  "lesson": "17.1"
 },
 {
  "name": "Survival from the hazard rate",
  "tex": "\\mathbb P(\\tau > t) = e^{-\\int_0^t \\lambda(u)\\,du}",
  "says": "Only the area under the hazard rate counts.",
  "lesson": "17.1"
 },
 {
  "name": "Hazard rate and yearly probability",
  "tex": "p = 1 - e^{-\\lambda}, \\qquad \\lambda = -\\log(1-p)",
  "says": "For a hazard rate that is constant during the year. Nearly equal when both are small.",
  "lesson": "17.1"
 },
 {
  "name": "Bond that can default",
  "tex": "V = D(T)\\,\\bigl[\\,G_Q(T) + R\\,(1 - G_Q(T))\\,\\bigr]",
  "says": "One payment of 1 at T, or the share R of it at T after a default. G is the survival curve under Q, and default is independent of interest rates.",
  "lesson": "17.1"
 },
 {
  "name": "Spread, roughly",
  "tex": "s \\approx \\lambda_Q\\,(1 - R)",
  "says": "For a constant hazard rate under Q and a small product of hazard rate and years.",
  "lesson": "17.1"
 },
 {
  "name": "Premium leg",
  "tex": "A = \\sum_i \\Delta\\,D(t_i)\\,G(t_i) + \\int_0^T (u - u^-)\\,D(u)\\,\\lambda(u)\\,G(u)\\,du",
  "says": "For a premium of 1 a year. The second part is the premium owed at a default, where u⁻ is the last payment date before u.",
  "lesson": "17.2"
 },
 {
  "name": "Protection leg",
  "tex": "P = (1-R)\\int_0^T D(u)\\,\\lambda(u)\\,G(u)\\,du",
  "says": "The loss, paid at the default. The probabilities are those in prices.",
  "lesson": "17.2"
 },
 {
  "name": "Par spread",
  "tex": "s = \\frac{P}{A}",
  "says": "The premium that makes both legs equal.",
  "lesson": "17.2"
 },
 {
  "name": "Spread and hazard rate",
  "tex": "s = (1-R)\\,\\lambda",
  "says": "Exact for a constant hazard rate and a premium that is paid all the time. Very close for quarterly premiums with the accrued part.",
  "lesson": "17.2"
 },
 {
  "name": "Value of an old contract",
  "tex": "V = (s_{\\text{now}} - s_{\\text{old}})\\,A_{\\text{now}}",
  "says": "For the buyer of protection, per 1 of notional.",
  "lesson": "17.2"
 },
 {
  "name": "Equity is a call on the firm",
  "tex": "E_T = \\max(V_T - F,\\,0), \\qquad D_T = \\min(V_T,\\,F)",
  "says": "V is the value of the firm and F its debt, due in one payment at T.",
  "lesson": "17.3"
 },
 {
  "name": "Price of the equity",
  "tex": "E = V\\,N(d_1) - Fe^{-rT}N(d_2)",
  "says": "The formula of lesson 11.5, with the firm in place of the share and the debt in place of the strike.",
  "lesson": "17.3"
 },
 {
  "name": "Volatility of the shares",
  "tex": "\\sigma_E = \\frac{V}{E}\\,\\frac{\\partial E}{\\partial V}\\,\\sigma_V",
  "says": "Never smaller than the volatility of the firm, and larger the more debt there is.",
  "lesson": "17.3"
 },
 {
  "name": "Distance to default",
  "tex": "\\mathrm{DD} = \\frac{\\log(V/F) + (\\mu - \\frac12\\sigma_V^2)\\,T}{\\sigma_V\\sqrt T}",
  "says": "With the real growth rate μ. In this model the real chance of default is N(−DD).",
  "lesson": "17.3"
 },
 {
  "name": "One-factor model",
  "tex": "X_i = \\sqrt\\rho\\,M + \\sqrt{1-\\rho}\\;\\varepsilon_i, \\qquad \\text{default if } X_i < \\Phi^{-1}(p)",
  "says": "M is shared by all loans, ε belongs to one loan. All are independent standard normal numbers.",
  "lesson": "17.4"
 },
 {
  "name": "Loss of a very large pool",
  "tex": "p(M) = \\Phi\\!\\left(\\frac{\\Phi^{-1}(p) - \\sqrt\\rho\\,M}{\\sqrt{1-\\rho}}\\right)",
  "says": "The share of the loans that fails, once the common factor is known.",
  "lesson": "17.4"
 },
 {
  "name": "Distribution of the loss",
  "tex": "\\mathbb P(L \\le x) = \\Phi\\!\\left(\\frac{\\sqrt{1-\\rho}\\,\\Phi^{-1}(x) - \\Phi^{-1}(p)}{\\sqrt\\rho}\\right)",
  "says": "For infinitely many equal loans with the same p and ρ, and nothing recovered.",
  "lesson": "17.4"
 },
 {
  "name": "Loss of a slice",
  "tex": "\\frac{1}{b-a}\\,\\mathbb E\\bigl[\\min(\\max(L-a,\\,0),\\;b-a)\\bigr]",
  "says": "Average loss of the slice from a to b, as a share of the slice.",
  "lesson": "17.4"
 },
 {
  "name": "Exposure",
  "tex": "E(t) = \\max(V(t),\\,0)",
  "says": "V is the value of all netted trades to you.",
  "lesson": "17.5"
 },
 {
  "name": "CVA",
  "tex": "\\mathrm{CVA} = (1-R)\\sum_i \\mathbb E^{\\mathbb Q}\\bigl[D(t_i)\\,E(t_i)\\bigr]\\,\\bigl(G(t_{i-1}) - G(t_i)\\bigr)",
  "says": "Loss share, times average exposure in today's money, times the chance of a failure in each period. Needs independence of default and exposure, and a known R.",
  "lesson": "17.5"
 },
 {
  "name": "Quick estimate",
  "tex": "\\mathrm{CVA} \\approx \\text{spread} \\times \\text{risky annuity} \\times \\text{average exposure}",
  "says": "For a constant hazard rate, independent of the exposure.",
  "lesson": "17.5"
 },
 {
  "name": "Exposure with late collateral",
  "tex": "\\mathbb E[E] \\approx \\sigma_V\\sqrt{\\frac{\\delta}{2\\pi}}",
  "says": "Both sides deposit in full, the last deposit covers the value of δ years ago, and the value moves like a normal number without drift.",
  "lesson": "17.5"
 },
 {
  "name": "Funding valuation adjustment",
  "tex": "\\mathrm{FVA} \\approx s\\int_0^T \\mathbb E^{\\mathbb Q}\\bigl[D(t)\\,V(t)\\bigr]\\,dt",
  "says": "Extra interest at the spread s on the value V of a contract without margin, hedged with margin. Borrowing and lending at the same spread, and nobody fails.",
  "lesson": "17.6"
 },
 {
  "name": "Exact form",
  "tex": "V_0 - V_0^F = \\int_0^T \\mathbb E^{\\mathbb Q}\\bigl[D(t)\\,s\\,V^F(t)\\bigr]\\,dt",
  "says": "Vᶠ discounts at the overnight rate plus s. Never subtract the FVA and discount at your own rate as well.",
  "lesson": "17.6"
 },
 {
  "name": "Fair borrowing rate",
  "tex": "1 + r + s = \\frac{1+r}{1 - q(1-R)}",
  "says": "For one year, a chance q to fail and a recovery R. This s holds only the danger of failing.",
  "lesson": "17.6"
 },
 {
  "name": "Price at which shareholders break even",
  "tex": "K_S = \\frac{X}{1+r+s}, \\qquad K_{\\text{all}} = \\frac{X}{1+r}",
  "says": "For a sure payment X in one year, bought with borrowed money. The difference goes to the old creditors.",
  "lesson": "17.6"
 },
 {
  "name": "Certainty equivalent",
  "tex": "u(C) = \\mathbb E[u(W)]",
  "says": "C is the sure wealth that is as good as the risky wealth W. For a concave u it is at most the average of W.",
  "lesson": "18.1"
 },
 {
  "name": "Half the variance",
  "tex": "C \\approx \\mathbb E[W] - \\tfrac12\\,A\\,\\operatorname{Var}(W), \\qquad A = -\\frac{u''}{u'}",
  "says": "For risks that are small against wealth. Exact for exponential utility and normal wealth.",
  "lesson": "18.1"
 },
 {
  "name": "Power utility",
  "tex": "u(w) = \\frac{w^{1-\\gamma}}{1-\\gamma}, \\quad \\gamma \\ne 1; \\qquad u(w) = \\ln w, \\quad \\gamma = 1",
  "says": "Relative risk aversion γ at every wealth. Only for positive wealth.",
  "lesson": "18.1"
 },
 {
  "name": "How much to hold",
  "tex": "x^* = \\frac{\\mu}{\\gamma\\,\\sigma^2}",
  "says": "The share of wealth that maximises xμ − ½γx²σ², with μ the average return above cash.",
  "lesson": "18.1"
 },
 {
  "name": "Frontier without cash",
  "tex": "\\sigma^2(m) = \\frac1a + \\frac ad\\Bigl(m - \\frac ba\\Bigr)^2, \\quad a = \\mathbf 1^\\top\\Sigma^{-1}\\mathbf 1,\\; b = \\mathbf 1^\\top\\Sigma^{-1}\\mu,\\; c = \\mu^\\top\\Sigma^{-1}\\mu,\\; d = ac - b^2",
  "says": "Lowest variance for the average return m. Needs a positive definite Σ, averages that are not all equal, and short positions allowed.",
  "lesson": "18.2"
 },
 {
  "name": "Best holdings",
  "tex": "w^* = \\frac1\\gamma\\,\\Sigma^{-1}(\\mu - r\\mathbf 1)",
  "says": "Maximises the average minus γ/2 times the variance, with cash at the rate r for lending and borrowing. The rest of the money is in cash.",
  "lesson": "18.2"
 },
 {
  "name": "Tangency portfolio",
  "tex": "t = \\frac{\\Sigma^{-1}(\\mu - r\\mathbf 1)}{\\mathbf 1^\\top\\Sigma^{-1}(\\mu - r\\mathbf 1)}",
  "says": "The best mix without cash. It exists as the best one if r is below the average return of the safest mix.",
  "lesson": "18.2"
 },
 {
  "name": "Best ratio",
  "tex": "S = \\sqrt{(\\mu - r\\mathbf 1)^\\top\\Sigma^{-1}(\\mu - r\\mathbf 1)}",
  "says": "The largest average return above cash for one unit of volatility that any portfolio of these funds can have.",
  "lesson": "18.2"
 },
 {
  "name": "CAPM",
  "tex": "\\mu_i - r = \\beta_i\\,(\\mu_M - r), \\qquad \\beta_i = \\frac{\\operatorname{Cov}(R_i, R_M)}{\\operatorname{Var}(R_M)}",
  "says": "Average return of asset i if everybody holds the best mix of the same assets with the same beliefs. M is the portfolio of all risky assets.",
  "lesson": "18.3"
 },
 {
  "name": "Share of the risk",
  "tex": "\\sum_i w_i\\beta_i = 1",
  "says": "The weight times the beta is the part of the portfolio's variance that comes from asset i.",
  "lesson": "18.3"
 },
 {
  "name": "Error of a measured alpha",
  "tex": "\\operatorname{se}(\\hat\\alpha) \\approx \\frac{\\sigma_e}{\\sqrt T}\\sqrt{1 + \\frac{\\bar r_M^2}{s_M^2}}",
  "says": "Own risk a year divided by the root of the number of years. In the second factor the average and the spread of the market are those of one period of the data, so for monthly data it is close to 1. It needs independent residuals with a constant variance.",
  "lesson": "18.3"
 },
 {
  "name": "Arbitrage pricing, no residuals",
  "tex": "\\mu - r\\mathbf 1 = B\\lambda",
  "says": "Exact if returns are averages plus exposures times factors, with nothing left over, and no riskless profit exists.",
  "lesson": "18.3"
 },
 {
  "name": "Arbitrage pricing with residuals",
  "tex": "\\sum_i \\frac{\\alpha_i^2}{\\sigma_i^2} \\le S^2",
  "says": "If no portfolio has a ratio above S, only few assets can be far from the line. It needs uncorrelated residuals and short positions.",
  "lesson": "18.3"
 },
 {
  "name": "Factor model",
  "tex": "R = \\alpha + Bf + \\varepsilon",
  "says": "Returns of n assets from K factors. B is n by K and holds the exposures. The residuals have average 0 and are uncorrelated with the factors.",
  "lesson": "18.4"
 },
 {
  "name": "Covariances from factors",
  "tex": "\\Sigma = BFB^\\top + D",
  "says": "F is the K by K covariance matrix of the factors. D is diagonal if the residuals are uncorrelated with each other.",
  "lesson": "18.4"
 },
 {
  "name": "Numbers needed",
  "tex": "nK + \\tfrac{K(K+1)}2 + n \\quad\\text{instead of}\\quad \\tfrac{n(n+1)}2",
  "says": "For 500 assets and 5 factors, 3,015 instead of 125,250.",
  "lesson": "18.4"
 },
 {
  "name": "Risk of a portfolio",
  "tex": "w^\\top\\Sigma\\,w = x^\\top F x + w^\\top D\\,w, \\qquad x = B^\\top w",
  "says": "Factor part and own part. x holds the exposures of the portfolio.",
  "lesson": "18.4"
 },
 {
  "name": "Share of one factor",
  "tex": "x_k\\,(Fx)_k",
  "says": "Adds up to the factor part. It can be negative if factors are correlated, and it is only one of several ways to divide the common terms.",
  "lesson": "18.4"
 },
 {
  "name": "Factor returns of one day",
  "tex": "\\hat f = (B^\\top D^{-1}B)^{-1}B^\\top D^{-1} r",
  "says": "Weighted regression of the returns of all assets on their given exposures.",
  "lesson": "18.4"
 },
 {
  "name": "What an estimated mix is worth",
  "tex": "\\frac1{2\\gamma}\\Bigl(S^2 - \\frac nT\\Bigr) \\quad\\text{and not}\\quad \\frac{S^2}{2\\gamma}",
  "says": "Average worth above cash of the plug-in portfolio of n assets from T years. It needs a known covariance matrix and independent years. The returns need not be normal.",
  "lesson": "18.5"
 },
 {
  "name": "Best scale",
  "tex": "c^* = \\frac{S^2}{S^2 + n/T}",
  "says": "The part of the plug-in portfolio that is best on average, under the same conditions.",
  "lesson": "18.5"
 },
 {
  "name": "Worst case",
  "tex": "\\min_e w^\\top e = w^\\top\\hat e - \\kappa\\sqrt{w^\\top\\Omega\\,w}",
  "says": "Over all e with (e − ê)ᵀ Ω⁻¹ (e − ê) ≤ κ².",
  "lesson": "18.5"
 },
 {
  "name": "Averages behind a portfolio",
  "tex": "\\Pi = \\gamma\\,\\Sigma\\,w_M",
  "says": "Reverse optimisation: with these averages above cash, the portfolio w_M is the best one for the risk aversion γ.",
  "lesson": "18.5"
 },
 {
  "name": "Black-Litterman",
  "tex": "\\bar e = \\Pi + \\tau\\Sigma P^\\top\\bigl(P\\,\\tau\\Sigma P^\\top + \\Omega\\bigr)^{-1}(q - P\\Pi)",
  "says": "New averages after k views Pe = q with error covariances Ω. P is k by n, q has k entries, Ω is k by k.",
  "lesson": "18.5"
 },
 {
  "name": "Risk contributions",
  "tex": "\\sigma(w) = \\sum_i w_i\\,\\frac{\\partial\\sigma}{\\partial w_i} = \\sum_i \\frac{w_i(\\Sigma w)_i}{\\sigma(w)}",
  "says": "Euler's theorem: volatility doubles if all weights double, so the parts add up to the whole.",
  "lesson": "18.6"
 },
 {
  "name": "Portfolio with a risk budget",
  "tex": "\\min_{y > 0}\\ \\tfrac12\\,y^\\top\\Sigma\\,y - \\sum_i b_i\\ln y_i",
  "says": "For a positive definite Σ and positive budgets that add up to 1 it has exactly one solution. Divided by its sum it is the only long portfolio whose risk shares are the budgets b.",
  "lesson": "18.6"
 },
 {
  "name": "Inverse volatility",
  "tex": "w_i = \\frac{1/\\sigma_i}{\\sum_j 1/\\sigma_j}",
  "says": "The equal risk portfolio if every asset has the same sum of correlations with all the others. With two assets that is always so.",
  "lesson": "18.6"
 },
 {
  "name": "Distance from a correlation",
  "tex": "d_{ij} = \\sqrt{\\tfrac12(1 - \\rho_{ij})}",
  "says": "0 for a correlation of 1, about 0.71 for 0, and 1 for −1.",
  "lesson": "18.6"
 },
 {
  "name": "Split between two halves",
  "tex": "a = 1 - \\frac{V_1}{V_1 + V_2}",
  "says": "The part of the money for the first half. V is the variance of a half with weights in proportion to 1 over the variance.",
  "lesson": "18.6"
 },
 {
  "name": "Growth rate of a repeated bet",
  "tex": "G(f) = \\mathbb E[\\ln(1 + fX)], \\qquad \\tfrac1n\\ln\\frac{W_n}{W_0} \\to G(f)",
  "says": "f is the share of wealth at stake, X the gain per unit. Almost surely, for independent rounds with the same known chances and a finite average.",
  "lesson": "18.7"
 },
 {
  "name": "Kelly share of a bet",
  "tex": "f^* = \\frac pa - \\frac qb",
  "says": "Win b with chance p or lose a with chance q = 1 − p, per unit at stake. Nothing if this is not positive.",
  "lesson": "18.7"
 },
 {
  "name": "Kelly share of a fund",
  "tex": "x^* = \\frac{\\mu}{\\sigma^2}, \\qquad g^* = r + \\tfrac12\\Bigl(\\frac\\mu\\sigma\\Bigr)^2",
  "says": "μ is the average return above cash. For constant μ and σ, no jumps and steady rebalancing. It is the case γ = 1 of μ/(γσ²).",
  "lesson": "18.7"
 },
 {
  "name": "Growth at k times Kelly",
  "tex": "g = r + S^2\\Bigl(k - \\frac{k^2}2\\Bigr), \\qquad S = \\frac\\mu\\sigma",
  "says": "Half of Kelly keeps three quarters of the extra growth. Twice Kelly keeps nothing.",
  "lesson": "18.7"
 },
 {
  "name": "Ever down to the part y",
  "tex": "\\mathbb P(\\text{ever below } y) = y^{\\,2/k-1}, \\qquad 0 < k < 2",
  "says": "For wealth measured against cash, with 0 < y < 1, constant μ and σ and no jumps. With full Kelly the chance to halve one day is one half.",
  "lesson": "18.7"
 },
 {
  "name": "Kelly with an estimated average",
  "tex": "\\mathbb E[g] = r + S^2\\Bigl(k - \\frac{k^2}2\\Bigr) - \\frac{k^2}{2T}",
  "says": "The share is k times the estimate from T earlier years, the volatility is known. The best k is S²/(S² + 1/T).",
  "lesson": "18.7"
 },
 {
  "name": "Merton share",
  "tex": "x^* = \\frac{\\mu}{\\gamma\\sigma^2}",
  "says": "Share of wealth in the fund at every moment. μ is the average above cash. For constant μ, σ and r, power utility, trading at every moment without costs.",
  "lesson": "18.8"
 },
 {
  "name": "HJB equation of the portfolio problem",
  "tex": "v_t + \\max_x\\bigl\\{(r + x\\mu)\\,w\\,v_w + \\tfrac12x^2\\sigma^2w^2\\,v_{ww}\\bigr\\} = 0",
  "says": "v is the best expected utility from wealth w at time t, with v = u on the last day.",
  "lesson": "18.8"
 },
 {
  "name": "Sure rate of a constant share",
  "tex": "c(x) = r + x\\mu - \\tfrac12\\gamma x^2\\sigma^2",
  "says": "Exact for power utility and a share that is kept at every moment. The best value is r + μ²/(2γσ²).",
  "lesson": "18.8"
 },
 {
  "name": "Trade that brings the share back",
  "tex": "\\text{bought} = -x(1 - x)\\,R\\;W",
  "says": "R is the return of the fund minus that of cash over the period, W the wealth at its start. Below 100% it buys after falls, above 100% it sells.",
  "lesson": "18.8"
 },
 {
  "name": "Worth of an estimated share",
  "tex": "\\mathbb E[c] - r = \\frac{1}{2\\gamma}\\Bigl(S^2 - \\frac1T\\Bigr), \\qquad S = \\frac\\mu\\sigma",
  "says": "The share comes from T earlier years, and the volatility is known. Below 1/S² years it is worse than cash.",
  "lesson": "18.8"
 },
 {
  "name": "Value at Risk",
  "tex": "\\mathrm{VaR}_\\alpha(L) = \\inf\\{x : \\mathbb P(L \\le x) \\ge \\alpha\\}",
  "says": "The smallest loss level that is not passed with probability α or more. L is a loss, so a positive number is bad.",
  "lesson": "18.9"
 },
 {
  "name": "Value at Risk, normal",
  "tex": "\\mathrm{VaR}_\\alpha = -\\mu + z_\\alpha\\,\\sigma, \\qquad z_{0.99} = 2.326",
  "says": "For a normal profit with average μ and standard deviation σ over the period.",
  "lesson": "18.9"
 },
 {
  "name": "Error of an estimated quantile",
  "tex": "\\mathrm{SE}(\\hat q_\\alpha) \\approx \\frac{1}{f(q_\\alpha)}\\sqrt{\\frac{\\alpha(1-\\alpha)}{n}}",
  "says": "For n independent days and a density f that is positive and continuous at the quantile. Large in the tail, since f is small there.",
  "lesson": "18.9"
 },
 {
  "name": "Square root of time",
  "tex": "\\mathrm{VaR}(h) = \\sqrt h\\;\\mathrm{VaR}(1)",
  "says": "Exact for independent normal days with the same spread and average zero. Otherwise a rough guide.",
  "lesson": "18.9"
 },
 {
  "name": "Expected shortfall",
  "tex": "\\mathrm{ES}_\\alpha(L) = \\frac{1}{1-\\alpha}\\int_\\alpha^1 \\mathrm{VaR}_u(L)\\,du",
  "says": "Average of the worst part 1 − α of the outcomes. L is the loss, and its average loss must be finite.",
  "lesson": "18.10"
 },
 {
  "name": "Expected shortfall from the limit",
  "tex": "\\mathrm{ES}_\\alpha = q + \\frac{\\mathbb E[(L-q)^+]}{1-\\alpha}, \\qquad q = \\mathrm{VaR}_\\alpha",
  "says": "Also right for lists and for losses with few values.",
  "lesson": "18.10"
 },
 {
  "name": "Expected shortfall of a normal loss",
  "tex": "\\mathrm{ES}_\\alpha = -\\mu + \\sigma\\,\\frac{\\varphi(z_\\alpha)}{1-\\alpha}",
  "says": "μ is the average profit, σ the standard deviation, z the normal quantile. The factor is 2.665 for 99% and 2.338 for 97.5%.",
  "lesson": "18.10"
 },
 {
  "name": "Expected shortfall as a search over weights",
  "tex": "\\mathrm{ES}_\\alpha(L) = \\max\\Bigl\\{\\mathbb E[LZ] : 0 \\le Z \\le \\tfrac{1}{1-\\alpha},\\ \\mathbb E[Z] = 1\\Bigr\\}",
  "says": "This form shows at once that expected shortfall is subadditive.",
  "lesson": "18.10"
 },
 {
  "name": "Breaks in a year",
  "tex": "\\mathbb P(N \\ge k) = \\sum_{j \\ge k}\\binom nj(1-\\alpha)^j\\alpha^{n-j}",
  "says": "For n independent days and a right limit at the level α.",
  "lesson": "18.10"
 },
 {
  "name": "Generalised Pareto tail",
  "tex": "\\mathbb P(L - u > y \\mid L > u) \\approx \\Bigl(1 + \\frac{\\xi y}{\\beta}\\Bigr)^{-1/\\xi}",
  "says": "For a high threshold u. With ξ = 0 read it as e^(−y/β).",
  "lesson": "18.11"
 },
 {
  "name": "Loss that is passed with the chance p",
  "tex": "x_p = u + \\frac\\beta\\xi\\Bigl[\\Bigl(\\frac p{p_u}\\Bigr)^{-\\xi} - 1\\Bigr]",
  "says": "p_u is the share of the days beyond the threshold, and p is smaller than p_u.",
  "lesson": "18.11"
 },
 {
  "name": "Expected shortfall in the tail",
  "tex": "\\mathrm{ES} = \\frac{x_p + \\beta - \\xi u}{1 - \\xi}",
  "says": "At the level 1 − p, for ξ below 1.",
  "lesson": "18.11"
 },
 {
  "name": "Error of the shape",
  "tex": "\\mathrm{se}(\\hat\\xi) \\approx \\frac{1 + \\xi}{\\sqrt m}",
  "says": "m is the number of excesses. For independent days, a high threshold and ξ above −1/2.",
  "lesson": "18.11"
 },
 {
  "name": "Record beaten",
  "tex": "\\mathbb P(\\text{worst of the next } m > \\text{worst of the last } n) = \\frac m{n + m}",
  "says": "For independent days from one distribution without ties.",
  "lesson": "18.11"
 },
 {
  "name": "Reverse stress test",
  "tex": "x^* = -K\\,\\frac{\\Sigma w}{w^\\top\\Sigma w}, \\qquad d = \\frac K{\\sqrt{w^\\top\\Sigma w}}",
  "says": "Most likely move with loss K for a book with weights w and normal moves with covariance Σ, and its distance in standard deviations.",
  "lesson": "18.11"
 },
 {
  "name": "Standardised signal",
  "tex": "z_t = \\frac{x_t - m_t}{d_t}, \\qquad m_t, d_t \\text{ from } x_{t-w}, \\dots, x_{t-1}",
  "says": "How unusual today is, measured with the days before today only.",
  "lesson": "19.1"
 },
 {
  "name": "Gain of a rule",
  "tex": "g_{t+1} = h_t\\, r_{t+1}",
  "says": "What is held through day t + 1 was decided with the data of day t.",
  "lesson": "19.1"
 },
 {
  "name": "What a signal is worth",
  "tex": "\\mathbb E[s_t\\, r_{t+1}] = \\rho\\,\\sigma, \\qquad S \\approx \\rho\\sqrt{252}",
  "says": "For a signal with mean 0 and spread 1 that has the correlation ρ with the next return. The second part needs small ρ, signal and return close to jointly normal, and gains that are uncorrelated from day to day.",
  "lesson": "19.1"
 },
 {
  "name": "Today inside its own yardstick",
  "tex": "|z| \\le \\frac{n-1}{\\sqrt n}",
  "says": "The largest possible z-score of a value that is one of the n values it is measured with.",
  "lesson": "19.1"
 },
 {
  "name": "Net gain of a rule",
  "tex": "g_{t+1} = H_t\\,r_{t+1} - c\\,|H_t - H_{t-1}|",
  "says": "What the holding earns, minus the cost c for each unit traded to get there.",
  "lesson": "19.2"
 },
 {
  "name": "Noise pays the costs",
  "tex": "\\mathbb E\\Bigl[\\sum_t g_t\\Bigr] = -c\\;\\mathbb E[\\text{units traded}]",
  "says": "If the returns have mean zero given what is known, no bounded rule that uses only known things earns anything on average before costs.",
  "lesson": "19.2"
 },
 {
  "name": "What a wrong date earns",
  "tex": "\\mathbb E[\\operatorname{sign}(B)\\,A] = \\rho\\,\\sigma\\sqrt{2/\\pi}",
  "says": "The daily gain in A for someone who knows the direction of B on the same day. For normal moves with correlation ρ.",
  "lesson": "19.2"
 },
 {
  "name": "Overlapping returns",
  "tex": "\\text{true error} \\approx \\sqrt h \\times \\text{naive error}",
  "says": "For an average of h-day returns that start every day, if the daily returns are independent and the record is long.",
  "lesson": "19.2"
 },
 {
  "name": "Error of a Sharpe ratio",
  "tex": "\\operatorname{SE}(\\hat S) \\approx \\frac{1}{\\sqrt Y}\\sqrt{1 - \\gamma\\,s + \\frac{\\kappa-1}{4}\\,s^2}",
  "says": "Y years, s the ratio of one period, γ the skewness and κ the kurtosis of the returns. For independent, equally distributed returns with a finite fourth moment, and a long record.",
  "lesson": "19.3"
 },
 {
  "name": "Error for normal returns",
  "tex": "\\operatorname{SE}(\\hat S) \\approx \\sqrt{\\frac{1}{Y}\\Bigl(1 + \\frac{S^2}{2q}\\Bigr)}",
  "says": "With q periods in a year. For daily data the second term hardly matters.",
  "lesson": "19.3"
 },
 {
  "name": "Distance below the high",
  "tex": "\\mathbb P(D > d) = e^{-2Sd/\\sigma}",
  "says": "In the long run, for a log value that is a Brownian motion with drift, yearly ratio S > 0 and volatility σ.",
  "lesson": "19.3"
 },
 {
  "name": "Best of N useless strategies",
  "tex": "\\mathbb E[\\text{best}] = \\frac{e_N}{\\sqrt Y} \\le \\sqrt{\\frac{2\\ln N}{Y}}",
  "says": "e_N is the expected largest of N standard normal numbers: 1.54 for 10, 2.51 for 100, 3.24 for 1,000 independent ones. The upper limit holds for linked ones too.",
  "lesson": "19.3"
 },
 {
  "name": "What is left of a winner",
  "tex": "\\mathbb E[S \\mid \\hat S] = \\frac{\\tau^2}{\\tau^2 + e^2}\\;\\hat S",
  "says": "For true ratios that are normal with mean 0 and spread τ, and an independent error with spread e.",
  "lesson": "19.3"
 },
 {
  "name": "Following the whole move",
  "tex": "\\sum_t X_t\\,r_{t+1} = \\tfrac12\\Bigl(X_T^2 - \\sum_t r_t^2\\Bigr)",
  "says": "Hold the move since the start. The gain is half the squared total move minus half the sum of the squared single moves. True for every path.",
  "lesson": "19.4"
 },
 {
  "name": "Ranking and following",
  "tex": "\\text{across} = \\text{over time} - \\text{the average share over time}",
  "says": "True on each day, for holdings that are linear in the past return. Followed by averages it gives the three sources of a ranking profit.",
  "lesson": "19.4"
 },
 {
  "name": "Three sources of a ranking",
  "tex": "\\bar\\gamma - \\gamma_m + \\operatorname{Var}(\\mu_i)",
  "says": "Average own memory of the shares, minus the memory of the average share, plus the spread of the average returns.",
  "lesson": "19.4"
 },
 {
  "name": "Fading a gap",
  "tex": "\\mathbb E[-u_t\\,\\Delta u_{t+1}] = (1-\\varphi)\\operatorname{Var}(u)",
  "says": "The average daily gain of holding minus the gap, if the gap is a stationary AR(1) with mean zero and share φ kept from day to day.",
  "lesson": "19.4"
 },
 {
  "name": "Drift apart without a pull",
  "tex": "\\sigma\\sqrt{2(1-\\rho)\\,n}",
  "says": "Spread of the gap after n independent days, for two shares with daily spread σ and correlation ρ of their moves.",
  "lesson": "19.5"
 },
 {
  "name": "Gap in spreads",
  "tex": "z_t = \\frac{Y_t - \\beta X_t - m}{d}",
  "says": "Slope β, level m and width d come from days before the trade.",
  "lesson": "19.5"
 },
 {
  "name": "Length of a cycle",
  "tex": "C(a) = \\frac1\\kappa\\sqrt{\\frac{\\pi}{2}}\\int_0^a e^{x^2/2}\\,dx",
  "says": "Average time from the level out to a band of a spreads on either side and back, for an Ornstein-Uhlenbeck gap with speed κ that is watched all the time.",
  "lesson": "19.5"
 },
 {
  "name": "Best entry band",
  "tex": "\\int_0^a e^{x^2/2}\\,dx = (a-c)\\,e^{a^2/2}",
  "says": "Maximises the gain per day for a round trip cost of c spreads. The speed of the gap is not in it.",
  "lesson": "19.5"
 },
 {
  "name": "Fundamental law",
  "tex": "\\text{ratio of a year} \\approx \\rho\\,\\sqrt{N T}",
  "says": "ρ is the correlation of forecast and outcome, N the number of shares, T the number of periods in a year. For small ρ and unlinked bets, held in proportion to the forecast.",
  "lesson": "19.6"
 },
 {
  "name": "Correlation of two bets",
  "tex": "q \\cdot c",
  "says": "Correlation of the two signals times correlation of the two unexplained returns.",
  "lesson": "19.6"
 },
 {
  "name": "What N linked shares are worth",
  "tex": "N_{\\text{eff}} = \\frac{N}{1 + (N-1)\\,q\\,c} < \\frac{1}{q\\,c}",
  "says": "For any two shares with signal correlation q and return correlation c, both positive. No number of shares is worth more than 1/(qc).",
  "lesson": "19.6"
 },
 {
  "name": "Ranks of normal numbers",
  "tex": "\\rho_{\\text{rank}} = \\frac{6}{\\pi}\\arcsin\\frac{\\rho}{2}",
  "says": "Rank correlation of two jointly normal numbers with ordinary correlation ρ. For small ρ about 0.95 ρ.",
  "lesson": "19.6"
 },
 {
  "name": "Time in the queue",
  "tex": "\\sum_{k=0}^{a} \\frac{1}{\\mu + k\\,\\theta}",
  "says": "Average time until your order is filled with a orders ahead. Market orders come at the rate μ, each waiting order leaves at the rate θ, and the price stays the best one.",
  "lesson": "19.7"
 },
 {
  "name": "Roll's spread",
  "tex": "s = 2\\sqrt{-\\operatorname{Cov}(\\Delta p_t, \\Delta p_{t+1})}",
  "says": "The spread read from trade prices. Buy or sell must be a fair coin each time, independent of the news, and the spread constant. No answer if the covariance is positive.",
  "lesson": "19.7"
 },
 {
  "name": "Roll's spread with followers",
  "tex": "s\\,(1-\\varphi)",
  "says": "What the formula reports if the sides of trades in a row have the correlation φ and the memory fades by the factor φ per trade.",
  "lesson": "19.7"
 },
 {
  "name": "Self-exciting rate",
  "tex": "\\lambda_t = \\mu + \\sum_{t_i < t} n\\beta\\,e^{-\\beta(t-t_i)}",
  "says": "Each event lifts the rate by nβ, and the lift fades at the speed β. n < 1 is the number of events that one event calls.",
  "lesson": "19.7"
 },
 {
  "name": "Averages of a self-exciting process",
  "tex": "\\Lambda = \\frac{\\mu}{1-n}, \\quad \\frac{\\operatorname{Var} N}{\\mathbb E N} \\to \\frac{1}{(1-n)^2}",
  "says": "Average rate, and variance of the count in a long window divided by its average. For a Poisson process the ratio is 1.",
  "lesson": "19.7"
 },
 {
  "name": "Quotes that earn nothing",
  "tex": "\\text{ask} = \\mathbb E[V \\mid \\text{buy}], \\quad \\text{bid} = \\mathbb E[V \\mid \\text{sale}]",
  "says": "For a maker neutral to risk, without costs, who breaks even on each customer.",
  "lesson": "19.8"
 },
 {
  "name": "Spread from ignorance",
  "tex": "s = \\frac{4\\pi p(1-p)}{1-\\pi^2(2p-1)^2}\\,(V_H - V_L)",
  "says": "Two possible values, a share π of customers who know, belief p in the high value. At p = ½ it is π(V_H − V_L).",
  "lesson": "19.8"
 },
 {
  "name": "Money of a maker",
  "tex": "\\sum_{\\text{trades}} \\delta + \\sum_t q_t\\,(S_{t+1}-S_t)",
  "says": "What the trades earn against the middle price, plus the moves of the shares held. Always true.",
  "lesson": "19.8"
 },
 {
  "name": "Reservation price",
  "tex": "r = S - q\\,\\gamma\\sigma^2\\,(T-t)",
  "says": "Exact for exponential utility, a normal price without drift, and somebody who does not trade again. An approximation for a maker who does.",
  "lesson": "19.8"
 },
 {
  "name": "Avellaneda-Stoikov spread",
  "tex": "\\gamma\\sigma^2(T-t) + \\frac2\\gamma\\ln\\Bigl(1+\\frac\\gamma k\\Bigr)",
  "says": "Approximate distance from bid to ask, for customers who arrive at the rate A·exp(−kδ) on each side. No jumps, no drift.",
  "lesson": "19.8"
 },
 {
  "name": "Bill of a plan",
  "tex": "C = cX + \\tfrac12gX^2 + \\eta\\int_0^T v_t^2\\,dt - \\sigma\\int_0^T x_t\\,dB_t",
  "says": "x is what is left, v the speed, c half the spread plus fees, g the permanent and η the temporary impact.",
  "lesson": "19.9"
 },
 {
  "name": "Best plan (Almgren and Chriss)",
  "tex": "x_t = X\\,\\frac{\\sinh(\\kappa(T-t))}{\\sinh(\\kappa T)}, \\qquad \\kappa = \\sqrt{\\frac{\\lambda\\sigma^2}{\\eta}}",
  "says": "For impact in proportion to the speed and a price without drift. 1/κ is the time scale of the sale.",
  "lesson": "19.9"
 },
 {
  "name": "Best speed at every moment",
  "tex": "v = \\kappa\\coth(\\kappa(T-t))\\,x",
  "says": "Without risk aversion it is x/(T − t), and without a deadline κx.",
  "lesson": "19.9"
 },
 {
  "name": "Best speed without a deadline",
  "tex": "\\min_v\\Bigl(f(v) + \\frac{\\lambda\\sigma^2x^2}{v}\\Bigr)",
  "says": "f(v) is the price given up at the speed v. It works for every shape of the impact.",
  "lesson": "19.9"
 },
 {
  "name": "Square root law",
  "tex": "\\Delta = Y\\sigma\\sqrt{\\frac QV}",
  "says": "Price move of an order of Q shares, with the day's volatility σ and volume V. Y is of order one. For orders between about 0.1% and 10% of the volume.",
  "lesson": "19.9"
 },
 {
  "name": "Best size of an idea",
  "tex": "Q^* = V\\Bigl(\\frac{e}{Y\\sigma}\\Bigr)^2",
  "says": "e is the expected gain per share before costs. At this size the impact takes two thirds of it.",
  "lesson": "19.9"
 },
 {
  "name": "Best mix of signals",
  "tex": "m = \\sigma\\,\\rho^\\top C^{-1} z, \\qquad \\text{IC} = \\sqrt{\\rho^\\top C^{-1}\\rho}",
  "says": "The signals z have average 0, spread 1 and correlations C. ρ holds their correlations with the next return, σ is its spread. It is the best forecast among all weighted sums.",
  "lesson": "19.10"
 },
 {
  "name": "Trading rate",
  "tex": "k\\,a^2 + a = 1, \\qquad k = \\lambda/\\gamma",
  "says": "For costs that grow with the square of a trade, in proportion to risk, and hardly any discounting. λ is the cost of trading and γ the price of risk.",
  "lesson": "19.10"
 },
 {
  "name": "Aim",
  "tex": "J_t = \\sum_{j\\ge0} a(1-a)^j\\,\\mathbb E[M_{t+j}\\mid\\mathcal F_t]",
  "says": "Average of the targets to come. Trade the part a of the gap between the aim and what you hold.",
  "lesson": "19.10"
 },
 {
  "name": "Aim of a fading signal",
  "tex": "J_t = \\frac{a}{1-(1-a)\\varphi}\\,M_t",
  "says": "If on average the share φ of the target is left after each day.",
  "lesson": "19.10"
 },
 {
  "name": "Two errors of a regression",
  "tex": "\\begin{aligned} \\text{own rows:}&\\quad B + \\sigma^2\\bigl(1 - \\tfrac pn\\bigr) \\\\ \\text{new rows:}&\\quad B + \\sigma^2\\bigl(1 + \\tfrac pn\\bigr) \\end{aligned}",
  "says": "Average squared miss of a least-squares fit with p columns on n rows. B is what the columns cannot follow. New results at the same inputs, unlinked errors with equal variance σ².",
  "lesson": "20.1"
 },
 {
  "name": "R² on new rows",
  "tex": "R^2_{\\text{new}} \\approx R^2 - (1-R^2)\\,\\frac pn",
  "says": "What is left of a true share R² after p slopes have been learned from n rows. The columns contain the whole signal, and the comparison is with forecasting zero.",
  "lesson": "20.1"
 },
 {
  "name": "Break-even record",
  "tex": "n^* = p\\,\\frac{1-R^2}{R^2}",
  "says": "With fewer rows, forecasting zero is better on average. For 20 signals and an R² of 0.5% it is 3,980 days.",
  "lesson": "20.1"
 },
 {
  "name": "Does a column pay?",
  "tex": "|\\beta_j| > \\operatorname{SE}(\\hat\\beta_j)",
  "says": "Keeping a column lowers the average error on new rows only if its true slope is larger than its standard error. For columns that are unrelated to the others.",
  "lesson": "20.1"
 },
 {
  "name": "Ridge slopes",
  "tex": "\\hat\\beta_{\\text{ridge}} = (X^\\top X + \\lambda I)^{-1}X^\\top y",
  "says": "Least squares with λ added on the diagonal. It exists for every λ > 0, also when columns repeat each other.",
  "lesson": "20.2"
 },
 {
  "name": "Ridge on unrelated columns",
  "tex": "\\hat\\beta_j^{\\text{ridge}} = \\frac{n}{n+\\lambda}\\,\\hat\\beta_j",
  "says": "For unrelated columns with average square 1. The penalty counts like λ extra days with the result zero.",
  "lesson": "20.2"
 },
 {
  "name": "Best ridge penalty",
  "tex": "\\lambda^* = \\frac{p\\,\\sigma^2}{\\sum\\beta_j^2} = n^*",
  "says": "For unrelated columns with average square 1: the break-even record of lesson 20.1. On new results it leaves the share n/(n + n*) of R².",
  "lesson": "20.2"
 },
 {
  "name": "Soft threshold",
  "tex": "S(z, \\lambda) = \\operatorname{sign}(z)\\,\\max(\\lvert z\\rvert - \\lambda, 0)",
  "says": "What a penalty λ on the absolute value does to one number z.",
  "lesson": "20.2"
 },
 {
  "name": "Lasso, one slope at a time",
  "tex": "b_j \\leftarrow \\frac{S\\bigl(x_j^\\top r_j,\\ \\lambda\\bigr)}{x_j^\\top x_j}",
  "says": "r_j is what is left of y after all the other columns. For the penalty λ Σ|b| beside half the sum of squares.",
  "lesson": "20.2"
 },
 {
  "name": "What a question brings",
  "tex": "\\Delta = \\frac{n_L\\,n_R}{n_L+n_R}\\,(\\bar y_L - \\bar y_R)^2",
  "says": "The fall of the sum of squared misses when a group is cut into a left and a right part, and each part forecasts its average.",
  "lesson": "20.3"
 },
 {
  "name": "Average of B trees",
  "tex": "\\operatorname{Var}(\\bar T) = \\rho\\,\\sigma_T^2 + \\frac{1-\\rho}{B}\\,\\sigma_T^2",
  "says": "For trees with equal variance and the same correlation ρ between any two. More trees remove only the second part.",
  "lesson": "20.3"
 },
 {
  "name": "Rows left out of a bootstrap sample",
  "tex": "\\Bigl(1 - \\frac1n\\Bigr)^n \\approx e^{-1} = 36.8\\%",
  "says": "The chance that a given row is not in a sample of n draws with replacement.",
  "lesson": "20.3"
 },
 {
  "name": "One round of boosting",
  "tex": "F \\leftarrow F + \\nu\\,h, \\qquad h \\text{ fitted to } y - F",
  "says": "ν is the learning rate. The residual y − F is the direction in which half the squared misses fall fastest.",
  "lesson": "20.3"
 },
 {
  "name": "Which rows are purged",
  "tex": "a - h + 1 \\;\\le\\; i \\;\\le\\; b + h - 1",
  "says": "The test rows are a to b, and the label of row i uses the returns i + 1 to i + h. These rows leave the training data: h − 1 on each side, beside the test rows themselves.",
  "lesson": "20.4"
 },
 {
  "name": "Embargo",
  "tex": "b + h \\;\\le\\; i \\;\\le\\; b + h + e - 1",
  "says": "These e further rows leave the training data too. An embargo is needed only after the test.",
  "lesson": "20.4"
 },
 {
  "name": "Copying two neighbours",
  "tex": "R^2 = 1 - \\frac1h",
  "says": "The score of the average of the labels just before and just after, for labels over h ≥ 2 independent returns with equal variance. There is nothing to forecast in them.",
  "lesson": "20.4"
 },
 {
  "name": "The own answer in an average",
  "tex": "\\operatorname{corr}(\\bar y, y_i) = \\frac{1}{\\sqrt k}",
  "says": "For k uncorrelated results with equal variance. Without the row's own result the correlation is zero.",
  "lesson": "20.5"
 },
 {
  "name": "A price in an adjusted file",
  "tex": "A_t = P_t\\,\\frac{C_t}{C_T}",
  "says": "P is the price paid on day t. C at t counts the shares that one share of the first day has become by day t, and T is the last day of the file. So the splits after day t are in the old price too.",
  "lesson": "20.5"
 },
 {
  "name": "Average wait for one of two walls",
  "tex": "E[\\tau] = w^2",
  "says": "For a walk with fair steps of one, starting in the middle between walls at w and −w, without a time limit.",
  "lesson": "20.5"
 },
 {
  "name": "k-means",
  "tex": "\\min_{c_1,\\dots,c_k}\\ \\sum_i \\min_j\\, (x_i - c_j)^2",
  "says": "Give each point to its nearest centre, then move each centre to the average of its points. Neither step raises the sum.",
  "lesson": "20.6"
 },
 {
  "name": "Forward pass",
  "tex": "\\alpha_t(j) = \\frac{f_j(y_t)\\sum_i \\alpha_{t-1}(i)\\,p_{ij}}{L_t}",
  "says": "Filtered probability of state j. Lₜ is the sum of the top over j. The sum of log Lₜ over all days is the log-likelihood.",
  "lesson": "20.6"
 },
 {
  "name": "Backward pass",
  "tex": "\\beta_t(i) = \\frac{1}{L_{t+1}}\\sum_j p_{ij}\\,f_j(y_{t+1})\\,\\beta_{t+1}(j), \\qquad \\beta_T = 1",
  "says": "How much better the future readings fit if day t was in state i.",
  "lesson": "20.6"
 },
 {
  "name": "Smoothed probability",
  "tex": "\\gamma_t(i) = \\alpha_t(i)\\,\\beta_t(i)",
  "says": "Uses all readings, also those after day t.",
  "lesson": "20.6"
 },
 {
  "name": "One step of Baum-Welch",
  "tex": "p_{ij}^{\\text{new}} = \\frac{\\sum_t \\xi_t(i,j)}{\\sum_{t<T}\\gamma_t(i)}, \\qquad \\mu_j^{\\text{new}} = \\frac{\\sum_t \\gamma_t(j)\\,y_t}{\\sum_t\\gamma_t(j)}",
  "says": "ξₜ(i, j) is the smoothed chance of i on day t and j on day t+1. The new variance of state j is the weighted average of the squared distances from its new mean.",
  "lesson": "20.6"
 },
 {
  "name": "Network with one hidden layer",
  "tex": "y = \\sum_{u=1}^m v_u\\,h\\Bigl(\\sum_d x_d W_{du} + b_u\\Bigr) + c",
  "says": "h is a fixed bend such as tanh. With d inputs and m units there are (d + 2)m + 1 numbers.",
  "lesson": "20.7"
 },
 {
  "name": "Error of straight panels",
  "tex": "\\max\\,\\lvert f - g\\rvert \\le \\tfrac18\\,h^2\\max\\,\\lvert f''\\rvert",
  "says": "For a function with a continuous second derivative and panels of length h. A network with one hinge per panel can do this.",
  "lesson": "20.7"
 },
 {
  "name": "Backpropagation",
  "tex": "\\bar Z = (\\bar y\\,v^\\top)\\circ(1 - A^2), \\quad \\bar W = X^\\top\\bar Z",
  "says": "For tanh units. A bar means: slope of the loss in this quantity. The circle multiplies entry by entry.",
  "lesson": "20.7"
 },
 {
  "name": "One trade with a proportional fee",
  "tex": "H = \\min\\bigl(\\max(H_0,\\ D - \\tfrac{cS}{\\kappa}),\\ D + \\tfrac{cS}{\\kappa}\\bigr)",
  "says": "Best holding if a distance from D costs κ/2 times its square and each traded share costs cS. Near D you do nothing.",
  "lesson": "20.7"
 },
 {
  "name": "Bellman equation",
  "tex": "V_i(s) = \\min_a\\Bigl\\{c_i(s,a) + \\mathbb E\\bigl[V_{i+1}(s')\\mid s,a\\bigr]\\Bigr\\}",
  "says": "For finitely many days, states and actions. Start with the last day and go back. The action that gives the minimum is best.",
  "lesson": "20.8"
 },
 {
  "name": "Q-learning",
  "tex": "Q(s,a) \\leftarrow (1-\\alpha)\\,Q(s,a) + \\alpha\\Bigl[C + \\min_{a'}Q(s',a')\\Bigr]",
  "says": "C is the cost just seen, s′ the next state and α a weight that falls with the number of tries.",
  "lesson": "20.8"
 },
 {
  "name": "Tries for one decision",
  "tex": "n \\approx \\Bigl(\\frac{s}{\\Delta}\\Bigr)^2",
  "says": "So many tries make the error of an average as small as the gap Δ. s is the spread of one bill.",
  "lesson": "20.8"
 },
 {
  "name": "Best sale if every day is alike",
  "tex": "a = \\frac{r+p}{\\eta+r+p}\\,x, \\qquad p' = \\frac{\\eta\\,(r+p)}{\\eta+r+p}",
  "says": "Impact η a², overnight risk r(x − a)², and p x² is the value one day later. On the last day p = η. Parts of lots are allowed.",
  "lesson": "20.8"
 },
 {
  "name": "What a type can hold",
  "tex": "\\text{signed: } -2^{n-1} \\text{ to } 2^{n-1}-1, \\qquad \\text{unsigned: } 0 \\text{ to } 2^{n}-1",
  "says": "For a whole number in n bits. With 32 bits and a sign, the largest one is 2,147,483,647.",
  "lesson": "21.1"
 },
 {
  "name": "Trips to memory for a table",
  "tex": "\\text{along the rows: } \\frac{nm}{L}, \\qquad \\text{down the columns: } nm \\text{ if } n > C",
  "says": "A table with n rows and m columns lies in memory row by row. A line holds L numbers, and C lines fit close by. The line not used for longest makes room.",
  "lesson": "21.1"
 },
 {
  "name": "Copies when a block doubles",
  "tex": "1 + 2 + 4 + \\dots + 2^{k-1} = 2^k - 1 < 2n",
  "says": "Adding n numbers one at a time to a block that starts with room for one, for n of at least 2. The number k is the smallest with 2 to the k at least n.",
  "lesson": "21.1"
 },
 {
  "name": "Welford's update",
  "tex": "m_n = m_{n-1} + \\frac{x_n - m_{n-1}}{n}, \\qquad S_n = S_{n-1} + (x_n - m_{n-1})(x_n - m_n)",
  "says": "The mean and the sum of squared distances after one more number. The sample variance is S divided by n minus 1.",
  "lesson": "21.2"
 },
 {
  "name": "Joining two running results",
  "tex": "S = S_a + S_b + \\delta^2\\,\\frac{n_a n_b}{n_a + n_b}, \\qquad \\delta = m_b - m_a",
  "says": "Two threads have counted their own paths. The last part comes from the gap between their means.",
  "lesson": "21.2"
 },
 {
  "name": "Error with repeated draws",
  "tex": "\\text{true error} = \\sqrt{k} \\times \\text{printed error}",
  "says": "If k threads use the same seed, every path is counted k times. The printed error is too small by the square root of k.",
  "lesson": "21.2"
 },
 {
  "name": "Rows after a join",
  "tex": "\\text{rows} = \\sum_k a_k b_k",
  "says": "The key k appears in a rows of the first table and in b rows of the second. A sum over the first table then counts each of its rows b times.",
  "lesson": "21.3"
 },
 {
  "name": "Last known quote",
  "tex": "q(t) = \\max\\{\\, j : s_j \\le t \\,\\}",
  "says": "The newest quote whose time s is not after the time t of the trade. It never looks into the future.",
  "lesson": "21.3"
 },
 {
  "name": "Volume-weighted average price",
  "tex": "\\frac{\\sum_i p_i v_i}{\\sum_i v_i}",
  "says": "Prices p weighted with the quantities v. The plain average of the prices ignores how much was traded at each of them.",
  "lesson": "21.3"
 },
 {
  "name": "Halving the history",
  "tex": "\\text{looks} \\le \\lceil \\log_2 n \\rceil",
  "says": "To find the first bad one among n versions, if all versions after it are bad as well.",
  "lesson": "21.4"
 },
 {
  "name": "Chance of a false alarm",
  "tex": "1 - (1 - p)^m",
  "says": "At least one of m independent tests fails, although each one is right and fails with probability p.",
  "lesson": "21.4"
 },
 {
  "name": "Order of convergence",
  "tex": "\\frac{\\text{error}(h)}{\\text{error}(h/2)} \\to 2^{q} \\quad \\text{if } \\text{error}(h) \\approx C h^{q}",
  "says": "Halve the step and divide the errors. A method of order 2 gives 4, a method of order 1 gives 2.",
  "lesson": "21.4"
 },
 {
  "name": "The place of the first ace",
  "tex": "\\frac{52 + 1}{4 + 1} = 10.6",
  "says": "The aces cut the other cards into five gaps with the same mean length. For k special cards among n it is (n + 1)/(k + 1).",
  "lesson": "21.5"
 },
 {
  "name": "Best of n offers",
  "tex": "\\mathbb{P}(\\text{best}) = \\frac{r}{n} \\sum_{k=r+1}^{n} \\frac{1}{k-1}, \\qquad r^* \\approx \\frac{n}{e}",
  "says": "Look at r offers, then take the first that beats them all. For large n the best chance is 1/e, about 37 percent.",
  "lesson": "21.5"
 },
 {
  "name": "Waiting for a pattern",
  "tex": "m_j = 1 + \\tfrac12\\, m_{H(j)} + \\tfrac12\\, m_{T(j)}, \\qquad m_{\\text{done}} = 0",
  "says": "The state j says how much of the pattern is already there. H(j) and T(j) are the states after the next toss.",
  "lesson": "21.5"
 },
 {
  "name": "One at the first touch of H",
  "tex": "V = \\frac SH \\qquad (S \\le H)",
  "says": "For ever, no dividends, no jumps. Neither the volatility nor the interest rate matters.",
  "lesson": "21.6"
 },
 {
  "name": "Is f(t, B) fair?",
  "tex": "f_t + \\tfrac12 f_{xx} = 0",
  "says": "For all t and x, and if f does not grow too fast. A flat average alone is not enough.",
  "lesson": "21.6"
 },
 {
  "name": "Average time to grow by the factor c",
  "tex": "\\mathbb E[T] = \\frac{\\ln c}{\\nu}, \\qquad \\nu = \\mu - \\tfrac12\\sigma^2 > 0",
  "says": "ν is the typical growth, not the average growth μ.",
  "lesson": "21.6"
 },
 {
  "name": "Contract that pays the power p of the price",
  "tex": "V = S^p\\,e^{(p-1)(r+\\frac12p\\sigma^2)T}",
  "says": "Black-Scholes model, no dividends. For p = 0 it is a bond and for p = 1 the share.",
  "lesson": "21.6"
 },
 {
  "name": "With a dividend yield q",
  "tex": "V = \\Bigl(\\frac SH\\Bigr)^{\\gamma}, \\qquad \\tfrac12\\sigma^2\\gamma(\\gamma-1)+(r-q)\\gamma = r",
  "says": "One at the first touch, for ever. γ is the positive solution, and it is 1 for q = 0.",
  "lesson": "21.6"
 },
 {
  "name": "Two changes one after the other",
  "tex": "(1+a)(1+b) = 1 + a + b + ab",
  "says": "Adding two percentages is wrong by their product. Exact.",
  "lesson": "21.7"
 },
 {
  "name": "Products near 100",
  "tex": "(100+a)(100+b) = 100\\,(100+a+b) + ab",
  "says": "Exact for all a and b, also negative ones.",
  "lesson": "21.7"
 },
 {
  "name": "Division in the head",
  "tex": "\\frac1{1+x} \\approx 1-x",
  "says": "The result is too small by the share x² of the true value, exactly.",
  "lesson": "21.7"
 },
 {
  "name": "Doubling time",
  "tex": "T = \\frac{\\ln 2}{\\ln(1+R)} \\approx \\frac{69.3 + 0.35\\,p}{p}",
  "says": "Growth R = p percent a year. The top is 70 at 2% and 72 at 8%.",
  "lesson": "21.7"
 },
 {
  "name": "Option at the forward, in the head",
  "tex": "C \\approx 0.4\\,S\\,\\sigma\\sqrt T",
  "says": "Strike at the forward price, no interest or dividends before expiry, Black-Scholes. Too large by about 0.27% + σ²T/24.",
  "lesson": "21.7"
 },
 {
  "name": "Break-even ask for a first visitor",
  "tex": "a_0 = \\frac{100}{2-\\pi}, \\qquad a^\\ast = \\frac{100 + a_0}2",
  "says": "Number uniform on 0 to 100. A share π of the visitors knows it, and the others go by a uniform guess of their own. Neutral to risk, one visitor, no rival.",
  "lesson": "21.7"
 },
 {
  "name": "Average of a sold option, with any hedge",
  "tex": "\\mathbb{E}[\\text{money}] = n\\,\\bigl(C(\\sigma_{\\text{sold}}) - C(\\sigma_{\\text{real}})\\bigr)",
  "says": "No interest, a Black-Scholes share without drift and with the constant volatility σ_real, no costs, and a hedge of limited size that uses only what is known before each move.",
  "lesson": "21.8"
 },
 {
  "name": "The same for the head",
  "tex": "\\mathbb{E}[\\text{money}] \\approx n \\cdot 0.4\\,S\\sqrt T\\,(\\sigma_{\\text{sold}} - \\sigma_{\\text{real}})",
  "says": "Strike at the forward price. Within 1.5% while σ√T stays below 0.3.",
  "lesson": "21.8"
 },
 {
  "name": "How long until a gap shows",
  "tex": "m = \\Bigl(\\frac{1.96\\,s}{g}\\Bigr)^2",
  "says": "Independent periods with standard deviation s. After m of them an average of g lies 1.96 standard errors from zero.",
  "lesson": "21.8"
 },
 {
  "name": "Largest position under a limit",
  "tex": "n_{\\max} = \\frac{\\text{limit}}{\\text{loss of one option in the worst scenario}}",
  "says": "For options hedged in the share. The scenario is a choice, and the limit is a choice.",
  "lesson": "21.8"
 },
 {
  "name": "Real, nominal and breakeven",
  "tex": "n(T) = r(T) + b(T)",
  "says": "Continuous rates for the same span T: nominal, real and breakeven.",
  "lesson": "22.1"
 },
 {
  "name": "Fixed side of an inflation swap",
  "tex": "(1 + K)^T = \\frac{P_r(0,T)}{P_n(0,T)}",
  "says": "The price of a linked zero over the price of an ordinary one. No model of inflation is needed.",
  "lesson": "22.1"
 },
 {
  "name": "Value of a running inflation swap",
  "tex": "V_t = \\frac{I_t}{I_0}\\,P_r(t,T) - (1+K)^T\\,P_n(t,T)",
  "says": "For the side that receives the index, per unit of notional.",
  "lesson": "22.1"
 },
 {
  "name": "Futures price with convenience yield",
  "tex": "F(0,T) = S_0\\,e^{(r + c - y)\\,T}",
  "says": "Interest r, storage cost c and convenience yield y, all continuous and per year. If the goods can be stored, y is not negative.",
  "lesson": "22.2"
 },
 {
  "name": "Futures price of a price with pull",
  "tex": "\\ln F(0,T) = e^{-\\kappa T}\\ln S_0 + (1 - e^{-\\kappa T})\\,\\alpha + \\frac{\\sigma^2}{4\\kappa}\\bigl(1 - e^{-2\\kappa T}\\bigr)",
  "says": "The log of the spot price returns to α at speed κ.",
  "lesson": "22.2"
 },
 {
  "name": "Volatility of a future",
  "tex": "\\sigma_F(t,T) = \\sigma\\,e^{-\\kappa(T-t)}",
  "says": "The Samuelson effect in the model with one source of luck.",
  "lesson": "22.2"
 },
 {
  "name": "Strike of a call with forward delta Δ",
  "tex": "K = F\\,\\exp\\bigl(-N^{-1}(\\Delta)\\,\\sigma\\sqrt T + \\tfrac12\\sigma^2 T\\bigr)",
  "says": "For a put with delta −Δ the sign before N⁻¹ changes. σ is the volatility quoted for this delta.",
  "lesson": "22.3"
 },
 {
  "name": "From three quotes to three volatilities",
  "tex": "\\sigma_{c,p} = \\sigma_0 + \\text{BF} \\pm \\tfrac12\\,\\text{RR}",
  "says": "Plus for the 25-delta call, minus for the 25-delta put.",
  "lesson": "22.3"
 },
 {
  "name": "Vanna-volga price",
  "tex": "V(K) = V_0(K) + \\sum_{i=1}^3 x_i\\,\\bigl(V_i^{\\text{mkt}} - V_0(K_i)\\bigr)",
  "says": "V₀ is the price at the middle volatility. The xᵢ match vega, vanna and volga.",
  "lesson": "22.3"
 },
 {
  "name": "Equal monthly payment",
  "tex": "A = \\frac{g\\,B_0}{1 - (1+g)^{-n}}",
  "says": "Loan B₀, rate g per month, n payments.",
  "lesson": "22.4"
 },
 {
  "name": "Balance of a pool",
  "tex": "b_k = B_k\\prod_{j=1}^{k}(1 - s_j)",
  "says": "The planned balance times the share of borrowers that is still there.",
  "lesson": "22.4"
 },
 {
  "name": "Price against par",
  "tex": "P - b_0 = (i - y)\\sum_{k=1}^{n}\\frac{b_{k-1}}{(1+y)^k}",
  "says": "i is the rate that investors receive, y the rate they could earn elsewhere, both per month.",
  "lesson": "22.4"
 },
 {
  "name": "Convertible without default",
  "tex": "V = F\\,e^{-rT} + \\text{call on the shares, strike } F",
  "says": "European exchange, no dividends. The strike is the bond that is given up.",
  "lesson": "22.5"
 },
 {
  "name": "Convertible with default",
  "tex": "V_t + \\tfrac12\\sigma^2S^2V_{SS} + (r+h)\\,S\\,V_S - (r+h)\\,V + h\\,R\\,F = 0",
  "says": "h is the default rate, R the share of the face value F that is paid. At default the share falls to 0.",
  "lesson": "22.5"
 },
 {
  "name": "Limits",
  "tex": "S \\le V \\le \\max(C, S)",
  "says": "One share for one bond. The upper limit holds when the firm may call at the price C.",
  "lesson": "22.5"
 },
 {
  "name": "Perpetual future",
  "tex": "F = \\frac{\\kappa}{\\kappa - (r - q)}\\,S",
  "says": "The long side pays κ(F − S) per year. r is the interest on money, q the interest on the coin.",
  "lesson": "22.6"
 },
 {
  "name": "Value of a pool",
  "tex": "x\\,y = k,\\quad P = \\frac{y}{x},\\quad V = 2\\sqrt{k\\,P}",
  "says": "x coins and y money. The value grows only with the root of the price.",
  "lesson": "22.6"
 },
 {
  "name": "Loss against rebalancing",
  "tex": "\\text{loss per year} = \\frac{\\sigma^2}{8}\\,V",
  "says": "Before fees. With σ = 80% it is 8% of the pool a year.",
  "lesson": "22.6"
 },
 {
  "name": "Metropolis rule",
  "tex": "\\alpha = \\min\\!\\left(1, \\frac{\\pi(y)}{\\pi(x)}\\right)",
  "says": "The chance to accept a move from x to y, if moves there and back are proposed equally often. Constants cancel.",
  "lesson": "23.1"
 },
 {
  "name": "Effective sample size",
  "tex": "n_{\\text{eff}} = \\frac{n}{1 + 2\\sum_{k\\ge1}\\rho_k}",
  "says": "ρ_k is the correlation between places that are k steps apart.",
  "lesson": "23.1"
 },
 {
  "name": "Error of an average",
  "tex": "\\text{error} = \\frac{s}{\\sqrt{n_{\\text{eff}}}}",
  "says": "s is the standard deviation of the draws. Use the effective number, not the number of steps.",
  "lesson": "23.1"
 },
 {
  "name": "Edges of the noise band",
  "tex": "\\lambda_\\pm = \\left(1 \\pm \\sqrt{q}\\right)^2, \\qquad q = N/T",
  "says": "N assets, T days. With 100 assets and 250 days: from 0.14 to 2.66, although all true values are 1.",
  "lesson": "23.2"
 },
 {
  "name": "Marchenko-Pastur law",
  "tex": "f(\\lambda) = \\frac{\\sqrt{(\\lambda_+ - \\lambda)(\\lambda - \\lambda_-)}}{2\\pi q\\,\\lambda}",
  "says": "The density of the eigenvalues of pure noise, for large N and T with q < 1.",
  "lesson": "23.2"
 },
 {
  "name": "Promise and truth",
  "tex": "\\frac{\\text{true variance}}{\\text{promised variance}} \\approx \\frac{1}{(1-q)^2}",
  "says": "For the portfolio of least risk, built on a measured matrix. With q = 0.4 the true variance is 2.8 times the promised one.",
  "lesson": "23.2"
 },
 {
  "name": "Time in a Lévy process",
  "tex": "\\mathbb E\\bigl[e^{iuX_t}\\bigr] = e^{t\\,\\psi(u)}",
  "says": "One function ψ describes all horizons. The mean, the variance and all higher cumulants grow in proportion to t.",
  "lesson": "23.3"
 },
 {
  "name": "Fading tails",
  "tex": "\\text{skew}(t) = \\frac{\\text{skew}(1)}{\\sqrt t}, \\qquad \\text{excess kurtosis}(t) = \\frac{\\text{excess kurtosis}(1)}{t}",
  "says": "For independent and equal days. An excess of 3 for one day is 0.14 for a month of 21 days.",
  "lesson": "23.3"
 },
 {
  "name": "Variance gamma",
  "tex": "\\varphi_t(u) = \\Bigl(1 - iu\\theta\\nu + \\tfrac12\\sigma^2\\nu u^2\\Bigr)^{-t/\\nu}",
  "says": "σ is the spread, θ the lean and ν the variance of the clock, each per unit of time.",
  "lesson": "23.3"
 },
 {
  "name": "Lévy density of variance gamma",
  "tex": "k(x) = \\frac{1}{\\nu|x|}\\,e^{-a|x|}, \\qquad a = \\sqrt{\\frac{2}{\\nu\\sigma^2}}",
  "says": "Without lean (θ = 0). The factor 1/|x| gives infinitely many small jumps. Their share in the variance is tiny.",
  "lesson": "23.3"
 },
 {
  "name": "Rate of a Hawkes process",
  "tex": "\\lambda_t = \\mu + \\sum_{t_i < t}\\alpha\\,e^{-\\beta(t - t_i)}",
  "says": "μ is the rate of events that come by themselves. Each event lifts the rate by α, and the lift dies out at speed β.",
  "lesson": "23.4"
 },
 {
  "name": "Children and average rate",
  "tex": "n = \\frac\\alpha\\beta, \\qquad \\bar\\lambda = \\frac{\\mu}{1 - n}",
  "says": "One event has n children and a family of 1/(1 − n) members on average. Needs n < 1.",
  "lesson": "23.4"
 },
 {
  "name": "Clumping of the counts",
  "tex": "\\frac{\\operatorname{Var}N_t}{\\mathbb E N_t} \\to \\frac{1}{(1-n)^2}",
  "says": "For long periods. For a Poisson process the ratio is 1. With n = 0.8 it is 25, a spread 5 times as large.",
  "lesson": "23.4"
 },
 {
  "name": "Likelihood of event times",
  "tex": "\\ln L = \\sum_i\\ln\\lambda_{t_i} - \\int_0^T\\lambda_t\\,dt",
  "says": "The rate at the moments when something happened, minus the number of events that were expected in all.",
  "lesson": "23.4"
 },
 {
  "name": "Derivative with respect to the path",
  "tex": "D_tF = \\sum_{i:\\,t_i \\ge t}\\partial_i f(B_{t_1},\\dots,B_{t_n})",
  "says": "For F = f(B at the times t₁ to tₙ). A push at time t reaches only the values after t.",
  "lesson": "23.5"
 },
 {
  "name": "Integration by parts",
  "tex": "\\mathbb E\\Bigl[F\\int_0^T u_t\\,dB_t\\Bigr] = \\mathbb E\\int_0^T D_tF\\,u_t\\,dt",
  "says": "For positions u that use only the past. It moves the derivative away from F.",
  "lesson": "23.5"
 },
 {
  "name": "Clark-Ocone",
  "tex": "F = \\mathbb E[F] + \\int_0^T\\mathbb E[D_tF \\mid \\mathcal F_t]\\,dB_t",
  "says": "It gives the holding in the martingale representation, also for payoffs that depend on the whole path.",
  "lesson": "23.5"
 },
 {
  "name": "Delta of any payoff of the average",
  "tex": "\\Delta = \\mathbb E\\Bigl[X\\,\\Bigl(\\frac{2}{\\sigma^2S_0}\\Bigl(\\frac{S_T - S_0}{\\int_0^TS_t\\,dt} - r\\Bigr) + \\frac1{S_0}\\Bigr)\\Bigr]",
  "says": "X is the discounted payoff, which may jump. The weight needs only the last price and the average.",
  "lesson": "23.5"
 },
 {
  "name": "Backward equation",
  "tex": "Y_t = \\xi + \\int_t^T f(s, Y_s, Z_s)\\,ds - \\int_t^T Z_s\\,dB_s",
  "says": "ξ is given at the end. Both Y and Z are unknown, and both may use only the past.",
  "lesson": "23.6"
 },
 {
  "name": "Driver for two rates",
  "tex": "f(Y, Z) = -rY + (R - r)\\Bigl(\\frac Z\\sigma - Y\\Bigr)^+",
  "says": "Z/σ is the money in shares. What exceeds the value Y is borrowed at R, and everything else earns r.",
  "lesson": "23.6"
 },
 {
  "name": "One step back",
  "tex": "Z = \\frac{\\mathbb E_i[Y_{i+1}\\,\\Delta B]}{\\Delta t}, \\qquad Y_i = \\mathbb E_i[Y_{i+1}] + f(Y, Z)\\,\\Delta t",
  "says": "First the reaction to the noise, then the value. On a tree both are averages of two numbers.",
  "lesson": "23.6"
 },
 {
  "name": "Nonlinear Feynman-Kac",
  "tex": "V_t + rS\\,V_S + \\tfrac12\\sigma^2S^2\\,V_{SS} + f(V, \\sigma S\\,V_S) = 0",
  "says": "The same price as a function of time and share price. If f is linear, this is the usual pricing equation.",
  "lesson": "23.6"
 },
 {
  "name": "Worst-case price",
  "tex": "V_t + \\tfrac12\\max_{\\sigma\\in[a,b]}\\sigma^2S^2\\,V_{SS} = 0",
  "says": "Where V bends up, the high volatility is the worst, and where it bends down, the low one.",
  "lesson": "23.7"
 },
 {
  "name": "Test from above",
  "tex": "V \\le \\varphi,\\ V = \\varphi \\text{ at } (t,S) \\ \\Rightarrow\\ \\varphi_t + G(S^2\\varphi_{SS}) \\ge 0",
  "says": "A smooth φ touches V from above. The derivatives of φ take the place of those of V.",
  "lesson": "23.7"
 },
 {
  "name": "Test from below",
  "tex": "V \\ge \\varphi,\\ V = \\varphi \\text{ at } (t,S) \\ \\Rightarrow\\ \\varphi_t + G(S^2\\varphi_{SS}) \\le 0",
  "says": "The same from the other side, with the other sign. V must pass both tests at every point.",
  "lesson": "23.7"
 },
 {
  "name": "One step on a grid",
  "tex": "V_i^{\\text{new}} = V_i + \\tfrac{\\Delta t}{2}\\max\\bigl(a^2c_i,\\ b^2c_i\\bigr)",
  "says": "c is the bend at point i. The steps in time must be short enough that a higher neighbour never lowers the result.",
  "lesson": "23.7"
 },
 {
  "name": "Cost against the crowd",
  "tex": "J = \\int_0^1\\bigl(\\eta v_t^2 + G\\mu_t x_t\\bigr)dt, \\quad \\dot x_t = -v_t",
  "says": "The own speed v costs η v². While the crowd sells at the speed μ, the price falls, and what is still held loses value.",
  "lesson": "23.8"
 },
 {
  "name": "Speed in equilibrium",
  "tex": "\\mu_t = \\frac{k\\,e^{-kt}}{1 - e^{-k}}, \\qquad k = \\frac G{2\\eta}",
  "says": "All race at the start. The larger the fall G compared with the cost of speed η, the harder the race.",
  "lesson": "23.8"
 },
 {
  "name": "Cost of the race",
  "tex": "J = \\frac G2 + \\frac{\\eta k}2\\coth\\frac k2",
  "says": "Half of the fall is lost in any case. Selling evenly would add η, and the race adds more.",
  "lesson": "23.8"
 },
 {
  "name": "The two equations",
  "tex": "V_t + H(x, V_x, m) = 0, \\qquad m_t = \\partial_x\\bigl(v^*m\\bigr)",
  "says": "The value V runs backwards from the end. The distribution m of the crowd runs forwards from the start. Each one needs the other.",
  "lesson": "23.8"
 },
 {
  "name": "The transport problem",
  "tex": "\\min_{\\pi}\\ \\mathbb E_\\pi\\bigl[c(X, Y)\\bigr], \\quad X \\sim \\mu,\\ Y \\sim \\nu",
  "says": "Among all joint distributions with the given two distributions, find the one with the lowest average cost.",
  "lesson": "23.9"
 },
 {
  "name": "Distance in one dimension",
  "tex": "W_1 = \\int_0^1\\bigl|F^{-1}(u) - G^{-1}(u)\\bigr|\\,du = \\int\\bigl|F(x) - G(x)\\bigr|\\,dx",
  "says": "Pair the two distributions in sorted order. The result is the area between the two distribution functions.",
  "lesson": "23.9"
 },
 {
  "name": "Price and hedge",
  "tex": "\\min_\\pi \\mathbb E_\\pi[c] = \\max_{u + w \\le c}\\ \\mathbb E[u(X)] + \\mathbb E[w(Y)]",
  "says": "The lowest price equals the price of the best portfolio that never pays more than the contract.",
  "lesson": "23.9"
 },
 {
  "name": "Square of the move",
  "tex": "\\mathbb E\\bigl[(Y - X)^2\\bigr] = \\mathbb E[Y^2] - \\mathbb E[X^2]",
  "says": "If the later price is on average the earlier one, the way between them does not matter for the square.",
  "lesson": "23.9"
 },
 {
  "name": "Second level",
  "tex": "S^{ij} = \\int_0^T\\bigl(X^i_t - X^i_0\\bigr)\\,dX^j_t",
  "says": "Each move of the coordinate j counts with what the coordinate i has already done.",
  "lesson": "23.10"
 },
 {
  "name": "Product of two numbers",
  "tex": "S^i\\,S^j = S^{ij} + S^{ji}",
  "says": "Products are sums one level higher. So a linear rule on the signature can also use products.",
  "lesson": "23.10"
 },
 {
  "name": "Two pieces in a row",
  "tex": "S^{ij} = S^{ij}_1 + S^i_1S^j_2 + S^{ij}_2",
  "says": "The signature of a joined path comes from the two pieces. The middle term pairs the first piece with the second.",
  "lesson": "23.10"
 },
 {
  "name": "Signed area",
  "tex": "A = \\tfrac12\\bigl(S^{12} - S^{21}\\bigr)",
  "says": "Positive if the first coordinate tends to move before the second one.",
  "lesson": "23.10"
 }
];
