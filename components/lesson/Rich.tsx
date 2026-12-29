import katex from "katex";
import { Fragment } from "react";

export const texHtml = (tex: string, display = false) => katex.renderToString(tex, { displayMode: display, throwOnError: true, strict: true });

/** A short string with $maths$, **bold**, *italic* and `code`. Bold and italic text may hold maths. */
export function Rich({ children }: { children: string }) {
  return children.split(/(\$[^$]+\$|`[^`]+`|\*\*[^*]+\*\*|\*[^*\s](?:[^*]*[^*\s])?\*)/).map((part, i) => {
    if (part.startsWith("$")) return <span key={i} dangerouslySetInnerHTML={{ __html: texHtml(part.slice(1, -1)) }} />;
    if (/^`.+`$/.test(part)) return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.startsWith("**")) return <strong key={i}><Rich>{part.slice(2, -2)}</Rich></strong>;
    if (/^\*\S.*\*$/.test(part)) return <em key={i}><Rich>{part.slice(1, -1)}</Rich></em>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export function Tex({ children, display = false }: { children: string; display?: boolean }) {
  return <span className={display ? "block overflow-x-auto" : undefined} dangerouslySetInnerHTML={{ __html: texHtml(children, display) }} />;
}
