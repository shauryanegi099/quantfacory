import { runningAverages, type AveragesSpec } from "./sims";

self.onmessage = (event: MessageEvent<{ id: number; spec: AveragesSpec }>) => {
  const { id, spec } = event.data;
  const result = runningAverages(spec);
  self.postMessage({ id, result }, { transfer: [result.values.buffer, result.sizes.buffer] });
};
