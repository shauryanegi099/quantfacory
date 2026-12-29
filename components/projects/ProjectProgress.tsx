"use client";
import { useSaved } from "@/lib/storage";

/** How many milestones have passed their check. */
export function ProjectProgress({ keys }: { keys: string[] }) {
  const { research } = useSaved();
  const n = keys.filter((k) => research[k]).length;
  if (!n) return null;
  return (
    <span className="text-ink-2">
      {n === keys.length ? "Every milestone passed." : `${n} of ${keys.length} milestones passed.`}
    </span>
  );
}
