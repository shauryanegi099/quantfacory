"use client";
import { useEffect, useState } from "react";
import { endFocus, pauseFocus, startFocus, useFocus, type Focus } from "@/lib/focus";

const LENGTHS = [15, 25, 45];
const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** Starts a focus session, and shows its clock while it runs. */
export function FocusTimer() {
  const focus = useFocus();
  const [choosing, setChoosing] = useState(false);
  if (focus) return <Clock focus={focus} />;
  return (
    <div className="relative">
      <button type="button" className="btn" aria-expanded={choosing} onClick={() => setChoosing(!choosing)}>
        Focus
      </button>
      {choosing && (
        <div className="absolute bottom-full right-0 mb-2 w-64 glass-over rounded-xl p-4 text-[0.95rem]">
          <p className="leading-snug">Hide the menus and study until the clock runs out.</p>
          <div className="mt-3 flex gap-2">
            {LENGTHS.map((m) => (
              <button
                key={m}
                type="button"
                className="btn flex-1 justify-center !px-2"
                onClick={() => {
                  setChoosing(false);
                  startFocus(m);
                }}
              >
                {m} min
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Clock({ focus }: { focus: Focus }) {
  const [now, setNow] = useState<number>();
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick);
    const id = setInterval(tick, 500);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  const left = focus.left ?? (now === undefined ? focus.minutes * 60_000 : focus.ends - now);
  const over = left <= 0;
  return (
    <div className="flex items-center gap-2 text-[0.95rem]" data-focus-clock>
      <strong className="min-w-14 text-right text-[1.05rem] tabular-nums" role="timer">
        {over ? "Time" : clock(left)}
      </strong>
      {over ? (
        <button type="button" className="btn btn-main" onClick={() => startFocus(focus.minutes)}>
          Another {focus.minutes}
        </button>
      ) : (
        <button type="button" className="btn" onClick={pauseFocus}>
          {focus.left === undefined ? "Pause" : "Go on"}
        </button>
      )}
      <button type="button" className="btn" onClick={endFocus}>
        End
      </button>
    </div>
  );
}

/** Marks the page while a session runs, and shows the clock on pages without a chapter bar. */
export function FocusFrame() {
  const on = useFocus() !== null;
  useEffect(() => {
    document.documentElement.toggleAttribute("data-focus", on);
  }, [on]);
  if (!on) return null;
  return (
    <div className="focus-pill glass-over fixed bottom-4 right-4 z-40 rounded-2xl p-2 pl-3">
      <FocusTimer />
    </div>
  );
}
