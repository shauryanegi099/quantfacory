"use client";
import { useId, useState } from "react";
import { Rich } from "@/components/lesson/Rich";
import { fromSlider, judge, toSlider, type Guess } from "@/lib/guess";

/** Asks for a number before the animation gives the answer away. */
export function GuessCard({ guess, onLock }: { guess: Guess; onLock: (value: number | null) => void }) {
  const id = useId();
  const [value, setValue] = useState(guess.start);
  return (
    <div className="my-auto w-full max-w-[32rem] text-center">
      <label htmlFor={id} className="block text-[1.12rem] font-semibold leading-snug">
        <Rich>{guess.question}</Rich>
      </label>
      <output htmlFor={id} className="mt-3 block font-title text-[2.6rem] font-semibold leading-none tabular-nums tracking-tight [font-stretch:112%]">
        {guess.format(value)}
      </output>
      <input
        id={id}
        data-guess
        type="range"
        min={0}
        max={1}
        step={0.005}
        value={toSlider(guess, value)}
        aria-valuetext={guess.format(value)}
        onChange={(e) => setValue(fromSlider(guess, Number(e.target.value)))}
        className="mt-3 h-9 w-full accent-link"
      />
      <div className="flex justify-between text-[0.88rem] tabular-nums text-ink-2">
        <span>{guess.format(guess.min)}</span>
        <span>{guess.format(guess.max)}</span>
      </div>
      <div className="mt-4 flex justify-center gap-2.5">
        <button type="button" className="btn btn-main" onClick={() => onLock(value)}>
          Lock in my guess
        </button>
        <button type="button" className="btn" onClick={() => onLock(null)}>
          Skip
        </button>
      </div>
    </div>
  );
}

/** Where the guess and the truth lie on the same line. */
export function GuessResult({ guess, value }: { guess: Guess; value: number }) {
  const at = (v: number) => `${100 * Math.min(Math.max(toSlider(guess, v), 0), 1)}%`;
  return (
    <div className="w-full max-w-[40rem]" data-guess-result>
      <p className="text-[1.04rem] leading-relaxed">
        <strong>{judge(value, guess.truth, guess.start, guess.format)}</strong> You said {guess.format(value)}. It is {guess.format(guess.truth)}. <Rich>{guess.why}</Rich>
      </p>
      <div aria-hidden className="relative mx-2 mb-1 mt-4 h-1 rounded bg-line">
        <i className="absolute -top-1.5 h-4 w-1 -translate-x-1/2 rounded-sm bg-theory" style={{ left: at(guess.truth) }} />
        <i className="absolute -top-1 size-3 -translate-x-1/2 rounded-full border-2 border-ink bg-[var(--screen)]" style={{ left: at(value) }} />
      </div>
      <p aria-hidden className="mt-3 flex justify-center gap-5 text-[0.88rem] text-ink-2">
        <span className="flex items-center gap-2">
          <i className="size-2.5 rounded-full border-2 border-ink" /> Your guess
        </span>
        <span className="flex items-center gap-2">
          <i className="h-3.5 w-1 rounded-sm bg-theory" /> The answer
        </span>
      </p>
    </div>
  );
}
