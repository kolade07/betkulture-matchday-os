import { AdminShell } from "@/components/layout/AdminShell";
import { QaReviewWorkspace } from "@/components/qa/QaReviewWorkspace";

type QaReviewPageProps = {
  searchParams: Promise<{
    articleId?: string;
    assetId?: string;
    contentType?: string;
    matchId?: string;
  }>;
};

export default async function QaReviewPage({ searchParams }: QaReviewPageProps) {
  const query = await searchParams;

  return (
    <AdminShell activePath="/qa-review">
      <QaReviewWorkspace
        initialArticleId={query.articleId}
        initialAssetId={query.assetId}
        initialContentType={query.contentType}
        initialMatchId={query.matchId}
      />
    </AdminShell>
  );
}
