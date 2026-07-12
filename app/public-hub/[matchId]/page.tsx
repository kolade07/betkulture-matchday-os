import { PageHeader } from "@/components/layout/PageHeader";
import { PublicShell } from "@/components/layout/PublicShell";
import { PublicHubWorkflow } from "@/components/workflow/MasterWorkflowPages";

type PageProps = {
  params: Promise<{ matchId: string }>;
};

export default async function PublicHubMatchPage({ params }: PageProps) {
  const { matchId } = await params;

  return (
    <PublicShell activePath="/public-hub">
      <PageHeader
        eyebrow="Public"
        title="Public Hub"
        description="Approved match context with uncertainty, responsible notes, and scorecard memory."
      />
      <PublicHubWorkflow matchId={decodeURIComponent(matchId)} />
    </PublicShell>
  );
}
