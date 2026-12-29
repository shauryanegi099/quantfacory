import type { Metadata } from "next";
import { ReviewDeck } from "@/components/site/ReviewDeck";
import { Page } from "@/components/site/Page";

export const metadata: Metadata = { title: "Review" };

export default function ReviewPage() {
  return (
    <Page title="Review" intro={<p>Say the answer aloud before you turn the card. Then be honest. Cards you find hard come back sooner.</p>}>
      <ReviewDeck />
    </Page>
  );
}
