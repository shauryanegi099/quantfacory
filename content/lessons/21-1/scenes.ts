import type { Painter } from "@/lib/engine/draw";
import { chart, phase, range, scene } from "@/lib/engine/scene";
import { int, num } from "@/lib/format";
import { COLS, fetches, growth, kept32, LINE, reading, ROWS, type Order } from "./maths";

/** The title of a panel that has no axes, in the same place as the title of a chart. */
function heading({ ctx, ink }: Painter, text: string, x = 2, y = 13, color = ink.ink2) {
  ctx.globalAlpha = 1;
  ctx.font = `500 12px ${ink.font}`;
  ctx.fillStyle = color;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, x, y);
}

const READS = ROWS * COLS;
const LINES = READS / LINE;

/** The same numbers read in three orders, with room for a few lines of memory close by. */
const rowsOrColumns = scene<{ order: string; room: number; seed: number }, ReturnType<typeof fetches> & { places: Int32Array }>({
  title: "Rows or columns",
  description:
    "A table of 16 rows and 24 columns lies in memory row after row. Eight neighbours of a row form one line, and a line is always fetched as a whole. A few lines fit close to the processor. The picture shows which numbers have been read, which lines are close by, and when a new trip is needed. Along the rows, one trip serves eight numbers. Down the columns, with room for four lines, every single number needs a trip. With room for all sixteen rows, the columns are as cheap as the rows.",
  initial: { order: "cols", room: 4, seed: 2 },
  seconds: 12,
  controls: [
    {
      choice: "order",
      label: "The numbers are read",
      options: [
        { value: "rows", label: "along the rows" },
        { value: "cols", label: "down the columns" },
        { value: "shuffled", label: "in a shuffled order" },
      ],
    },
    { slider: "room", label: "Lines that fit close by", min: 1, max: 48, step: 1, text: (v) => int(v) },
    { when: (p) => p.order === "shuffled", seed: true },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "The table holds 384 numbers. One trip to memory brings eight neighbours of a row, and four such lines fit close by. Reading along the rows takes 48 trips. How many does it take down the columns?",
        min: 0,
        max: 400,
        start: 48,
        truth: 384,
        format: int,
        why: "Every read is a trip. A column passes through 16 lines, and only four fit. When the walk comes back to the first row, its line has long been replaced, with seven of its eight numbers unused.",
      },
      caption: "Every number costs a trip. Each line is fetched **eight times** and used for one number each time.",
    },
    { from: 0, to: 1, params: { order: "rows" }, caption: "The same numbers, the same sum. Now the seven neighbours are used before their line has to go. 48 trips serve 384 numbers." },
    {
      from: 0,
      to: 1,
      params: { room: 16 },
      predict: {
        question: "Down the columns again, but now 16 lines fit close by, one for each row. How many trips?",
        options: ["48", "About 200", "384"],
        answer: 0,
        reveal: "All 16 lines of a column stay until their eight numbers are used. With 15 places it would still be 384.",
      },
      caption: "The order did not change, the room did. There is no slope between good and bad here. It is a **cliff**, and it stands where the rows no longer fit.",
    },
    { from: 0, to: 1, params: { order: "shuffled", room: 16 }, caption: "A shuffled order has no neighbours to use. Even with a third of the table close by, seven reads in ten need a trip." },
  ],
  time: { name: "Read", text: (t) => `${int(t * READS)} of ${READS} numbers` },
  world: ({ order, room, seed }) => {
    const places = reading(order as Order, ROWS, COLS, seed);
    return { places, ...fetches(places, LINE, room) };
  },
  panels: ({ places, missed, total, kept }) => {
    const done = new Int32Array(READS).fill(READS);
    places.forEach((p, k) => (done[p] = k));
    const xs = range(0, READS, READS);
    return [
      {
        id: "memory",
        label: "The table in memory: numbers read so far, and the lines that are close by",
        height: 330,
        span: 7,
        draw: (p: Painter, t: number) => {
          const { ctx, w, h, ink } = p;
          const k = Math.round(t * READS);
          heading(p, "The table in memory, eight numbers to a line");
          const gap = 6;
          const top = 26;
          const cw = (w - 4 - 2 * gap) / COLS;
          const ch = (h - top - 4) / ROWS;
          const near = new Set(kept[k]);
          for (let r = 0; r < ROWS; r++)
            for (let l = 0; l < COLS / LINE; l++) {
              const x = 2 + l * (LINE * cw + gap);
              const y = top + r * ch;
              const close = near.has(r * (COLS / LINE) + l);
              ctx.globalAlpha = 1;
              ctx.fillStyle = ink.wash;
              ctx.fillRect(x, y + 1, LINE * cw, ch - 2);
              if (close) {
                ctx.globalAlpha = 0.3;
                ctx.fillStyle = ink.drift;
                ctx.fillRect(x, y + 1, LINE * cw, ch - 2);
              }
              for (let j = 0; j < LINE; j++) {
                const place = r * COLS + l * LINE + j;
                if (done[place] >= k) continue;
                const now = done[place] === k - 1;
                const m = now ? 1 : cw * 0.2;
                ctx.globalAlpha = now ? 1 : 0.75;
                ctx.fillStyle = now ? (missed[k - 1] ? ink.random : ink.drift) : ink.ink3;
                ctx.fillRect(x + j * cw + m, y + (now ? 1 : ch * 0.25), cw - 2 * m, now ? ch - 2 : ch * 0.5);
              }
              if (close) {
                ctx.globalAlpha = 1;
                ctx.strokeStyle = ink.drift;
                ctx.lineWidth = 1.5;
                ctx.strokeRect(x + 0.5, y + 1.5, LINE * cw - 1, ch - 3);
              }
            }
          ctx.globalAlpha = 1;
        },
      },
      chart({
        id: "trips",
        label: "Trips to memory against numbers read",
        height: 330,
        span: 5,
        scrub: true,
        x: { min: 0, max: READS, ticks: [0, 128, 256, 384], label: "Numbers read" },
        y: { min: 0, max: 400, ticks: [0, 100, 200, 300, 400], label: "Trips to memory" },
        draw: (p, t, ink) => {
          if (t > 0) p.line([0, READS], [0, LINES], { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(xs, total, { color: ink.random, width: 2.75, count: Math.round(t * READS) + 1 });
        },
        over: (p, t, ink) => {
          const k = Math.round(t * READS);
          p.dot(k, total[k], ink.random);
        },
      }),
    ];
  },
  readouts: ({ total }, _, t) => {
    const k = Math.round(t * READS);
    return [
      { label: "Numbers read", value: int(k) },
      { label: "Trips so far", value: int(total[k]), theory: `at least ${int(Math.ceil(k / LINE))}`, ink: "random" },
      { label: "Numbers per trip", value: total[k] ? num(k / total[k], 1) : "not yet", ink: "drift" },
    ];
  },
  legend: [
    { mark: "band", ink: "drift", label: "Line that is close by" },
    { mark: "line", ink: "random", label: "A new trip" },
    { mark: "dash", ink: "theory", label: "One trip for eight numbers" },
  ],
});

