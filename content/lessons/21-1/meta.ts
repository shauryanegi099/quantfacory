import type { LessonMeta } from "@/lib/lesson-types";

export const meta: LessonMeta = {
  status: "ready",
  scenes: [
    { slug: "rows-or-columns", title: "Rows or columns", line: "The same 384 numbers and the same sum. One order needs 48 trips to memory, the other 384." },
    { slug: "room-to-grow", title: "A block that runs out of room", line: "Every full block moves house. Double the room each time, and all the moves together stay cheap." },
    { slug: "thirty-two-bits", title: "A dial with 4.3 billion places", line: "A position grows lot by lot until its stored value jumps from plus two billion to minus two billion." },
  ],
  terms: [
    { id: "compiler", term: "Compiler", meaning: "A program that translates the text of another program into instructions for the processor, before that program runs. It also checks the types." },
    { id: "data-type", term: "Data type", meaning: "What the bits of a stored number mean and how many there are, such as a whole number in 32 bits or a decimal number in 64." },
    { id: "integer-overflow", term: "Integer overflow", meaning: "A whole number becomes too large for the bits of its type. What is stored then is not the true result." },
    { id: "undefined-behaviour", term: "Undefined behaviour", meaning: "A program breaks a rule for which the C++ standard promises nothing. It may crash, or it may print a sensible number that is wrong." },
    { id: "sanitizer", term: "Sanitizer", meaning: "Extra checks that the compiler builds into a program for testing. They stop it at the first forbidden step and say in which line." },
    { id: "cache-line", term: "Cache line", meaning: "A short stretch of neighbouring memory, often 64 or 128 bytes, that is always fetched as a whole and kept close to the processor for a while." },
    { id: "stack-memory", term: "Stack", meaning: "The part of memory where a function keeps its own variables. The room is given back when the block of code ends." },
    { id: "heap-memory", term: "Heap", meaning: "The part of memory from which a program takes blocks of any size while it runs. The numbers of a vector live here." },
    { id: "cpp-reference", term: "Reference (in C++)", meaning: "A second name for an existing variable. Nothing is copied, and a change through one name is seen through the other." },
  ],
  formulas: [
    { name: "What a type can hold", tex: "\\text{signed: } -2^{n-1} \\text{ to } 2^{n-1}-1, \\qquad \\text{unsigned: } 0 \\text{ to } 2^{n}-1", says: "For a whole number in n bits. With 32 bits and a sign, the largest one is 2,147,483,647." },
    { name: "Trips to memory for a table", tex: "\\text{along the rows: } \\frac{nm}{L}, \\qquad \\text{down the columns: } nm \\text{ if } n > C", says: "A table with n rows and m columns lies in memory row by row. A line holds L numbers, and C lines fit close by. The line not used for longest makes room." },
    { name: "Copies when a block doubles", tex: "1 + 2 + 4 + \\dots + 2^{k-1} = 2^k - 1 < 2n", says: "Adding n numbers one at a time to a block that starts with room for one, for n of at least 2. The number k is the smallest with 2 to the k at least n." },
  ],
};
