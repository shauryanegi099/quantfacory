"use client";
import { PanelView, type PanelSpec } from "./Stage";

/** A canvas chart with no timeline, drawn in the same style as the animations. */
export const Chart = ({ panel }: { panel: PanelSpec }) => <PanelView panel={panel} t={1} />;
