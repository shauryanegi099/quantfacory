import Link from "next/link";
import { Page } from "@/components/site/Page";

export default function NotFound() {
  return (
    <Page title="This page does not exist">
      <p className="text-[1.1rem]">
        Find what you were looking for on the <Link href="/map/">course map</Link>.
      </p>
    </Page>
  );
}
