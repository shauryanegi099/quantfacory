/** Study days, goals and streaks. Dates are the reader's own calendar days. */
import type { Day } from "./storage";

const two = (n: number) => String(n).padStart(2, "0");
export const dayKey = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const back = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - days);

export const met = (day: Day | undefined) => day !== undefined && day.seconds >= day.goal * 60;

/** Days in a row that met their goal. Today only counts once it is met, and never breaks a streak before it is over. */
export function streak(days: Record<string, Day>, now: Date): number {
  let n = met(days[dayKey(now)]) ? 1 : 0;
  for (let i = 1; met(days[dayKey(back(now, i))]); i++) n++;
  return n;
}

export interface WeekDay {
  key: string;
  name: string;
  met: boolean;
  today: boolean;
  /** share of the goal, 0 to 1 */
  share: number;
}

/** The last seven days, today last. */
export const lastWeek = (days: Record<string, Day>, now: Date): WeekDay[] =>
  Array.from({ length: 7 }, (_, i) => {
    const d = back(now, 6 - i);
    const day = days[dayKey(d)];
    return { key: dayKey(d), name: d.toLocaleDateString("en-GB", { weekday: "short" }), met: met(day), today: i === 6, share: day ? Math.min(day.seconds / (day.goal * 60), 1) : 0 };
  });

export const addTime = (days: Record<string, Day>, now: Date, seconds: number, goal: number): Record<string, Day> => {
  const key = dayKey(now);
  return { ...days, [key]: { seconds: (days[key]?.seconds ?? 0) + seconds, goal } };
};
