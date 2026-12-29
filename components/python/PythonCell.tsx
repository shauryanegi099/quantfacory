"use client";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { num } from "@/lib/format";
import { readInk } from "@/lib/engine/draw";
import { runPython, Stopped, stopPython, usePython } from "@/lib/python/client";
import type { Cell, CellResult, OutputItem } from "@/lib/python/types";
import { setEntry, useSaved } from "@/lib/storage";
import { Divider } from "@/components/lesson/Divider";

const Editor = dynamic(() => import("./Editor"), { ssr: false });

interface Props {
  cell: Cell;
  /** cells this one builds on. Any that have not run yet are run first */
  before?: Cell[];
  /** records a pass in saved progress under this id */
  passKey?: string;
  passText?: string;
}

type Outcome = { result?: CellResult; note?: string };

export function PythonCell({ cell, before = [], passKey, passText = "Correct." }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const saved = useSaved();
  const python = usePython();
  const [mine, setMine] = useState(false);
  const [items, setItems] = useState<OutputItem[]>([]);
  const [outcome, setOutcome] = useState<Outcome>({});

  const codeOf = (c: Cell) => saved.code[c.id] ?? c.code;
  const code = codeOf(cell);
  const busy = python.phase === "loading" || python.phase === "running";

  async function run() {
    if (busy || !root.current) return;
    const colours = { ...readInk(root.current) };
    setMine(true);
    setItems([]);
    setOutcome({});
    let note: string | undefined;
    try {
      for (const c of before) {
        if (python.ran.has(c.id)) continue;
        const r = await runPython(c.id, codeOf(c), undefined, colours, () => {});
        if (!r.ok) {
          setOutcome({ note: `The earlier cell "${c.title}" has an error. Fix it there, or press its Reset, then run this again.` });
          return;
        }
        note = "Ran the earlier cells first.";
      }
      const result = await runPython(cell.id, code, cell.check, colours, (o) =>
        setItems((old) => {
          const last = old.at(-1);
          return o.kind === "text" && last?.kind === "text" ? [...old.slice(0, -1), { kind: "text", value: (last.value + o.value).slice(-60_000) }] : [...old, o];
        }),
      );
      setOutcome({ result, note });
      if (result.check?.passed && passKey) setEntry("research", passKey, new Date().toISOString());
    } catch (e) {
      setOutcome({ note: e instanceof Stopped ? "Stopped. Python starts fresh on the next run." : (e as Error).message });
    } finally {
      setMine(false);
    }
  }

  const { result, note } = outcome;
  const status = !mine
    ? ""
    : python.phase === "loading"
      ? `Downloading Python: ${num(python.bytes / 1e6, 1)} MB so far. This happens once.`
      : "Running";
  const shows = Boolean(items.length || status || note || result);

  return (
    <div ref={root} data-cell={cell.id} className="wide tool my-7 overflow-hidden glass rounded-2xl font-sans">
      <div className="tool-head flex flex-wrap items-center gap-2 border-b border-line py-2 pl-4 pr-2">
        <span className="mr-auto text-[0.96rem] font-semibold">{cell.title}</span>
        {code !== cell.code && !busy && (
          <button type="button" className="btn" onClick={() => setEntry("code", cell.id, undefined)}>
            Reset
          </button>
        )}
        {mine ? (
          <button type="button" className="btn" onClick={stopPython}>
            Stop
          </button>
        ) : (
          <button type="button" className="btn btn-main" onClick={run} disabled={busy}>
            {cell.check ? "Run and check" : "Run"}
          </button>
        )}
      </div>
      <div data-bench={shows || undefined} className="bench">
        <div className="relative min-h-12">
          <noscript>
            <pre className="overflow-x-auto p-4 font-mono text-[0.9rem]">{cell.code}</pre>
          </noscript>
          <Editor value={code} label={`Python code: ${cell.title}`} onChange={(v) => setEntry("code", cell.id, v === cell.code ? undefined : v)} onRun={run} />
        </div>
        {shows && <Divider of="code" />}
        <div aria-live="polite" data-output className={shows ? "border-t border-line" : ""}>
          {status && <p className="px-4 py-3 text-[0.94rem] text-ink-2">{status}</p>}
          {note && <p className="px-4 pt-3 text-[0.94rem] text-ink-2">{note}</p>}
          {items.map((o, i) =>
            o.kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={`data:image/png;base64,${o.value}`} alt={`Plot from the cell "${cell.title}"`} className="mx-auto block w-full max-w-[46rem] px-2 py-3" />
            ) : o.kind === "table" ? (
              <div key={i} className="py-table overflow-x-auto px-4 py-3" dangerouslySetInnerHTML={{ __html: o.value }} />
            ) : (
              <pre key={i} className="overflow-x-auto px-4 py-3 font-mono text-[0.9rem] leading-relaxed">
                {o.value}
              </pre>
            ),
          )}
          {result?.check && (
            <div className={`border-l-4 px-4 py-3 text-[0.98rem] ${result.check.passed ? "border-good" : "border-bad"}`} data-check={result.check.passed ? "passed" : "failed"}>
              <p>
                <strong>{result.check.passed ? passText : "Not yet."}</strong> {result.check.message}
              </p>
            </div>
          )}
          {result?.error && (
            <div className="border-l-4 border-bad px-4 py-3 text-[0.96rem]">
              <p className="font-semibold">
                {result.error.line ? `Line ${result.error.line}. ` : ""}
                {result.error.title}
              </p>
              {result.error.hint && <p className="mt-1 text-ink-2">{result.error.hint}</p>}
            </div>
          )}
          {result?.ok && !items.length && !result.check && <p className="px-4 py-3 text-[0.94rem] text-ink-2">Done. This cell prints nothing.</p>}
        </div>
      </div>
    </div>
  );
}
