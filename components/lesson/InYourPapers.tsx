import Link from "next/link";
import type { ReactNode } from "react";

/** Links a lesson to the two research papers. */
export function InYourPapers({ children }: { children: ReactNode }) {
  return (
    <aside className="my-8 border-y border-line py-4 font-sans text-[1.03rem] leading-relaxed [&_p]:!my-2">
      <p className="font-semibold">In your papers</p>
      {children}
      <p>
        <Link href="/research/">Open the research guide</Link>
      </p>
    </aside>
  );
}
