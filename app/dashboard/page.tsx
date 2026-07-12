import { AdminShell } from "@/components/layout/AdminShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { DashboardWorkspace } from "@/components/dashboard/DashboardWorkspace";

export default function DashboardPage() {
  return (
    <AdminShell activePath="/">
      <PageHeader
        title="Dashboard"
        description="What needs production attention today across fixtures, drafts, QA, reviews, and scheduling."
      />
      <DashboardWorkspace />
    </AdminShell>
  );
}
