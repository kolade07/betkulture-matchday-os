import { PageHeader } from "@/components/layout/PageHeader";
import { PublicShell } from "@/components/layout/PublicShell";
import { PublicHubWorkflow } from "@/components/workflow/MasterWorkflowPages";

export default function PublicHubPage() {
  return (
    <PublicShell activePath="/public-hub">
      <PageHeader
        eyebrow="Public"
        title="Public Hub"
        description="Approved match context with uncertainty, responsible notes, and scorecard memory."
      />
      <PublicHubWorkflow />
    </PublicShell>
  );
}
