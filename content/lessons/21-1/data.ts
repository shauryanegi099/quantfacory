import type { LessonData } from "@/lib/lesson-types";
import { cells } from "./python";

export const data: LessonData = {
  cells,
  quiz: [
    {
      question: "A loop reads a large table down its columns. The table lies in memory row by row, and it has far more rows than there are lines close to the processor. What do you expect after swapping the two loops?",
      options: [
        { text: "The same time, because the same numbers are added", why: "The additions are the same, but the trips to memory are not. Down the columns, each line is fetched again for every number in it." },
        { text: "Fewer trips to memory: their number is divided by the count of numbers in a line", correct: true, why: "Along the rows a line is fetched once and used completely. That is $nm/L$ trips in the place of $nm$." },
        { text: "More trips, because rows are longer than columns", why: "The length of a row does not matter. What matters is that the neighbours in memory are read one after the other." },
      ],
    },
    {
      question: "A position is worth 2,250,000,000 and is converted to a whole number of 32 bits with a sign. What is stored?",
      options: [
        { text: "2,147,483,647, the largest value", why: "The value is not cut off at the top. The dial goes round and comes out on the other side." },
        { text: "0, because the conversion fails", why: "Nothing fails and nothing is reported. The lowest 32 bits are kept." },
        { text: "−2,044,967,296", correct: true, why: "What is kept differs from the truth by a full turn: $2{,}250{,}000{,}000 - 2^{32}$. The sign has changed, and there is no message." },
      ],
    },
    {
      question: "A function only reads a list of a million prices. Which parameter fits best?",
      options: [
        { text: "const std::vector<double>& prices", correct: true, why: "Nothing is copied, and the compiler refuses every line that would change the caller's list." },
        { text: "std::vector<double> prices", why: "This is safe for the caller, but each call copies 8 megabytes before the work begins." },
        { text: "std::vector<double>& prices", why: "Nothing is copied, but the function may now change the caller's list. A reader has to check whether it does." },
      ],
    },
    {
      question: "A program reads one place behind the end of a vector and prints a sensible number. What do you know?",
      options: [
        { text: "The program is right, because the result is sensible", why: "The standard promises nothing about such a program. A sensible number is one of the things that may happen." },
        { text: "Nothing about the result. It may change with the compiler, the options or the day", correct: true, why: "This is undefined behaviour. A sanitizer finds the place, if the run passes through it." },
        { text: "The vector has grown by one place on its own", why: "Reading with square brackets never adds a place. A vector grows only when you ask it to, for example with push_back." },
      ],
    },
    {
      question: "The table of your test has 20 rows, and both orders of the loops take the same time. May you conclude that the order does not matter?",
      options: [
        { text: "Yes, the test compared exactly the two orders", why: "It compared them for a table whose rows all fit close by. There the theorem gives the same number of trips for both." },
        { text: "Yes, if the test was repeated often enough", why: "Repeating makes the time more exact. It does not make the table larger, and the size is what decides here." },
        { text: "No, test with a table of the real size", correct: true, why: "The cost jumps when the rows no longer fit. A small table stands on the good side of the cliff." },
      ],
    },
    {
      question: "In C++, what is 5 / 2 when both are of type int?",
      options: [
        { text: "2.5", why: "That would be the result for two doubles. The types decide which division is used, and not the numbers." },
        { text: "2", correct: true, why: "Two whole numbers divide to a whole number, and the part after the point is cut off. Convert one of them to double first." },
        { text: "3, because it is rounded", why: "The result is not rounded to the nearest number. The part after the point is dropped." },
      ],
    },
  ],
  cards: [
    { id: "21.1/int", front: "What is the largest value of a 32-bit whole number with a sign, and what comes after it when a larger value is converted?", back: "$2^{31}-1 = 2{,}147{,}483{,}647$. The conversion goes round the dial: the next value is stored as $-2^{31}$. An overflow inside a calculation is undefined behaviour." },
    { id: "21.1/line", front: "Why is it faster to read a table along its rows, if it is stored row by row?", back: "Memory comes in lines of neighbours. Along the rows, all $L$ numbers of a line are used while it is close by. So there are $nm/L$ trips in the place of up to $nm$." },
    { id: "21.1/cliff", front: "Down the columns of a table with $n$ rows, with room for $C$ lines close by: when does every read cost a trip?", back: "When $n > C$, if the line that was not used for longest makes room. For $n \\le C$ the columns are as cheap as the rows." },
    { id: "21.1/reference", front: "What is the difference between `std::vector<double> x`, `std::vector<double>& x` and `const std::vector<double>& x` as a parameter?", back: "A copy. A second name for the caller's list that may change it. A second name that may only read it." },
    { id: "21.1/undefined", front: "What is undefined behaviour, and why is it dangerous?", back: "A step for which the C++ standard promises nothing, such as reading behind the end of a vector. It may crash, or it may print a sensible number that is wrong." },
    { id: "21.1/sanitizer", front: "How do you find a read outside a vector that gives no error?", back: "Compile the test with `-fsanitize=address,undefined` and run it. The program stops at the bad step and names the line. It only checks code that runs." },
    { id: "21.1/growth", front: "Why is `push_back` cheap on average, although the vector sometimes moves all its numbers?", back: "If the room doubles each time, the moves copy $1 + 2 + 4 + \\dots < 2n$ numbers in all. That is fewer than two copies for each number added." },
  ],
  model: {
    title: "The time of a loop over a table",
    decision: "Whether to change the order of two loops or to buy a faster machine.",
    equation: "\\text{time} = a\\,N + b\\,k, \\qquad k_{\\text{rows}} = \\frac{N}{L}, \\qquad k_{\\text{columns}} = \\begin{cases} N/L & n \\le C \\\\ N & n > C \\end{cases}",
    assumptions: "Memory comes in whole lines (reasonable). The line not used for longest makes room (doubtful). Every trip costs the same (false).",
    check: "The counted trips agree with the theorem for six tables, on both sides of the cliff.",
    matters: "Whether the rows of the table fit close to the processor. After that, how many numbers stand in one line.",
    trust: "The count of trips, to choose between two orders of the same loop.",
    doubt: "Any time in nanoseconds. A processor fetches ahead when the pattern is regular, so not every trip costs the same.",
  },
};
