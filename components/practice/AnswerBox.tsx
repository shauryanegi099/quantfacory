"use client";
import { useId } from "react";
import { readAs, type Result } from "@/lib/answer";

const SAID = { right: "Right", close: "Nearly", wrong: "Not yet", unreadable: "Cannot read this" } as const;

export function VerdictLine({ result }: { result?: Result }) {
  return (
    <p role="status" className="!my-0 min-h-6 text-[0.98rem]">
      {result && (
        <>
          <strong className={result.verdict === "right" ? "text-good" : result.verdict === "unreadable" ? "text-ink" : "text-bad"}>{SAID[result.verdict]}.</strong> <span className="text-ink-2">{result.say}</span>
        </>
      )}
    </p>
  );
}

/** A line to write a number or a formula in. Shows what the site understood while you type. */
export function AnswerBox({ label, value, unit, onChange, onCheck, children }: { label: string; value: string; unit?: string; onChange: (text: string) => void; onCheck: () => void; children?: React.ReactNode }) {
  const id = useId();
  const read = readAs(value);
  return (
    <form
      className="mt-3 flex flex-wrap items-center gap-2.5"
      onSubmit={(e) => {
        e.preventDefault();
        onCheck();
      }}
    >
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input id={id} className="field min-h-11 w-full max-w-[17rem] font-mono text-[0.98rem] text-ink" value={value} autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="Your answer" onChange={(e) => onChange(e.target.value)} />
      {unit && <span className="text-ink-2">{unit}</span>}
      <button type="submit" className="btn min-h-11" disabled={!value.trim()}>
        Check
      </button>
      {children}
      {read && <span className="w-full text-[0.93rem] text-ink-2">Read as {read}</span>}
    </form>
  );
}
