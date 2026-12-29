"use client";
import { useSyncExternalStore } from "react";

/** From this width a lesson is a split screen. The same number is in globals.css. */
export const WIDE = "(min-width: 1100px)";

export const useMedia = (query: string) =>
  useSyncExternalStore(
    (f) => {
      const m = matchMedia(query);
      m.addEventListener("change", f);
      return () => m.removeEventListener("change", f);
    },
    () => matchMedia(query).matches,
    () => false,
  );
