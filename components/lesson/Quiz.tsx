import type { LessonData } from "@/lib/lesson-types";
import { QuizView } from "./QuizView";
import { Rich } from "./Rich";

export function Quiz({ lesson, questions }: { lesson: string; questions: LessonData["quiz"] }) {
  return (
    <QuizView
      lesson={lesson}
      questions={questions.map((q) => ({
        question: <Rich>{q.question}</Rich>,
        options: q.options.map((o) => ({ text: <Rich>{o.text}</Rich>, why: <Rich>{o.why}</Rich>, correct: o.correct ?? false })),
      }))}
    />
  );
}
