"use client";
import dynamic from "next/dynamic";
import { SceneView } from "@/components/engine/SceneView";
import { SCENE_FILES } from "@/content/generated/scene-files";
import type { FirstScene } from "@/content/scenes";

const loading = () => <div className="wide tool my-10 h-[40rem] glass rounded-2xl" aria-hidden />;

const PARTS = {
  "coin-luck": dynamic(() => import("./CoinLuck").then((m) => m.CoinLuck), { loading }),
  insurer: dynamic(() => import("./Insurer").then((m) => m.Insurer), { loading }),
  "option-paths": dynamic(() => import("./OptionPaths").then((m) => m.OptionPaths), { loading }),
  failures: dynamic(() => import("./Failures").then((m) => m.Failures), { loading }),
  "running-averages": dynamic(() => import("./RunningAverages").then((m) => m.RunningAverages), { loading }),
  "coin-flips": dynamic(() => import("./CoinFlips").then((m) => m.CoinFlips), { loading }),
  "quadratic-variation": dynamic(() => import("./QuadraticVariation").then((m) => m.QuadraticVariation), { loading }),
  "ito-lemma": dynamic(() => import("./ItoLemma").then((m) => m.ItoLemma), { loading }),
} satisfies Record<FirstScene, unknown>;

const NEW = Object.fromEntries(
  Object.entries(SCENE_FILES).map(([slug, file]) => [
    slug,
    dynamic(
      () =>
        file().then(({ scenes }) => {
          const spec = scenes[slug];
          if (!spec) throw new Error(`scenes.ts has no animation called ${slug}`);
          const Scene = () => <SceneView spec={spec} />;
          return Scene;
        }),
      { loading },
    ),
  ]),
);

export function SceneBySlug({ slug }: { slug: string }) {
  const Scene = slug in PARTS ? PARTS[slug as FirstScene] : NEW[slug];
  if (!Scene) throw new Error(`No animation called ${slug}`);
  return <Scene />;
}
