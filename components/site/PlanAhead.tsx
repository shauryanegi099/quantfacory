import Link from "next/link";
import { hrefOf, LESSONS } from "@/content/curriculum";
import { plan, remaining } from "@/lib/plan";
import { ROUTES } from "@/lib/route";
import { update, type Saved } from "@/lib/storage";
import { lastWeek } from "@/lib/streak";

const near = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const far = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** When the next lessons and the big steps come, at the pace the reader has chosen. */
export function PlanAhead({ saved, now }: { saved: Saved; now?: Date }) {
  const route = ROUTES[saved.route];
  const core = route.lessons.slice(0, route.core);
  const left = remaining(saved);
  const dated = now ? plan(left, saved.goal, saved.week, now) : [];
  const end = (ids: Set<string>) => dated.findLast((d) => ids.has(d.lesson.id))?.on;
  const steps = [
    { name: route.goal, on: end(new Set(core.map((l) => l.id))), open: core.filter((l) => !saved.done[l.id]).length, of: core.length },
    ...(route.core < LESSONS.length ? [{ name: "The whole course", on: dated.at(-1)?.on, open: left.length, of: LESSONS.length }] : []),
  ];
  const minutes = now ? Math.round(lastWeek(saved.days, now).reduce((s, d) => s + (saved.days[d.key]?.seconds ?? 0), 0) / 60) : 0;

  return (
    <section className="glass mt-12 grid gap-x-14 gap-y-8 rounded-[20px] px-5 py-7 sm:px-8 split:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div>
        <h2 className="text-[1.5rem]">Your plan</h2>
        <p className="mt-3 text-[1.06rem] leading-relaxed">
          At {saved.goal} minutes a day, on{" "}
          <label>
            <span className="sr-only">Days a week</span>
            <select className="cursor-pointer rounded-md bg-wash px-1.5 py-0.5 font-semibold text-ink" value={saved.week} onChange={(e) => update(() => ({ week: Number(e.target.value) }))}>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "day" : "days"}
                </option>
              ))}
            </select>
          </label>{" "}
          a week:
        </p>
        <dl className="mt-5 grid gap-5">
          {steps.map((s) => (
            <div key={s.name}>
              <dt className="text-ink-2">
                {s.name}: {s.open ? `${s.open} of ${s.of} lessons to go` : `all ${s.of} lessons done`}
              </dt>
              <dd className="mt-0.5 font-title text-[1.45rem] font-semibold tabular-nums tracking-tight [font-stretch:112%]">{s.open ? (s.on ? far(s.on) : "") : "Finished"}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 leading-relaxed text-ink-2">The plan starts again from today whenever you look. {minutes > 0 ? `In the last seven days you studied ${minutes} minutes. Your plan has ${saved.goal * saved.week}.` : "Change the daily minutes at the top of this page."}</p>
      </div>
      <div>
        <h3 className="text-[1.15rem]">Next lessons, and when you finish them</h3>
        <ol className="mt-3">
          {dated.slice(0, 6).map(({ lesson: l, on }) => (
            <li key={l.id} className="flex items-baseline gap-4 border-t border-line py-2.5">
              <span className="w-24 shrink-0 text-[0.95rem] tabular-nums text-ink-2">{near(on)}</span>
              <Link href={hrefOf(l.id)} className="min-w-0 text-ink no-underline hover:underline">
                <span className="tabular-nums text-ink-2">{l.id}</span> {l.title}
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
