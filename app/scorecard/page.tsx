import { PublicShell } from "@/components/layout/PublicShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { PublicHubWorkflow } from "@/components/workflow/MasterWorkflowPages";

export default function ScorecardPage() {
  return (
    <PublicShell activePath="/scorecard">
      <PageHeader
        eyebrow="Public"
        title="Scorecard"
        description="Public accountability memory from approved match records."
      />
      <PublicHubWorkflow />
    </PublicShell>
  );
}
