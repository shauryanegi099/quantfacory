"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Rich } from "@/components/lesson/Rich";
import { hrefOf, lesson, LESSONS } from "@/content/curriculum";
import { STUDY } from "@/content/generated/study";
import { GRADES, grade, isDue, wait } from "@/lib/review";
import { setEntry, useSaved } from "@/lib/storage";
import { lessonOf, LOAD_FAILED, useStudy } from "@/lib/use-study";

/** The first lesson of the course that is written. */
const first = LESSONS.find((l) => l.id in STUDY)!.id;
const nameOf = (id: string) => `${id} ${lesson(id).title}`;

export function ReviewDeck() {
  const saved = useSaved();
  // The clock is read after the page loads, and again after each answer.
  const [now, setNow] = useState<Date>();
  const [turned, setTurned] = useState(false);
  useEffect(() => {
    const read = () => setNow(new Date());
    const first = setTimeout(read);
    const every = setInterval(read, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(every);
    };
  }, []);
  const mine = Object.keys(saved.cards).filter((id) => lessonOf(id) in STUDY);
  const waiting = now ? mine.filter((id) => isDue(saved.cards[id], now)).sort((a, b) => saved.cards[a].due.localeCompare(saved.cards[b].due)) : [];
  // The lessons of the next few cards are fetched ahead of time.
  const { data, failed } = useStudy(waiting.slice(0, 12).map(lessonOf));
  if (!now) return null;

  if (!mine.length)
    return (
      <p className="glass rounded-xl px-5 py-4 text-[1.05rem] leading-relaxed">
        Your deck is empty. Cards arrive when you finish a lesson. Start with <Link href={hrefOf(first)}>{nameOf(first)}</Link>.
      </p>
    );

  const find = (id: string) => data[lessonOf(id)]?.cards.find((c) => c.id === id);
  // A card that a lesson no longer has is passed over.
  const due = waiting.filter((id) => !(lessonOf(id) in data) || find(id));
  if (!due.length) {
    const next = mine.map((id) => saved.cards[id]).sort((a, b) => a.due.localeCompare(b.due))[0];
    return (
      <p className="glass rounded-xl px-5 py-4 text-[1.05rem]" role="status">
        Nothing is due. The next of your {mine.length} cards comes back in {wait(next, now)}.
      </p>
    );
  }

  const card = find(due[0]);
  if (!card) return <p role="status">{failed ? LOAD_FAILED : "Getting your cards."}</p>;
  const from = lessonOf(card.id);

  function answer(id: string, g: (typeof GRADES)[number]["grade"]) {
    const at = new Date();
    setEntry("cards", id, grade(saved.cards[id], g, at));
    setTurned(false);
    setNow(at);
  }

  return (
    <div>
      <p className="text-ink-2" role="status">
        {due.length} due, {mine.length} in your deck
      </p>
      <article className="mt-3 glass rounded-2xl px-6 py-8 sm:px-10 sm:py-12">
        <p className="font-serif text-[1.45rem] leading-snug"><Rich>{card.front}</Rich></p>
        {turned && <div className="mt-6 border-t border-line pt-6 font-serif text-[1.2rem] leading-relaxed"><Rich>{card.back}</Rich></div>}
        <p className="mt-8 text-[0.95rem] text-ink-2">
          From <Link href={hrefOf(from)}>{nameOf(from)}</Link>
        </p>
      </article>
      <div className="mt-5 flex flex-wrap gap-2.5">
        {turned ? (
          GRADES.map((g) => (
            <button key={g.label} type="button" className="btn flex-col !gap-0 px-5 py-2" onClick={() => answer(card.id, g.grade)}>
              {g.label}
              <span className="text-[0.84rem] font-normal text-ink-2">{wait(grade(saved.cards[card.id], g.grade, now), now)}</span>
            </button>
          ))
        ) : (
          <button type="button" className="btn btn-main" onClick={() => setTurned(true)}>
            Turn the card
          </button>
        )}
      </div>
    </div>
  );
}
