import type { Article, MediaAsset, PublishingItem } from "@/lib/types";
import { StatusPill } from "@/components/shared/StatusPill";
import { getRouteForWorkflowStep } from "@/lib/workflow";

type ProductionBlockersProps = {
  articles: Article[];
  assets: MediaAsset[];
  publishingItems: PublishingItem[];
};

export function ProductionBlockers({
  articles,
  assets,
  publishingItems,
}: ProductionBlockersProps) {
  const draftArticles = articles.filter((article) => article.status === "draft");
  const assetsInQa = assets.filter((asset) => asset.status === "in_review");
  const queuedPublishing = publishingItems.filter((item) => item.status === "queued");
  const atgReviewsPending = articles.filter(
    (article) => article.type === "ATG" && article.status === "in_review",
  );

  const blockers = [
    {
      label: "Articles in Draft",
      count: draftArticles.length,
      detail: "Need editorial completion before QA handoff.",
      href: getRouteForWorkflowStep("editor", draftArticles[0]?.matchId),
    },
    {
      label: "Assets in QA",
      count: assetsInQa.length,
      detail: "Awaiting approval before scheduling.",
      href: getRouteForWorkflowStep("qa_asset", assetsInQa[0]?.matchId),
    },
    {
      label: "Ready to Schedule",
      count: queuedPublishing.length,
      detail: "Queued items waiting for a publishing slot.",
      href: getRouteForWorkflowStep("publishing", queuedPublishing[0]?.matchId),
    },
    {
      label: "ATG Reviews Pending",
      count: atgReviewsPending.length,
      detail: "ATG copy waiting for review decision.",
      href: getRouteForWorkflowStep("qa_article", atgReviewsPending[0]?.matchId),
    },
  ];

  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-stone-950">
          Needs Production Attention Today
        </h2>
        <StatusPill tone={blockers.some((item) => item.count > 0) ? "amber" : "green"}>
          Operational
        </StatusPill>
      </div>

      <div className="mt-5 space-y-3">
        {blockers.map((blocker) => (
          <a
            className="flex items-start justify-between gap-4 rounded-md border border-stone-200 bg-stone-50 p-4 transition hover:border-emerald-300 hover:bg-emerald-50/40"
            href={blocker.href}
            key={blocker.label}
          >
            <div>
              <p className="text-sm font-semibold text-stone-950">{blocker.label}</p>
              <p className="mt-1 text-sm text-stone-600">{blocker.detail}</p>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Open →
              </p>
            </div>
            <span className="text-xl font-bold text-stone-950">{blocker.count}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
