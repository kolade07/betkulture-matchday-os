import { AdminShell } from "@/components/layout/AdminShell";
import { QaReviewWorkspace } from "@/components/qa/QaReviewWorkspace";

type QaPageProps = {
  searchParams: Promise<{
    articleId?: string;
    assetId?: string;
    contentType?: string;
    matchId?: string;
    scope?: string;
  }>;
};

export default async function QaPage({ searchParams }: QaPageProps) {
  const { articleId, assetId, contentType, matchId, scope } = await searchParams;

  return (
    <AdminShell activePath="/qa-review">
      <QaReviewWorkspace
        initialArticleId={articleId}
        initialAssetId={assetId}
        initialContentType={contentType ?? scope}
        initialMatchId={matchId}
      />
    </AdminShell>
  );
}
