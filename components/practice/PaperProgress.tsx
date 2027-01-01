"use client";
import { useSaved } from "@/lib/storage";

export function PaperProgress({ slug, parts }: { slug: string; parts: number }) {
  const mine = Object.entries(useSaved().sheets).filter(([k, e]) => k.startsWith(`${slug}/`) && (e.verdict ?? e.mark) !== undefined);
  if (!mine.length) return null;
  const right = mine.filter(([, e]) => (e.verdict === "right" && !e.seen) || e.mark === 1).length;
  return (
    <strong className="text-ink">
      {right} right so far, {parts - mine.length} still open.
    </strong>
  );
}
