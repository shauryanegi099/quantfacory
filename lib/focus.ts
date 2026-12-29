"use client";
/** Focus mode: menus hidden and a timer running. Kept for this tab only, so a reload does not lose the session. */
import { useSyncExternalStore } from "react";

export interface Focus {
  /** ms since 1970 at which the timer ends */
  ends: number;
  minutes: number;
  /** ms left when paused */
  left?: number;
}

const KEY = "focus";
let cache: Focus | null | undefined;
const listeners = new Set<() => void>();

function read(): Focus | null {
  if (cache === undefined) {
    try {
      cache = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Focus | null;
    } catch {
      cache = null;
    }
  }
  return cache;
}

function write(next: Focus | null) {
  cache = next;
  if (next) sessionStorage.setItem(KEY, JSON.stringify(next));
  else sessionStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}

export const useFocus = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => null,
  );

export const startFocus = (minutes: number) => write({ minutes, ends: Date.now() + minutes * 60_000 });
export const endFocus = () => write(null);
export function pauseFocus() {
  const f = read();
  if (!f) return;
  write(f.left === undefined ? { ...f, left: Math.max(f.ends - Date.now(), 0) } : { minutes: f.minutes, ends: Date.now() + f.left });
}
