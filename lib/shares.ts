"use client";
/**
 * Sizes the reader sets by dragging, in percent: how much of the window the text of a lesson takes,
 * and how much of a Python cell the code takes once there is output. Kept in this browser, like the theme.
 * lib/theme-script.ts sets them before the first picture, so that nothing jumps.
 */
import { useSyncExternalStore } from "react";

export const SHARES = {
  text: { normal: 42, min: 22, max: 75, label: "Width of the text beside the screen" },
  code: { normal: 40, min: 12, max: 88, label: "Height of the code above its output" },
} as const;
export type ShareName = keyof typeof SHARES;

const cssName = (name: ShareName) => `--share-${name}`;
const listeners = new Set<() => void>();

function read(name: ShareName): number {
  const set = parseFloat(document.documentElement.style.getPropertyValue(cssName(name)));
  return Number.isFinite(set) ? set : SHARES[name].normal;
}

/** Undefined goes back to the normal size. */
export function setShare(name: ShareName, percent: number | undefined) {
  const { style } = document.documentElement;
  if (percent === undefined) {
    style.removeProperty(cssName(name));
    localStorage.removeItem(`share-${name}`);
  } else {
    const kept = Math.round(percent * 10) / 10;
    style.setProperty(cssName(name), `${kept}%`);
    localStorage.setItem(`share-${name}`, String(kept));
  }
  listeners.forEach((l) => l());
}

export const useShare = (name: ShareName) =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    () => read(name),
    () => SHARES[name].normal,
  );
