"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Finder } from "./Finder";
import { ThemeButton } from "./ThemeButton";

interface Section {
  name: string;
  href: string;
  icon: ReactNode;
  /** address starts that belong here */
  under: string[];
  pages?: [href: string, name: string][];
}

const SECTIONS: Section[] = [
  { name: "Today", href: "/", under: [], icon: <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0Z" /> },
  { name: "Course", href: "/map/", under: ["/map", "/lesson"], icon: <path d="M4 5.5C6.5 4 9.5 4 12 5.5c2.5-1.5 5.5-1.5 8 0V19c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0V5.5ZM12 5.5V19" /> },
  { name: "Practice", href: "/review/", under: ["/review", "/questions", "/papers", "/exam", "/lab", "/projects"], pages: [["/review/", "Cards"], ["/questions/", "Questions"], ["/papers/", "Papers"], ["/exam/", "Exam"], ["/lab/", "Lab"], ["/projects/", "Projects"]], icon: <path d="M7 4h13v13M4 7h13v13H4V7Zm3.5 6.5 2.3 2.3 4-4.6" /> },
  { name: "Research", href: "/research/", under: ["/research"], icon: <path d="M9.5 3.5h5M10.5 3.5v6L5 18.5A1.4 1.4 0 0 0 6.2 20.5h11.6a1.4 1.4 0 0 0 1.2-2l-5.5-9v-6M7.6 15h8.8" /> },
  {
    name: "Library",
    href: "/scenes/",
    under: ["/scenes", "/models", "/formulas", "/glossary", "/books"],
    pages: [["/scenes/", "Animations"], ["/models/", "Models"], ["/formulas/", "Formulas"], ["/glossary/", "Glossary"], ["/books/", "Books"]],
    icon: <path d="M5 4v16M9.5 4v16M14 4.5l5 15M4 20h7M4 4h7" />,
  },
];

const isIn = (s: Section, path: string) => (s.href === "/" ? path === "/" : s.under.some((u) => path.startsWith(u)));

export function Header() {
  const path = usePathname();
  const section = SECTIONS.find((s) => isIn(s, path));
  return (
    <>
      <header className="site-header glass-over sticky top-3 z-30 mx-3 mb-3 rounded-2xl sm:mx-4">
        <nav aria-label="Site" className="flex min-h-14 items-center gap-1 pl-5 pr-2.5">
          <Link href="/" className="mr-auto py-3 font-title text-[1.05rem] font-bold tracking-tight text-ink no-underline [font-stretch:122%]">
            Random Walk
          </Link>
          <div className="mr-3 flex gap-0.5 max-md:hidden">
            {SECTIONS.map((s) => (
              <Link key={s.name} href={s.href} aria-current={s === section ? "page" : undefined} className={`rounded-[10px] px-3.5 py-2 text-[0.96rem] no-underline ${s === section ? "bg-wash font-semibold text-ink" : "text-ink-2 hover:text-ink"}`}>
                {s.name}
              </Link>
            ))}
          </div>
          <Finder />
          <ThemeButton />
        </nav>
      </header>

      {/* On a phone the sections sit under the thumb. A lesson or an exam uses that place itself. */}
      <nav aria-label="Sections" className="tab-bar glass-over fixed inset-x-3 bottom-3 z-30 flex justify-between rounded-2xl px-1.5 py-1.5 md:hidden">
        {SECTIONS.map((s) => (
          <Link key={s.name} href={s.href} aria-current={s === section ? "page" : undefined} className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[0.78rem] no-underline ${s === section ? "bg-wash font-semibold text-ink" : "text-ink-2"}`}>
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              {s.icon}
            </svg>
            {s.name}
          </Link>
        ))}
      </nav>

      {section?.pages && (
        <nav aria-label={section.name} className="section-pages flex overflow-x-auto px-3 pt-3">
          <div className="glass mx-auto flex w-max gap-0.5 rounded-[14px] p-1 max-sm:min-w-full max-sm:justify-between max-sm:gap-0">
            {section.pages.map(([href, name]) => {
              const here = path.startsWith(href.slice(0, -1));
              return (
                <Link key={href} href={href} aria-current={here ? "page" : undefined} className={`whitespace-nowrap rounded-[10px] px-4 py-1.5 text-[0.95rem] no-underline max-sm:px-[0.45rem] max-sm:text-[0.87rem] ${here ? "bg-wash font-semibold text-ink" : "text-ink-2 hover:text-ink"}`}>
                  {name}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
