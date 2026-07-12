import { AdminShell } from "@/components/layout/AdminShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { ReportsWorkflow } from "@/components/workflow/MasterWorkflowPages";

type PageProps = {
  params: Promise<{ matchId: string }>;
};

export default async function MatchReportsPage({ params }: PageProps) {
  const { matchId } = await params;

  return (
    <AdminShell activePath="/reports">
      <PageHeader
        eyebrow="Admin"
        title="Match Report"
        description="Match-specific production summary and operator-proof notes."
      />
      <ReportsWorkflow matchId={decodeURIComponent(matchId)} />
    </AdminShell>
  );
}
