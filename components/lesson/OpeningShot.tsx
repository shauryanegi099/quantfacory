import type { ReactNode } from "react";
import { Poster } from "@/components/site/Poster";
import type { PosterKind } from "@/lib/engine/posters";

/** The first screen of a lesson: its title over a picture made of its own subject. */
export function OpeningShot({ title, above, children, poster, seed, tall = false }: { title: string; above: ReactNode; children?: ReactNode; poster: PosterKind; seed?: number; tall?: boolean }) {
  return (
    <header className={`relative -mt-20 overflow-hidden pt-20 ${tall ? "split:min-h-[min(calc(100dvh-7rem),46rem)]" : "split:min-h-[24rem]"} split:grid split:items-end`}>
      <div className={`split:absolute split:inset-y-0 split:right-0 split:w-[62%] ${tall ? "h-64 sm:h-80" : "h-44"} split:h-auto split:[mask-image:linear-gradient(to_right,transparent,black_24%)]`}>
        <Poster kind={poster} seed={seed} />
      </div>
      <div className="relative px-4 pb-10 pt-6 sm:px-6 split:max-w-[56%] split:px-10 split:pb-14 split:pt-14">
        <div className="text-[1rem] leading-relaxed text-ink-2">{above}</div>
        <h1 className={`mt-4 ${title.length > 42 ? "text-[2.1rem] sm:text-[2.7rem] split:text-[3.1rem]" : "text-[2.6rem] sm:text-[3.6rem] split:text-[clamp(3.4rem,5.4vw,5.4rem)]"}`}>{title}</h1>
        {children}
      </div>
    </header>
  );
}
