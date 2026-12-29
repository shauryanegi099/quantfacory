"use client";
/** One Python worker for the whole page, started the first time something is run. */
import { useSyncExternalStore } from "react";
import type { CellResult, OutputItem } from "./types";

export interface PythonState {
  phase: "off" | "loading" | "running" | "ready";
  bytes: number;
  /** cells that have run since Python last started */
  ran: ReadonlySet<string>;
}

const OFF: PythonState = { phase: "off", bytes: 0, ran: new Set() };
let state = OFF;
const listeners = new Set<() => void>();
const setState = (change: Partial<PythonState>) => {
  state = { ...state, ...change };
  listeners.forEach((l) => l());
};

export const usePython = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => OFF,
  );

let worker: Worker | undefined;
let active: { id: number; onOutput: (o: OutputItem) => void; resolve: (r: CellResult) => void; reject: (e: Error) => void } | undefined;
let count = 0;

export class Stopped extends Error {}

function start(): Worker {
  const w = new Worker("/python-worker.mjs", { type: "module" });
  w.onmessage = ({ data }) => {
    if (data.type === "loading") return setState({ phase: state.phase === "running" ? "running" : "loading", bytes: data.bytes });
    if (!active || data.id !== active.id) return;
    if (data.type === "running") setState({ phase: "running" });
    else if (data.type === "output") active.onOutput({ kind: data.kind, value: data.value });
    else finish(data.type === "done" ? data.result : new Error(data.message));
  };
  w.onerror = () => finish(new Error("Python could not start. Check that the page was opened through a web server, not as a file."));
  return w;
}

function finish(outcome: CellResult | Error) {
  const done = active;
  active = undefined;
  setState({ phase: worker ? "ready" : "off" });
  if (outcome instanceof Error) done?.reject(outcome);
  else done?.resolve(outcome);
}

export function runPython(cellId: string, code: string, check: string | undefined, colours: Record<string, string>, onOutput: (o: OutputItem) => void): Promise<CellResult> {
  if (active) return Promise.reject(new Error("Another cell is still running"));
  if (!worker) {
    worker = start();
    if (pricesFile) worker.postMessage({ file: pricesFile });
    setState({ phase: "loading", bytes: 0, ran: new Set() });
  } else setState({ phase: "running" });
  const id = ++count;
  return new Promise<CellResult>((resolve, reject) => {
    active = { id, onOutput, resolve, reject };
    worker?.postMessage({ id, code, check, colours });
  }).then((r) => {
    if (r.ok) setState({ ran: new Set(state.ran).add(cellId) });
    return r;
  });
}

/** Ends Python at once. The next run starts a fresh one with nothing in memory. */
export function stopPython() {
  worker?.terminate();
  worker = undefined;
  finish(new Stopped("Stopped"));
  setState(OFF);
}

let pricesFile: { text: string | null } | undefined;

/** Makes a CSV available to Python as prices.csv. It never leaves this browser. */
export function setPrices(text: string | null) {
  pricesFile = { text };
  worker?.postMessage({ file: pricesFile });
}
