import { Rich, Tex } from "@/components/lesson/Rich";

/** Several short paragraphs. One that stands between $$ and $$ is a formula on a line of its own. */
export function Words({ children }: { children: string }) {
  return children.split("\n\n").map((p, i) => {
    const formula = /^\$\$([\s\S]+)\$\$$/.exec(p.trim());
    return formula ? (
      <div key={i} className="my-3">
        <Tex display>{formula[1]}</Tex>
      </div>
    ) : (
      <p key={i} className="!my-2">
        <Rich>{p}</Rich>
      </p>
    );
  });
}
