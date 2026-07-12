import { redirect } from "next/navigation";
import { AdminShell } from "@/components/layout/AdminShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";

type EditorPageProps = {
  searchParams: Promise<{ matchId?: string }>;
};

export default async function EditorPage({ searchParams }: EditorPageProps) {
  const { matchId } = await searchParams;

  if (matchId) {
    redirect(`/article-editor/${encodeURIComponent(matchId)}`);
  }

  return (
    <AdminShell activePath="/article-editor">
      <PageHeader
        eyebrow="Admin"
        title="Article Editor"
        description="Open a generated match article by matchId."
      />
      <EmptyState
        description="Generate an article from Shepherd Interpretation before opening the editor."
        primaryAction={{ href: "/match-intake", label: "Start Match Intake" }}
        secondaryAction={{ href: "/", label: "Go to Dashboard" }}
        title="No article selected"
      />
    </AdminShell>
  );
}
