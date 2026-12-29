import type { Metadata } from "next";
import { ModelShelf } from "@/components/site/ModelShelf";
import { Page } from "@/components/site/Page";

export const metadata: Metadata = { title: "Models" };

export default function ModelsPage() {
  return (
    <Page title="Your models" intro={<p>One page for each model you have analysed: what it is for, what it assumes, and how far to trust it.</p>}>
      <ModelShelf />
    </Page>
  );
}
