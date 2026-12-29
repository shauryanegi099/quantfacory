import type { Milestone, Project } from "@/content/projects/types";

/** Where a passed milestone is remembered. */
export const passKey = (p: Project, m: Milestone) => `project/${p.slug}/${m.cell.id}`;
