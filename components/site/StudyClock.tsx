"use client";
/** Counts study time: only while a study page is in front and someone has touched it in the last two minutes. */
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { update } from "@/lib/storage";
import { addTime } from "@/lib/streak";

const EVERY = 15;
const IDLE = 120_000;
const STUDY = ["/lesson/", "/review", "/scenes/", "/research/", "/exam", "/lab", "/projects", "/formulas", "/glossary", "/books"];

export function StudyClock() {
  const path = usePathname();
  useEffect(() => {
    if (!STUDY.some((p) => path.startsWith(p))) return;
    let last = Date.now();
    const touch = () => void (last = Date.now());
    const events = ["pointerdown", "pointermove", "keydown", "scroll"] as const;
    events.forEach((e) => addEventListener(e, touch, { passive: true }));
    const id = setInterval(() => {
      if (document.visibilityState === "visible" && Date.now() - last < IDLE) update((s) => ({ days: addTime(s.days, new Date(), EVERY, s.goal) }));
    }, EVERY * 1000);
    return () => {
      clearInterval(id);
      events.forEach((e) => removeEventListener(e, touch));
    };
  }, [path]);
  return null;
}
