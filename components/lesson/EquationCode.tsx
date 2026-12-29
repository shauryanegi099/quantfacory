import katex from "katex";
import { EquationCodeView, type LinkedTerm } from "./EquationCodeView";

export interface CodeLine {
  code: string;
  term?: string;
}

/**
 * A formula beside its code. In the TeX, wrap a term as \htmlData{term=name}{...}
 * and give the matching code lines the same term name.
 */
export function EquationCode({ tex, lines, terms }: { tex: string[]; lines: CodeLine[]; terms: LinkedTerm[] }) {
  const html = tex.map((t) =>
    katex.renderToString(t, {
      displayMode: true,
      throwOnError: true,
      strict: (code: string) => (code === "htmlExtension" ? "ignore" : "error"),
      trust: (context) => context.command === "\\htmlData",
    }),
  );
  return <EquationCodeView html={html} lines={lines} terms={terms} />;
}
