"use client";
/** A C++ program with line numbers and the output it really gave. It is compiled at home, not in the browser. */
import { useState } from "react";
import { buildCommand, colourCpp, type Ink, type Program } from "@/lib/programs";

const INKS: Record<Ink, string> = { comment: "italic text-ink-3", string: "text-good", keyword: "font-semibold text-link", plain: "" };

export function ProgramView({ program }: { program: Program }) {
  const [copied, setCopied] = useState("");
  const code = program.code.trim();
  const command = buildCommand(program.file);

  async function copy(text: string, done: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(done);
    } catch {
      setCopied("Your browser did not allow copying.");
    }
  }

  return (
    <div data-program={program.id} className="wide tool my-7 overflow-hidden glass rounded-2xl font-sans">
      <div className="tool-head flex flex-wrap items-center gap-2 border-b border-line py-2 pl-4 pr-2">
        <span className="mr-auto text-[0.96rem] font-semibold">
          {program.title} <span className="font-mono text-[0.86rem] font-normal text-ink-2">{program.file}</span>
        </span>
        <span role="status" className="text-[0.9rem] text-ink-2">
          {copied}
        </span>
        <button type="button" className="btn" onClick={() => copy(`${code}\n`, `Copied. Save it as ${program.file}.`)}>
          Copy the program
        </button>
      </div>
      <div className="grid grid-cols-[auto_1fr] font-mono text-[0.9rem] leading-[1.62]">
        <pre aria-hidden className="select-none py-3.5 pl-4 pr-3 text-right text-ink-3">
          {code.split("\n").map((_, i) => i + 1).join("\n")}
        </pre>
        <pre tabIndex={0} aria-label={`C++ code: ${program.title}`} className="overflow-x-auto py-3.5 pr-4">
          {colourCpp(code).map((p, i) => (p.ink === "plain" ? p.text : <span key={i} className={INKS[p.ink]}>{p.text}</span>))}
        </pre>
      </div>
      <div className="border-t border-line px-4 py-3">
        <p className="text-[0.94rem] text-ink-2">What it printed{program.steady ? " on one laptop. Your times will differ" : ""}</p>
        <pre className="mt-2 overflow-x-auto font-mono text-[0.9rem] leading-relaxed">{program.output.trim()}</pre>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line py-2 pl-4 pr-2">
        <code className="mr-auto min-w-0 overflow-x-auto whitespace-nowrap font-mono text-[0.84rem] text-ink-2">{command}</code>
        <button type="button" className="btn" onClick={() => copy(command, "Copied. Paste it into a terminal.")}>
          Copy the command
        </button>
      </div>
    </div>
  );
}
