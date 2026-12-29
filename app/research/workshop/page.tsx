import type { Metadata } from "next";
import Link from "next/link";
import { Workshop } from "@/components/research/Workshop";
import { Page } from "@/components/site/Page";

export const metadata: Metadata = { title: "Function workshop" };

export default function WorkshopPage() {
  return (
    <Page
      title="Function workshop"
      intro={
        <>
          <p>
            <Link href="/research/">Research guide</Link>. These are the five functions you write for the papers. The checks use the same reference numbers as the project&apos;s tests.
          </p>
          <p className="mt-3">There are no solutions here, on purpose. When you are stuck, read the message, go back to the lesson, or ask Claude to teach you the idea. Do not ask for the code: in an interview, somebody will point at a line and ask why.</p>
        </>
      }
    >
      <Workshop />
    </Page>
  );
}
