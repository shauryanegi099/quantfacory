import type { Metadata } from "next";
import { QuestionSets } from "@/components/practice/QuestionSets";
import { Page } from "@/components/site/Page";

export const metadata: Metadata = { title: "Questions" };

export default function QuestionsPage() {
  return (
    <Page title="Questions" intro={<p>Every lesson has questions with an answer that is checked at once. Here they come mixed, ten at a time from one module, so that you have to decide yourself which idea is needed. The ones you have not solved yet come first.</p>}>
      <QuestionSets />
    </Page>
  );
}
