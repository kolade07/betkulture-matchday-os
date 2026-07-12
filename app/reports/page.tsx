import { AdminShell } from "@/components/layout/AdminShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { ReportsWorkflow } from "@/components/workflow/MasterWorkflowPages";

export default function ReportsPage() {
  return (
    <AdminShell activePath="/reports">
      <PageHeader
        eyebrow="Admin"
        title="Reports"
        description="Operational reporting from real workflow activity across matches, articles, assets, QA, and publishing."
      />
      <ReportsWorkflow />
    </AdminShell>
  );
}
