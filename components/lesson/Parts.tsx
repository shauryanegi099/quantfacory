import type { ReactNode } from "react";
import type { ModelStepName } from "@/lib/lesson-types";

export const partId = (kind: string) => kind.replace(/(?<!^)([A-Z])/g, "-$1").toLowerCase();

function part(kind: string) {
  const id = partId(kind);
  function LessonPart({ title, children }: { title: string; children: ReactNode }) {
    return (
      <section id={id} data-part={kind} data-title={title}>
        <h2>{title}</h2>
        {children}
      </section>
    );
  }
  LessonPart.displayName = kind;
  return LessonPart;
}

export const Intuition = part("Intuition");
export const RealWorld = part("RealWorld");
export const Maths = part("Maths");
export const Animation = part("Animation");
export const QuantUse = part("QuantUse");
export const ChangesTheAnalysis = part("ChangesTheAnalysis");
export const PythonAnalysis = part("PythonAnalysis");
export const WhenItBreaks = part("WhenItBreaks");
export const Practice = part("Practice");
export const QuickQuiz = part("QuickQuiz");
export const Recap = part("Recap");

export function Question({ children }: { children: ReactNode }) {
  return (
    <section id="question" data-part="Question" data-title="The question" className="text-[1.5rem] font-[480] italic leading-snug tracking-[-0.01em] sm:text-[1.8rem]">
      {children}
    </section>
  );
}

/** A definition or theorem with its conditions. */
export function Statement({ kind, name, children }: { kind: string; name: string; children: ReactNode }) {
  return (
    <div className="my-7 border-l-[3px] border-theory pl-5">
      <p className="!mb-0 font-sans text-[0.98rem]">
        <strong>{kind}.</strong> {name}
      </p>
      {children}
    </div>
  );
}

export function Derivation({ children }: { children: ReactNode }) {
  return <ol className="!list-none !pl-0">{children}</ol>;
}

/** One line of a derivation. Put a <Why> inside to say why the step is allowed. */
export function Step({ children }: { children: ReactNode }) {
  return <li className="border-t border-line py-3 last:border-b [&_.katex-display]:!my-2 [&_p]:!my-1.5">{children}</li>;
}

export function Why({ children }: { children: ReactNode }) {
  return (
    <details className="font-sans text-[0.98rem] leading-relaxed">
      <summary className="w-fit py-1 text-link">Why is this allowed?</summary>
      <div className="pb-2">{children}</div>
    </details>
  );
}

/** The same analysis without the idea and with it. */
export function Compare({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="wide my-9">
      <h3 className="max-w-[39rem]">{title}</h3>
      <div className="mt-3 grid overflow-hidden rounded-xl border border-line font-sans text-[1.02rem] leading-relaxed @xl:grid-cols-2">{children}</div>
    </div>
  );
}

export function Without({ children }: { children: ReactNode }) {
  return (
    <div className="border-line bg-wash px-5 py-4 border-b @xl:border-b-0 @xl:border-r">
      <p className="!mb-1 !mt-0 font-semibold text-ink-2">Without the idea</p>
      {children}
    </div>
  );
}

export function With({ children }: { children: ReactNode }) {
  return (
    <div className="bg-sheet px-5 py-4">
      <p className="!mb-1 !mt-0 font-semibold">With it</p>
      {children}
    </div>
  );
}

const STEPS: Record<ModelStepName, string> = {
  modelling: "What are we modelling, and what decision depends on it?",
  assumptions: "Assumptions",
  equations: "The equations",
  code: "Equation to code",
  check: "Check it",
  sensitivity: "Sensitivity",
  fit: "Fit it to data",
  verdict: "Verdict",
};

export function ModelStep({ step, children }: { step: ModelStepName; children: ReactNode }) {
  const n = Object.keys(STEPS).indexOf(step) + 1;
  return (
    <div data-model-step={step} className="[&>*]:mx-auto [&>*]:max-w-[39rem] [&>.wide]:max-w-[min(64rem,100%)] !max-w-none">
      <h3>
        {n}. {STEPS[step]}
      </h3>
      {children}
    </div>
  );
}

const VERDICTS = { reasonable: "Reasonable", doubtful: "Doubtful", false: "False" } as const;

export function Assumption({ verdict, children }: { verdict: keyof typeof VERDICTS; children: ReactNode }) {
  const mark = { reasonable: "●", doubtful: "◐", false: "○" }[verdict];
  return (
    <div className="grid gap-x-4 @md:grid-cols-[7.5rem_1fr] border-t border-line py-3 font-sans text-[1.01rem] leading-relaxed [&_p]:!my-0">
      <p className="font-semibold">
        <span aria-hidden className="mr-2 text-ink-3">
          {mark}
        </span>
        {VERDICTS[verdict]}
      </p>
      <div>{children}</div>
    </div>
  );
}

export function Problem({ level, title, children }: { level: "Easy" | "Medium" | "Hard" | "Interview"; title: string; children: ReactNode }) {
  return (
    <div data-problem={level} className="mt-10 border-t border-line pt-5">
      <h3 className="!mt-0">{title}</h3>
      <p className="!my-1 font-sans text-[0.94rem] text-ink-2">{level}</p>
      {children}
    </div>
  );
}

function Fold({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="my-2 font-sans text-[1.02rem] leading-relaxed" data-fold={label}>
      <summary className="w-fit py-1.5 text-link">{label}</summary>
      <div className="mb-3 mt-1 border-l-2 border-line pl-4 [&_p]:!my-2">{children}</div>
    </details>
  );
}

export const Hint = ({ children }: { children: ReactNode }) => <Fold label="Hint">{children}</Fold>;
export const Solution = ({ children }: { children: ReactNode }) => <Fold label="Full solution">{children}</Fold>;

export function Aside({ children }: { children: ReactNode }) {
  return <aside className="my-6 glass rounded-xl px-5 py-3 font-sans text-[1.01rem] leading-relaxed [&_p]:!my-2">{children}</aside>;
}
