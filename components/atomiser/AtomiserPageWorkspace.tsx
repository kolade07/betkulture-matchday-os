"use client";

import { AtomiserWorkspace } from "@/components/atomiser/AtomiserWorkspace";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { StatusPill } from "@/components/shared/StatusPill";
import { useLocalData } from "@/hooks/useLocalData";
import { appRoutes } from "@/lib/routes";
import type { Article } from "@/lib/types";

type AtomiserPageWorkspaceProps = {
  initialArticleId?: string;
};

const workflowButtonClasses =
  "bk-btn bk-btn-md text-sm";

function EmptyAtomiserState({
  approvedArticles,
  invalidArticleId,
}: {
  approvedArticles: Article[];
  invalidArticleId?: string;
}) {
  if (invalidArticleId) {
    return (
      <>
        <PageHeader
          eyebrow="Admin"
          title="Social Atomiser"
          description="Choose an approved source article to generate channel-ready assets."
        />
        <EmptyState
          description="That article is not approved or could not be found. Send a source article through QA before atomising it."
          primaryAction={{ href: appRoutes.editor, label: "Go to Article Editor" }}
          secondaryAction={{ href: appRoutes.atomiser, label: "Choose Approved Article" }}
          title="Article not available"
        />
      </>
    );
  }

  if (approvedArticles.length === 0) {
    return (
      <>
        <PageHeader
          eyebrow="Admin"
          title="Social Atomiser"
          description="Choose an approved source article to generate channel-ready assets."
        />
        <EmptyState
          description="No approved article is ready for atomising yet. Finish or approve a source article first."
          primaryAction={{ href: appRoutes.editor, label: "Go to Article Editor" }}
          secondaryAction={{ href: `${appRoutes.qa}?scope=article`, label: "Open QA Review" }}
          title="No approved article yet"
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Admin"
        title="Social Atomiser"
        description="Choose an approved source article to generate channel-ready assets."
      />
      <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-stone-950">Approved articles</h2>
          <StatusPill tone="green">{approvedArticles.length} available</StatusPill>
        </div>

        <div className="mt-5 space-y-3">
          {approvedArticles.map((article) => (
            <a
              className="block rounded-md border border-stone-200 bg-stone-50 p-4 transition hover:border-emerald-300 hover:bg-emerald-50/40"
              href={`/atomiser?articleId=${encodeURIComponent(article.id)}`}
              key={article.id}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-stone-950">{article.title}</p>
                  <p className="mt-1 text-sm leading-6 text-stone-600">
                    {article.metaDescription}
                  </p>
                </div>
                <StatusPill tone="green">{article.type}</StatusPill>
              </div>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Open →
              </p>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}

export function AtomiserPageWorkspace({ initialArticleId }: AtomiserPageWorkspaceProps) {
  const { data: articles } = useLocalData("articles");
  const approvedArticles = articles.filter((article) => article.status === "approved");
  const selectedArticle = initialArticleId
    ? approvedArticles.find((article) => article.id === initialArticleId)
    : undefined;

  if (!selectedArticle) {
    return (
      <EmptyAtomiserState
        approvedArticles={approvedArticles}
        invalidArticleId={initialArticleId}
      />
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Admin"
        title="Social Atomiser"
        description="Turn one approved matchday narrative into channel-ready social atoms."
        actions={
          <a
            className={workflowButtonClasses}
            href={`/qa?contentType=article&articleId=${encodeURIComponent(selectedArticle.id)}`}
          >
            Review Source
          </a>
        }
      />
      <AtomiserWorkspace article={selectedArticle} />
    </>
  );
}
