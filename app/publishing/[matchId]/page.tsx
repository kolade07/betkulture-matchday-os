import { AdminShell } from "@/components/layout/AdminShell";
import { PublishingQueueWorkflow } from "@/components/workflow/MasterWorkflowPages";

type PageProps = {
  params: Promise<{ matchId: string }>;
};

export default async function PublishingMatchPage({ params }: PageProps) {
  const { matchId } = await params;

  return (
    <AdminShell activePath="/publishing">
      <PublishingQueueWorkflow matchId={decodeURIComponent(matchId)} />
    </AdminShell>
  );
}
