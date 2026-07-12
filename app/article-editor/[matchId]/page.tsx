import { AdminShell } from "@/components/layout/AdminShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { ArticleEditorWorkflow } from "@/components/workflow/MasterWorkflowPages";
import { ArticleTacticsAccent } from "@/components/illustrations/ReferenceAccents";

type PageProps = {
  params: Promise<{ matchId: string }>;
};

export default async function ArticleEditorMatchPage({ params }: PageProps) {
  const { matchId } = await params;

  return (
    <AdminShell activePath="/article-editor">
      <div className="relative">
        <ArticleTacticsAccent className="pointer-events-none absolute right-0 top-0 h-44 w-[34rem]" />
        <PageHeader
          eyebrow="Admin"
          title="Article Editor"
          description="Craft high-quality, Shepherd-led articles. Refine, fact-check, and send to the Social Atomiser."
        />
      </div>
      <ArticleEditorWorkflow matchId={decodeURIComponent(matchId)} />
    </AdminShell>
  );
}
