"use client";
import { setTheme, useTheme } from "@/lib/theme";

export function ThemeButton() {
  const theme = useTheme();
  const name = theme === "dark" ? "Lights on" : "Lights off";
  return (
    <button type="button" className="btn !px-2.5" aria-label={name} title={name} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
      <svg viewBox="0 0 24 24" className="size-[1.2rem]" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M9 18h6M10 21h4M12 3a6.3 6.3 0 0 0-3.8 11.3c.5.4.8 1 .8 1.7h6c0-.7.3-1.3.8-1.7A6.3 6.3 0 0 0 12 3Z" fill={theme === "dark" ? "none" : "currentColor"} />
      </svg>
    </button>
  );
}
