/** Programs in other languages than Python. The site shows them with their real output, and the reader runs them at home. */
export interface Program {
  /** as in "21.1/layout" */
  id: string;
  title: string;
  /** name of the file to save it as, such as layout.cpp */
  file: string;
  code: string;
  /** what it printed when it was run, shown under the code */
  output: string;
  /** Lines of the output that must come out the same every time. Leave it out if all of them do. A program that measures time needs it. */
  steady?: string[];
  /** The program shows a mistake on purpose, so the check for bad memory use is left out. */
  faulty?: boolean;
}

/** The commands that turn the file into a program and start it. */
export const buildCommand = (file: string) => `c++ -std=c++20 -O2 -Wall -Wextra ${file} -o ${file.replace(/\.cpp$/, "")} && ./${file.replace(/\.cpp$/, "")}`;

export type Ink = "comment" | "string" | "keyword" | "plain";
const WORDS =
  "alignas|auto|bool|break|case|catch|char|class|concept|const|constexpr|continue|default|delete|do|double|else|enum|explicit|false|float|for|friend|if|inline|int|long|namespace|new|noexcept|nullptr|operator|override|private|protected|public|requires|return|short|signed|sizeof|static|struct|switch|template|this|throw|true|try|typename|unsigned|using|virtual|void|while";
const PIECES = new RegExp(String.raw`(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])+'|(?<=#include )<[\w./]+>)|(#\w+|\b(?:${WORDS})\b)`, "g");

/** Cuts C++ into coloured pieces. Put together again, they are the code. */
export function colourCpp(code: string): { ink: Ink; text: string }[] {
  const out: { ink: Ink; text: string }[] = [];
  let at = 0;
  for (const m of code.matchAll(PIECES)) {
    if (m.index > at) out.push({ ink: "plain", text: code.slice(at, m.index) });
    out.push({ ink: m[1] ? "comment" : m[2] ? "string" : "keyword", text: m[0] });
    at = m.index + m[0].length;
  }
  if (at < code.length) out.push({ ink: "plain", text: code.slice(at) });
  return out;
}
