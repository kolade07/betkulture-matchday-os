import { AdminShell } from "@/components/layout/AdminShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { SocialAtomiserWorkflow } from "@/components/workflow/MasterWorkflowPages";

type PageProps = {
  params: Promise<{ matchId: string }>;
};

export default async function SocialAtomiserMatchPage({ params }: PageProps) {
  const { matchId } = await params;

  return (
    <AdminShell activePath="/social-atomiser">
      <PageHeader
        eyebrow="Admin"
        title="Social Atomiser"
        description="Generate, compare, preview, and queue platform-ready assets."
      />
      <SocialAtomiserWorkflow matchId={decodeURIComponent(matchId)} />
    </AdminShell>
  );
}
