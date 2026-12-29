"use client";
import { useState } from "react";
import { UploadPrices } from "@/components/lesson/UploadPrices";
import { PythonCell } from "@/components/python/PythonCell";
import type { Cell } from "@/lib/python/types";
import { setEntry, useSaved } from "@/lib/storage";

const FIRST = `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(1)
steps = rng.normal(0, 1, 250)
plt.plot(np.cumsum(steps))
plt.title("A random walk of 250 steps")
plt.show()
`;
const id = (n: number) => `notebook/${n}`;

export function BlankNotebook() {
  const { code } = useSaved();
  const written = Math.max(1, ...Object.keys(code).flatMap((k) => (k.startsWith("notebook/") ? [Number(k.slice(9))] : [])));
  const [added, setAdded] = useState(1);
  const count = Math.max(written, added);
  const cells: Cell[] = Array.from({ length: count }, (_, i) => ({ id: id(i + 1), title: `Cell ${i + 1}`, code: i ? "" : FIRST }));
  const last = cells[count - 1];

  return (
    <div className="mx-auto max-w-[61rem]">
      {cells.map((c, i) => (
        <PythonCell key={c.id} cell={c} before={cells.slice(0, i)} />
      ))}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-main" onClick={() => setAdded(count + 1)}>
          Add a cell
        </button>
        {count > 1 && (
          <button
            type="button"
            className="btn"
            onClick={() => {
              if (code[last.id] && !confirm(`Delete cell ${count} and the code in it?`)) return;
              setEntry("code", last.id, undefined);
              setAdded(count - 1);
            }}
          >
            Remove cell {count}
          </button>
        )}
      </div>
      <UploadPrices />
      <p className="text-[0.98rem] text-ink-2">
        A CSV that you load is there for Python as <code>prices.csv</code>. Read it with <code>pandas.read_csv(&quot;prices.csv&quot;)</code>.
      </p>
    </div>
  );
}
