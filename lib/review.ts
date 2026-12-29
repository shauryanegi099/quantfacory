/** Spaced repetition: when each card is due next (FSRS). */
import { createEmptyCard, fsrs, Rating, type Card, type Grade } from "ts-fsrs";
import type { SavedCard } from "./storage";

const scheduler = fsrs({ enable_fuzz: false });

const freeze = (c: Card): SavedCard => ({ ...c, due: c.due.toISOString(), last_review: c.last_review?.toISOString() });
const thaw = (c: SavedCard): Card => ({ ...c, due: new Date(c.due), last_review: c.last_review ? new Date(c.last_review) : undefined }) as Card;

export const newCard = (now: Date): SavedCard => freeze(createEmptyCard(now));
export const isDue = (c: SavedCard, now: Date) => new Date(c.due) <= now;
export const grade = (c: SavedCard, g: Grade, now: Date): SavedCard => freeze(scheduler.next(thaw(c), now, g).card);

export const GRADES: { grade: Grade; label: string }[] = [
  { grade: Rating.Again, label: "Forgot" },
  { grade: Rating.Hard, label: "Hard" },
  { grade: Rating.Good, label: "Good" },
  { grade: Rating.Easy, label: "Easy" },
];

/** "10 min", "3 days": how long until a card comes back. */
export function wait(c: SavedCard, now: Date): string {
  const minutes = Math.max(1, Math.round((new Date(c.due).getTime() - now.getTime()) / 60_000));
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 60 * 20) return `${Math.round(minutes / 60)} h`;
  const days = Math.round(minutes / 1440);
  return days === 1 ? "1 day" : days < 60 ? `${days} days` : `${Math.round(days / 30)} months`;
}
