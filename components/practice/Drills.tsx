"use client";
import { useEffect, useState } from "react";
import { loadDrills } from "@/content/drills";
import type { Drill } from "@/lib/drill";
import { LOAD_FAILED } from "@/lib/use-study";
import { DrillCard } from "./DrillCard";

/** The checked questions of one lesson, at the start of its practice. */
export function Drills({ lesson }: { lesson: string }) {
  const [drills, setDrills] = useState<Drill[]>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let here = true;
    loadDrills(lesson).then((all) => here && setDrills(all), () => here && setFailed(true));
    return () => {
      here = false;
    };
  }, [lesson]);
  return (
    <div data-drills={lesson} className="font-sans">
      <p>
        Write a number or a calculation, such as <code>1 - 2/e</code> or <code>C(5,2)/2^5</code>, and have it checked. <em>New numbers</em> gives you the same question again with other values.
      </p>
      {failed && <p role="status">{LOAD_FAILED}</p>}
      {!drills && !failed && <p className="text-ink-2">Loading the questions</p>}
      <ol className="!list-none !pl-0">
        {drills?.map((x, i) => (
          <DrillCard key={x.title} drill={x} id={`${lesson}/${i}`} at={i} number={i + 1} />
        ))}
      </ol>
      <p>The problems below are longer, and you compare your work with the full solution.</p>
    </div>
  );
}