const LAST = 64;
const STEP = 4;

/** Numbers are added one at a time, and the whole block moves whenever it is full. */
const roomToGrow = scene<{ rule: string }, ReturnType<typeof growth>>({
  title: "A block that runs out of room",
  description:
    "Numbers are added one by one to a block of memory. When the block is full, a larger one is taken and all numbers are copied into it. On the left, each block is a row of cells, with copied numbers in orange and newly added ones in blue. On the right, the copies are counted. If each new block has twice the room, 64 additions cost 63 copies. If each new block has only four places more, they cost 480.",
  initial: { rule: "double" },
  seconds: 9,
  controls: [
    {
      choice: "rule",
      label: "A new block has",
      options: [
        { value: "double", label: "twice the room" },
        { value: "fixed", label: "four places more" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 1,
      guess: {
        question: "A block has room for one number. When it is full, you take a block twice as large and copy everything into it. You add 64 numbers, one at a time. How many copies do you make on the way?",
        min: 0,
        max: 500,
        start: 384,
        truth: 63,
        format: int,
        why: "The six moves copy 1, 2, 4, 8, 16 and 32 numbers. Each move costs as much as all moves before it together, plus one. So the sum stays below 64.",
      },
      caption: "Orange cells were copied, blue ones are new. The moves become larger, but they also become **rarer**.",
    },
    {
      from: 0,
      to: 1,
      params: { rule: "fixed" },
      predict: {
        question: "Now each new block has only four places more than the last one. How many copies for 64 numbers?",
        options: ["About 60", "About 130", "480"],
        answer: 2,
        reveal: "There are 15 moves, and they copy 4, 8, 12 and so on up to 60 numbers.",
      },
      caption: "The moves never become rare. The curve on the right bends upwards: twice as many numbers cost about **four times** the copies.",
    },
    { from: 0, to: 1, caption: "Doubling once more. Look at the old blocks. Whoever noted the address of a number in one of them now holds the address of a place that is **no longer in use**." },
  ],
  time: { name: "Added", text: (t) => `${int(t * LAST)} numbers` },
  world: ({ rule }) => growth(LAST, rule as "double" | "fixed", STEP),
  panels: ({ blocks, copies }) => {
    const xs = range(0, LAST, LAST);
    return [
      {
        id: "blocks",
        label: "The blocks of memory, one row for each",
        height: 320,
        span: 7,
        draw: (p: Painter, t: number) => {
          const { ctx, w, h, ink } = p;
          const k = Math.round(t * LAST);
          heading(p, "Blocks of memory, the newest below");
          ctx.textAlign = "right";
          ctx.fillText("64 places", w - 2, 13);
          const top = 24;
          const rh = Math.min((h - top - 4) / blocks.length, 40);
          const cw = (w - 4) / LAST;
          ctx.strokeStyle = ink.line;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(w - 1.5, top);
          ctx.lineTo(w - 1.5, h - 4);
          ctx.stroke();
          blocks.forEach(({ room, from }, i) => {
            if (k < from) return;
            const next = blocks[i + 1]?.from ?? LAST + 1;
            const old = k >= next;
            const y = top + i * rh;
            const bar = Math.max(rh - (rh > 24 ? 18 : 4), 6);
            ctx.globalAlpha = 1;
            ctx.fillStyle = ink.wash;
            ctx.fillRect(2, y, room * cw, bar);
            const filled = Math.min(k, next - 1);
            for (let c = 0; c < filled; c++) {
              ctx.globalAlpha = old ? 0.25 : 1;
              ctx.fillStyle = c < from - 1 ? ink.random : ink.drift;
              ctx.fillRect(2 + c * cw + 0.5, y + 1, Math.max(cw - 1, 1), bar - 2);
            }
            ctx.globalAlpha = 1;
            ctx.strokeStyle = old ? ink.line : ink.ink2;
            ctx.lineWidth = 1;
            ctx.strokeRect(2.5, y + 0.5, room * cw - 1, bar - 1);
            if (rh > 24) heading(p, `room for ${room}${old ? ", given back" : ""}`, 2, y + bar + 12, ink.ink3);
          });
          ctx.globalAlpha = 1;
        },
      },
      chart({
        id: "copies",
        label: "Copies made so far against numbers added",
        height: 320,
        span: 5,
        scrub: true,
        x: { min: 0, max: LAST, ticks: [0, 16, 32, 48, 64], label: "Numbers added" },
        y: { min: 0, max: 500, label: "Copies so far" },
        draw: (p, t, ink) => {
          if (t > 0) p.line([0, LAST], [0, 2 * LAST], { color: ink.theory, width: 2, dash: [6, 4] });
          p.line(xs, copies, { color: ink.random, width: 2.75, count: Math.round(t * LAST) + 1 });
        },
        over: (p, t, ink) => p.dot(Math.round(t * LAST), copies[Math.round(t * LAST)], ink.random),
      }),
    ];
  },
  readouts: ({ blocks, copies }, _, t) => {
    const k = Math.round(t * LAST);
    return [
      { label: "Numbers added", value: int(k), ink: "drift" },
      { label: "Moves", value: int(blocks.filter((b) => b.from > 0 && b.from <= k).length) },
      { label: "Copies", value: int(copies[k]), ink: "random" },
    ];
  },
  legend: [
    { mark: "bar", ink: "drift", label: "Added" },
    { mark: "bar", ink: "random", label: "Copied from the old block" },
    { mark: "dash", ink: "theory", label: "Two copies for each number" },
  ],
});

const LOT = 75 * 25_000;
const MOST = 5000;
const BN = 1e9;

/** A money amount kept in types of different sizes. */
const thirtyTwoBits = scene<{ type: string }, { from: number }>({
  title: "A dial with 4.3 billion places",
  description:
    "A position grows lot by lot, and its value is kept as a whole number. A type of 32 bits is drawn as a dial that comes back to its start after 4.3 billion. With a sign, the right half of the dial is read as positive and the left half as negative. When the value passes 2.1 billion, the stored number jumps to minus 2.1 billion and climbs again. Without a sign the jump comes at 4.3 billion and ends just above zero. In a type of 64 bits the pointer hardly moves.",
  initial: { type: "int32" },
  seconds: 9,
  controls: [
    {
      choice: "type",
      label: "The value is kept in",
      options: [
        { value: "int32", label: "32 bits with a sign" },
        { value: "uint32", label: "32 bits without a sign" },
        { value: "int64", label: "64 bits with a sign" },
      ],
    },
  ],
  steps: [
    {
      from: 0,
      to: 0.4,
      guess: {
        question: "One lot is 75 units at 25,000, so 1,875,000 in money. A program keeps the value of the position in 32 bits with a sign. From how many lots on is the stored value wrong?",
        min: 0,
        max: 5000,
        start: 5000,
        truth: 1146,
        format: int,
        why: "The largest number is 2,147,483,647. That is enough for 1,145 lots. With one lot more, the stored value is −2,146,217,296.",
      },
      caption: "The dial passes its lowest point, and the largest number is followed by the **smallest** one. A long position is reported as a short one.",
    },
    { from: 0.4, to: 1, caption: "It goes on like this. At 3,000 lots the stored value is $+1.33$ billion. The sign is right, the size looks sensible, and the truth is 5.6 billion." },
    {
      from: 0,
      to: 0.6,
      params: { type: "uint32" },
      predict: {
        question: "Without a sign, the 32 bits reach 4,294,967,295. What does the program show for 2,291 lots, worth 4,295,625,000?",
        options: ["An error message", "4,294,967,295, the largest number", "657,704"],
        answer: 2,
        reveal: "The dial starts again at 0. What is left is 4,295,625,000 minus 4,294,967,296.",
      },
      caption: "No error and no strange sign. The program shows a small positive number, as if the position had just been closed.",
    },
    { from: 0, to: 1, params: { type: "int64" }, caption: "64 bits reach 9.2 billion billion. The pointer has moved, but you cannot see it. For money and for counts of trades, this is the type to use." },
  ],
  time: { name: "Position", text: (t) => `${int(t * MOST)} lots` },
  world: ({ type }) => ({ from: type === "int64" ? 2 ** 64 : 2 ** 32 }),
  panels: ({ from }, { type }) => {
    const stored = (lots: number) => (type === "int64" ? lots * LOT : kept32(lots * LOT, type === "int32"));
    const signed = type !== "uint32";
    return [
      {
        id: "dial",
        label: "The type as a dial with a pointer",
        height: 320,
        span: 5,
        draw: (p: Painter, t: number) => {
          const { ctx, w, h, ink } = p;
          const value = Math.round(t * MOST) * LOT;
          heading(p, type === "int64" ? "Dial with 2⁶⁴ places" : "Dial with 2³² places");
          const cx = w / 2;
          const cy = 22 + (h - 22) / 2;
          const r = Math.min(w / 2 - 20, (h - 90) / 2);
          const arc = (a: number, b: number, color: string) => {
            ctx.beginPath();
            ctx.arc(cx, cy, r, a - Math.PI / 2, b - Math.PI / 2);
            ctx.strokeStyle = color;
            ctx.lineWidth = 12;
            ctx.globalAlpha = 0.45;
            ctx.stroke();
            ctx.globalAlpha = 1;
          };
          if (signed) {
            arc(0, Math.PI, ink.drift);
            arc(Math.PI, 2 * Math.PI, ink.random);
          } else arc(0, 2 * Math.PI, ink.drift);
          const label = (text: string, x: number, y: number, align: CanvasTextAlign, color: string) => {
            ctx.font = `600 12.5px ${ink.font}`;
            ctx.fillStyle = color;
            ctx.textAlign = align;
            ctx.fillText(text, x, y);
          };
          const top = type === "uint32" ? "4.3 bn │ 0" : "0";
          label(top, cx, cy - r - 13, "center", ink.ink2);
          if (signed) {
            label(type === "int64" ? "−9.2 bn bn │ 9.2 bn bn" : "−2.1 bn │ 2.1 bn", cx, cy + r + 23, "center", ink.ink2);
            if (r > 60) {
              label("plus", cx + r - 14, cy + 4, "right", ink.drift);
              label("minus", cx - r + 14, cy + 4, "left", ink.random);
            }
          }
          const angle = ((value % from) / from) * 2 * Math.PI;
          const negative = signed && angle > Math.PI;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + (r + 5) * Math.sin(angle), cy - (r + 5) * Math.cos(angle));
          ctx.strokeStyle = negative ? ink.random : ink.ink;
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy, 5, 0, 7);
          ctx.fillStyle = ink.ink;
          ctx.fill();
        },
      },
      chart({
        id: "value",
        label: "True value and stored value of the position",
        height: 320,
        span: 7,
        scrub: true,
        x: { min: 0, max: MOST, label: "Lots", format: (v) => int(v) },
        y: { min: -3, max: 10, ticks: [-2, 0, 2, 4, 6, 8, 10], label: "Value, billions" },
        draw: (p, t, ink) => {
          const n = Math.round(t * MOST);
          p.rule("y", 0, { color: ink.ink3, dash: [] });
          p.line([0, n], [0, (n * LOT) / BN], { color: ink.theory, width: 2, dash: [6, 4] });
          // One piece for each turn of the dial, so that the jumps stay open.
          let [xs, ys] = [[] as number[], [] as number[]];
          let last = 0;
          for (let l = 0; l <= n; l += 5) {
            const v = stored(l);
            if (Math.abs(v - last) > 2 ** 31) {
              p.line(xs, ys, { color: ink.random, width: 3 });
              [xs, ys] = [[], []];
            }
            xs.push(l);
            ys.push(v / BN);
            last = v;
          }
          p.line(xs, ys, { color: ink.random, width: 3 });
        },
        over: (p, t, ink) => {
          const n = Math.round(t * MOST);
          p.dot(n, (n * LOT) / BN, ink.theory);
          p.dot(n, stored(n) / BN, ink.random);
          if (phase(t, 0.3, 1) > 0 && type !== "int64") p.note("what is stored", MOST * 0.98, -2.6, { align: "right", color: ink.random });
        },
      }),
    ];
  },
  readouts: (_, { type }, t) => {
    const value = Math.round(t * MOST) * LOT;
    return [
      { label: "Lots", value: int(Math.round(t * MOST)) },
      { label: "True value", value: int(value), ink: "theory" },
      { label: "Stored value", value: int(type === "int64" ? value : kept32(value, type === "int32")), ink: "random" },
    ];
  },
  legend: [
    { mark: "dash", ink: "theory", label: "True value" },
    { mark: "line", ink: "random", label: "Stored value" },
    { mark: "band", ink: "drift", label: "Read as plus" },
  ],
});

export const scenes = { "rows-or-columns": rowsOrColumns, "room-to-grow": roomToGrow, "thirty-two-bits": thirtyTwoBits };
