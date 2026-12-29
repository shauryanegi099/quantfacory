import { curve } from "./curve";
import { hedging } from "./hedging";
import { library } from "./library";
import { pairs } from "./pairs";
import { risk } from "./risk";
import { surface } from "./surface";
import type { Project } from "./types";

export const PROJECTS: Project[] = [library, hedging, surface, curve, pairs, risk];
