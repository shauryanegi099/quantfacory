import { FORMULAS } from "@/content/formulas";
import { NotebookView } from "./NotebookView";
import { Tex } from "./Rich";

export const Notebook = ({ lesson }: { lesson: string }) => (
  <NotebookView lesson={lesson} formulas={FORMULAS.filter((f) => f.lesson === lesson).map((f) => ({ name: f.name, formula: <Tex display>{f.tex}</Tex> }))} />
);
