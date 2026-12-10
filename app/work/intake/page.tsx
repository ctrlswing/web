import type { Metadata } from "next";
import { IntakeForm } from "@/components/IntakeForm";
import { Page } from "@/components/Page";
import { pageMetadata } from "@/lib/meta";

export const metadata: Metadata = pageMetadata({
  title: "Audit intake",
  description: "A few quick questions before I dig into your Google and Microsoft Ads accounts.",
  share: "work",
  robots: { index: false, follow: false },
});

type Props = { searchParams: Promise<{ intake?: string }> };

export default async function AuditIntake({ searchParams }: Props) {
  const { intake } = await searchParams;
  return (
    <Page nav="work">
      <article className="qp-prose">
        <h1>Audit intake</h1>
        <p>
          A few quick questions before I dig into your accounts. Ad data shows what happened, not why. Short, messy
          answers are totally fine.
        </p>
        <IntakeForm status={intake} />
      </article>
    </Page>
  );
}
