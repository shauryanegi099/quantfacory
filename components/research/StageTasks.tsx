"use client";
import type { Stage, Who } from "@/content/research";
import { setEntry, useSaved } from "@/lib/storage";

const WHO: Record<Who, string> = { you: "You", claude: "Claude", both: "Together" };

export function StageTasks({ stage }: { stage: Stage }) {
  const done = useSaved().research;
  return (
    <ul>
      {stage.tasks.map((t) => (
        <li key={t.id} className="border-t border-line last:border-b">
          <label className="grid cursor-pointer grid-cols-[1.5rem_1fr] gap-x-4 py-3.5 sm:grid-cols-[1.5rem_5.5rem_1fr]">
            <input type="checkbox" className="mt-1 size-5 accent-link" checked={done[t.id] !== undefined} onChange={(e) => setEntry("research", t.id, e.target.checked ? new Date().toISOString() : undefined)} />
            <span className="font-semibold max-sm:order-2 max-sm:col-start-2 max-sm:text-[0.94rem] max-sm:text-ink-2">{WHO[t.who]}</span>
            <span className="leading-relaxed">
              {t.text}
              {t.file && <span className="mt-0.5 block font-mono text-[0.88rem] text-ink-2">{t.file}</span>}
            </span>
          </label>
          {t.note && (
            <p className="pb-4 pl-10 text-[0.94rem] leading-relaxed text-ink-2 sm:pl-[9rem]">
              {t.note.text}{" "}
              <a className="underline" href={t.note.href}>
                {t.note.page}
              </a>
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
