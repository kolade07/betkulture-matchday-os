import { AdminShell } from "@/components/layout/AdminShell";
import { DashboardWorkspace } from "@/components/dashboard/DashboardWorkspace";
import { PageHeader } from "@/components/layout/PageHeader";

export default function HomePage() {
  return (
    <AdminShell activePath="/">
      <PageHeader
        eyebrow="Admin"
        title="Dashboard"
        description="What needs production attention today across fixtures, drafts, QA, reviews, and scheduling."
      />
      <DashboardWorkspace />
    </AdminShell>
  );
}
