# Decisions

Ordinary technical choices, with the reason. Newest at the bottom.

| Date | Decision | Why |
|---|---|---|
| 2026-12-28 | The site lives in `study-site/`, inside the research project's repository | The guide, the function exercises and the project's tests share names and reference numbers |
| 2026-12-28 | Static export, no cached components | The brief asks for a site with no server. Everything is known at build time |
| 2026-12-28 | Python (Pyodide) is copied into the build and not loaded from a public server | It works offline, and no visitor data goes to a third party. Cost: 47 MB in `public/pyodide`, ignored by git and rebuilt by a script |
| 2026-12-28 | One saved-progress store in the browser, with export and import | No account needed. One module owns it, so it can move later |
| 2026-12-28 | Added a "draft" status between planned and ready | Unfinished work should never look finished |
| 2026-12-28 | Lesson 2.13 uses the option pricing recipe before it is taught | The brief names this example. The lesson says that two things are taken on trust, and where they are proved |
| 2026-12-28 | The title of 21.2 is shortened | The bracketed note in the brief was an instruction, not a title |
| 2026-12-28 | Name: Random Walk. Themes: Paper and Chalkboard | The home page draws the course as a random walk |
| 2026-12-28 | Research section with a guide, three labs and a workshop | Asked for on top of the brief |
| 2026-12-28 | The workshop shows no solutions, and the checks only say what is wrong | The research rules say that the author writes these five functions |
| 2026-12-28 | The guide's outline is made of questions only | The research rules say that the author writes every sentence |
| 2026-12-28 | Labs use placeholder noise levels and say so | The real ones must come from the pre-reform pilot files |
| 2026-12-28 | One KaTeX version is forced through `overrides` | Two versions gave full-size subscripts in lessons. A test guards this |
| 2026-12-28 | Page tests drive the Chrome already installed, with an empty profile, on port 4287 | No browser download. The usual port was taken by another program |
| 2026-12-28 | The seed in the first Python cell is 61 | It gives 10.62 ± 0.29, the example in the brief. |
| 2026-12-28 | The author chose the interface: split screen, cinematic look, today's plan as the home, and all four extras (streaks, predict first, exam, focus) | Asked before more lessons were written, because every lesson depends on it |
| 2026-12-28 | Dark is the default theme, now teal and orange. The themes are switched with "Lights on" and "Lights off". Replaces Chalkboard | The cinematic look. The two colours already meant theory and randomness |
| 2026-12-28 | Archivo, stretched wide, for titles | A widescreen title face. Free licence, served from the site itself |
| 2026-12-28 | Tools are moved to the screen as live page elements and not drawn a second time | Animations, Python output and typed code survive scrolling and resizing |
| 2026-12-28 | The bar at the bottom replaces the contents list and the side notes. Notes are a tool on the screen | The split screen leaves no room at the side |
| 2026-12-28 | The header scrolls away in lessons, and no space is reserved for it | Reserved space made the page jump when Tab moved to a button at the top of the screen. A test guards this |
| 2026-12-28 | A day counts for the streak when its goal is met. Only time with some activity on a study page counts | A streak should measure studying, not an open tab |
| 2026-12-28 | The professor exam gives no model answers. It copies the author's answers so that they can be marked elsewhere | The research rules: the author defends the work in their own words |
| 2026-12-28 | Glass look: translucent panels over blurred simulated paths. Solid panels for anyone who asks their system for less transparency or more contrast | The author asked for glass. The backdrop is made of the course's own subject |
| 2026-12-28 | Eight menu links became five sections, plus search | Nothing in the old menu said what mattered, and 194 lessons cannot be found by scrolling |
| 2026-12-28 | Two routes through the course, with the papers' lessons first by default | The author studies for two papers. The other route is one click away |
| 2026-12-28 | Finishing a lesson offers the next written one on the route. The old "Previous" and "Next" links are gone | They led to empty pages |
| 2026-12-28 | Modules on the course map open one at a time | The page was 194 rows long |
| 2026-12-28 | Each lesson is one folder, and a script collects them. Animations are data, not components | 193 lessons are written side by side, and each can be checked alone in about 20 seconds |
| 2026-12-28 | Closed Black-Scholes prices never appear in Python either, only averaging, trees, simulation and the PDE | They are one line away from the Black-76 function the author writes |
| 2026-12-28 | The five protected functions, the numbers and the drawings are guarded by tests | A rule that is only written down gets broken by lesson 100 |
| 2026-12-29 | Every lesson is read, recomputed and corrected by a second reader before it goes on the site | In every group so far the second reader found conditions left out and claims that were too strong |
| 2026-12-29 | Review, exam and model pages load one lesson at a time | With 27 lessons the exam page had grown to 1.7 MB. It is now about 20 KB, however many lessons there are |
| 2026-12-29 | The numbers under an animation stay hidden while a question is open | They gave the answer away |
| 2026-12-29 | One definition for each glossary word, guarded by a test | 29 words had two definitions, and a link showed one of them by chance |
| 2026-12-29 | No search for the volatility that matches a price, by any method, guarded by a check | A draft contained one that the first check did not catch |
| 2026-12-29 | `npm run look` and `npm run cells` show one lesson's animations or Python without a build | Every writer had started to build a preview of their own |
| 2026-12-29 | Every cell that draws random numbers has a generator of its own, guarded by a check | In 12 lessons a second run of a cell printed other numbers than the text |
| 2026-12-29 | A guess is praised only if it comes clearly closer than the untouched slider | The slider starts at the naive answer, and "The right size" for doing nothing teaches nothing |
| 2026-12-29 | The implied volatility lesson lets the reader judge somebody else's solver | It teaches when a search fails without showing the search, which the author writes |
| 2026-12-29 | The lab has six tools: option pricer, path simulator, volatility surface, hedging game, portfolio optimiser, empty notebook. They show numbers and never the code of the five functions | The brief asks for them, and the author writes the five functions alone |
| 2026-12-29 | Five routes instead of the four in the brief. "What my papers need" stays the default | The author studies for two papers |
| 2026-12-29 | The dated plan starts from today every time. There is no start date to enter | A plan that starts again cannot fall behind, so there is nothing to scold |
| 2026-12-29 | Projects are cells with hidden checks. The reference solution opens after a second question | Looking too early is the one way to learn nothing from a project |
| 2026-12-29 | The books page names 29 books and says which 11 are free to read. Every entry comes from a page that was opened | A reading list from memory contains books that do not exist |
| 2026-12-29 | A module exam of ten questions, passed at eight, beside the exam by topic | The brief asks for one after each module |
| 2026-12-29 | C++ is shown with its real output, not run in the page. A test compiles every program and compares | There is no small C++ compiler for a browser, and shown output must not be made up |
| 2026-12-29 | scikit-learn is served from the site, and loads only in lessons that import it | Module 20 needs it. It is several megabytes |
| 2026-12-29 | Hidden checks are tested against a function that always returns 0 | Three checks threw their result away and passed anything |
| 2026-12-29 | The six projects are made of data that hide a known truth: a typing error in a surface, a limit that breaks on restless days, pairs that are none | A project on real data could not say whether the student is right, and exchange data may not be shared |
| 2026-12-29 | The projects price from averages over a grid, trees, equations and simulation | Closed prices would give away a function that the author writes |
| 2026-12-29 | The pairs project runs its machine in markets where there is nothing to find | It is the only test in the course that shows what luck looks like after costs |
| 2026-12-29 | The end of a lesson names the exam of a finished module and the project that is now open | Without it nobody would look for them at the right moment |
| 2026-12-29 | Speed tests of animations measure their own work and not the clock on the wall | On a busy computer good animations failed |
| 2026-12-29 | Checks that run at the same time take turns: first come, first served, and a check of the whole site goes first | Some waited ten minutes while others passed them |
| 2026-12-29 | A hidden check also runs when the cell stopped with an error, if the function was made in this run. Its message stands above the one from Python | Most first attempts stop in the line that prints the result, and then the student saw only an error about formats |
| 2026-12-29 | The guide says “register the plan on OSF” and no longer “post it on OSF” | OSF has closed new projects on 16 November 2026 and makes all projects read-only on 19 February 2027. Registrations go on (help.osf.io, articles 727 and 330, opened today) |
| 2026-12-29 | The reader drags the line between text and screen, and the line between code and output. Long code lines wrap. | Asked for by the reader. The split was fixed, and the output of a long cell was below the edge |
| 2026-12-29 | Two more modules, 22 and 23, with 16 lessons the brief does not have: more markets, advanced maths and statistics | The site is meant to hold the main areas of quant maths in one place |
| 2027-01-01 | Every lesson has at least three practice questions whose numbers change, with a typed answer that is checked at once (631 in all) | Asked for by the reader. The older problems have solutions but nothing checks an answer |
| 2027-01-01 | An answer may be a calculation or a formula. A small parser reads it, and nothing is run as code. Formulas are compared at 12 points | A paper asks for 1 - 2/e, not for 0.264, and two right formulas can look different |
| 2027-01-01 | 13 exam papers from MIT OpenCourseWare, told in other words, with solutions written for this site and links to the originals | Asked for by the reader. The licence is CC BY-NC-SA 4.0: credit, a link, say what was changed, no profit, same licence |
| 2027-01-01 | Opening the solution of a part before answering it costs its points | A score must say what the reader could do alone |
| 2027-01-01 | Where an official solution has a slip, the paper says so and keeps the right answer | Checking against a wrong answer teaches a wrong thing |
