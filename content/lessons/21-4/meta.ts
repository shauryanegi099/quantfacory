import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "bugs-against-tests", title: "Eight mistakes against six tests", line: "Four of eight broken pricers print the right answer for the usual example." },
    { slug: "tests-that-cry-wolf", title: "Tests that cry wolf", line: "85 right functions, new random numbers every night, and one night in five with a false alarm." },
    { slug: "chain-of-fingerprints", title: "A chain of fingerprints", line: "Change one digit in commit 4, and nine fingerprints change. Yet only a note outside the folder can prove it." },
  ],
  terms: [
    { id: "version-control", term: "Version control", meaning: "A record of every state of a folder that you chose to save, with a message and a date. Git is the program that most people use for it." },
    { id: "commit", term: "Commit", meaning: "One saved state of a folder in git, with a message and a fingerprint that depends on the content and on the commit before it." },
    { id: "software-test", term: "Test (of a program)", meaning: "A small piece of code that runs a function with an example whose answer is known, and reports if the answer is different." },
    { id: "planted-mistake", term: "Planted mistake", meaning: "A mistake that you put into a program on purpose, to see whether the tests notice it." },
    { id: "bisection-of-versions", term: "Halving the history", meaning: "To find the version in which something broke, look at the middle one and keep the half that contains the change." },
    { id: "file-fingerprint", term: "Fingerprint of a file", meaning: "A short string of signs computed from the content of a file. If one digit changes, the fingerprint is completely different. Also called a hash." },
    { id: "pinned-version", term: "Pinned version", meaning: "The exact version number of a package, written into the project, so that another computer installs the same one." },
  ],
  formulas: [
    { name: "Halving the history", tex: "\\text{looks} \\le \\lceil \\log_2 n \\rceil", says: "To find the first bad one among n versions, if all versions after it are bad as well." },
    { name: "Chance of a false alarm", tex: "1 - (1 - p)^m", says: "At least one of m independent tests fails, although each one is right and fails with probability p." },
    { name: "Order of convergence", tex: "\\frac{\\text{error}(h)}{\\text{error}(h/2)} \\to 2^{q} \\quad \\text{if } \\text{error}(h) \\approx C h^{q}", says: "Halve the step and divide the errors. A method of order 2 gives 4, a method of order 1 gives 2." },
  ],
};
