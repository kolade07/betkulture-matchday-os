import { AdminShell } from "@/components/layout/AdminShell";
import { QaReviewWorkspace } from "@/components/qa/QaReviewWorkspace";

type PageProps = {
  params: Promise<{ matchId: string }>;
  searchParams: Promise<{
    articleId?: string;
    assetId?: string;
    contentType?: string;
  }>;
};

export default async function QaReviewMatchPage({ params, searchParams }: PageProps) {
  const { matchId } = await params;
  const query = await searchParams;

  return (
    <AdminShell activePath="/qa-review">
      <QaReviewWorkspace
        initialArticleId={query.articleId}
        initialAssetId={query.assetId}
        initialContentType={query.contentType}
        initialMatchId={decodeURIComponent(matchId)}
      />
    </AdminShell>
  );
}
