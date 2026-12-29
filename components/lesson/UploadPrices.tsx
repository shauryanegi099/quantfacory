"use client";
import { useRef, useState } from "react";
import { setPrices } from "@/lib/python/client";

export function UploadPrices() {
  const input = useRef<HTMLInputElement>(null);
  const [name, setName] = useState<string>();
  const [error, setError] = useState<string>();

  async function take(file: File | undefined) {
    if (!file) return;
    const text = await file.text();
    const rows = text.trim().split(/\r?\n/);
    if (rows.length < 30 || !/\d/.test(rows[1] ?? "")) {
      setError("This needs a CSV with a header row and at least 30 rows, with prices in the last column.");
      return;
    }
    setPrices(text);
    setError(undefined);
    setName(file.name);
  }

  return (
    <div className="my-5 flex flex-wrap items-center gap-3 font-sans text-[0.98rem]">
      <input ref={input} type="file" accept=".csv,text/csv" className="sr-only" aria-label="Load a CSV of daily prices" tabIndex={-1} onChange={(e) => take(e.target.files?.[0])} />
      <button type="button" className="btn" onClick={() => input.current?.click()}>
        Load my own prices
      </button>
      {name && (
        <button
          type="button"
          className="btn"
          onClick={() => {
            setPrices(null);
            setName(undefined);
            if (input.current) input.current.value = "";
          }}
        >
          Go back to synthetic
        </button>
      )}
      <span role="status" className="text-ink-2">
        {error ?? (name ? `Using ${name}. Run the cell again.` : "A CSV with one row per day. It stays in this browser.")}
      </span>
    </div>
  );
}
