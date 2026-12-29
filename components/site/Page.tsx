import type { ReactNode } from "react";

export function Page({ title, intro, children, wide = false }: { title: string; intro?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <div className={`mx-auto px-4 pb-28 pt-10 sm:px-6 sm:pt-14 ${wide ? "max-w-7xl" : "max-w-4xl"}`}>
      <h1 className="text-[2.1rem] sm:text-[2.7rem]">{title}</h1>
      {intro && <div className="mt-4 max-w-[42rem] text-[1.1rem] leading-relaxed text-ink-2">{intro}</div>}
      <div className="mt-10">{children}</div>
    </div>
  );
}
