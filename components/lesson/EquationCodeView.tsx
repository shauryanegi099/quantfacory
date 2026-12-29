"use client";
import { useEffect, useRef, useState } from "react";

export interface LinkedTerm {
  id: string;
  label: string;
}

export function EquationCodeView({ html, lines, terms }: { html: string[]; lines: { code: string; term?: string }[]; terms: LinkedTerm[] }) {
  const [active, setActive] = useState<string>();
  const formula = useRef<HTMLDivElement>(null);
  // Long code gets the full width, below the formula.
  const beside = lines.every((l) => l.code.length <= 36);

  useEffect(() => {
    formula.current?.querySelectorAll<HTMLElement>("[data-term]").forEach((el) => {
      el.classList.toggle("linked-on", el.dataset.term === active);
    });
  }, [active]);

  const over = (e: React.SyntheticEvent) => setActive((e.target as HTMLElement).closest<HTMLElement>("[data-term]")?.dataset.term);
  return (
    <div className="wide tool @container my-7 overflow-hidden glass rounded-2xl font-sans" onMouseLeave={() => setActive(undefined)}>
      <p className="tool-head flex items-center border-b border-line px-4 py-2.5 text-[1.02rem] font-semibold">The formula and the code</p>
      <div className={`tool-fill grid ${beside ? "@2xl:grid-cols-2" : ""}`}>
        <div ref={formula} className={`linked self-center overflow-x-auto px-4 py-3 border-line ${beside ? "max-[1099px]:border-b" : "border-b"}`} onMouseOver={over} onClick={over}>
          {html.map((h, i) => (
            <div key={i} dangerouslySetInnerHTML={{ __html: h }} />
          ))}
        </div>
        <pre className={`overflow-x-auto border-line py-4 font-mono text-[0.9rem] leading-[1.7] ${beside ? "@2xl:border-l" : ""}`} onMouseOver={over} onClick={over}>
          {lines.map((l, i) => (
            <code key={i} data-term={l.term} className={`block min-h-[1.7em] px-4 ${l.term && l.term === active ? "bg-link text-link-ink" : ""}`}>
              {l.code}
            </code>
          ))}
        </pre>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3 text-[0.94rem]">
        <span className="mr-1 text-ink-2">Point at a term, or pick one:</span>
        {terms.map((t) => (
          <button key={t.id} type="button" aria-pressed={active === t.id} onFocus={() => setActive(t.id)} onMouseEnter={() => setActive(t.id)} onClick={() => setActive(t.id)} className={`btn ${active === t.id ? "btn-main" : ""}`}>
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
