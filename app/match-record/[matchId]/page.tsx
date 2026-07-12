import { AdminShell } from "@/components/layout/AdminShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { MatchRecordWorkflow } from "@/components/workflow/MatchRecordWorkflow";

type PageProps = {
  params: Promise<{ matchId: string }>;
};

export default async function MatchRecordPage({ params }: PageProps) {
  const { matchId } = await params;

  return (
    <AdminShell activePath="/match-record">
      <PageHeader
        eyebrow="Admin"
        title="Match Record"
        description="Saved intake facts, AI enrichment, source checks, and workflow status for one match."
      />
      <MatchRecordWorkflow matchId={decodeURIComponent(matchId)} />
    </AdminShell>
  );
}
