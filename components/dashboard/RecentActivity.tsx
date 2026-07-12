import type { Article, MediaAsset, PublishingItem } from "@/lib/types";
import { StatusPill } from "@/components/shared/StatusPill";
import { getNextWorkflowStep, getRouteForWorkflowStep } from "@/lib/workflow";

type RecentActivityProps = {
  articles: Article[];
  assets: MediaAsset[];
  publishingItems: PublishingItem[];
};

type ActivityItem = {
  id: string;
  label: string;
  detail: string;
  href: string;
  timestamp: string;
  tone: "green" | "amber" | "stone";
};

function formatActivityTime(timestamp: string) {
  return new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(timestamp));
}

export function RecentActivity({
  articles,
  assets,
  publishingItems,
}: RecentActivityProps) {
  const activity: ActivityItem[] = [
    ...articles.map((article) => ({
      id: article.id,
      label: article.title,
      detail: `Article ${article.status.replace("_", " ")}`,
      href: getRouteForWorkflowStep(
        article.workflowStep ?? getNextWorkflowStep(article.status),
        article.matchId,
      ),
      timestamp: article.updatedAt,
      tone: article.status === "published" ? ("green" as const) : ("amber" as const),
    })),
    ...assets.map((asset) => ({
      id: asset.id,
      label: asset.title,
      detail: `Asset ${asset.status.replace("_", " ")}`,
      href: getRouteForWorkflowStep(
        asset.workflowStep ?? getNextWorkflowStep(asset.status),
        asset.matchId,
      ),
      timestamp: asset.updatedAt,
      tone: asset.status === "published" ? ("green" as const) : ("amber" as const),
    })),
    ...publishingItems.map((item) => ({
      id: item.id,
      label:
        assets.find((asset) => item.assetIds.includes(asset.id))?.title ?? item.channel,
      detail: `Publishing ${item.status}`,
      href:
        item.status === "published"
          ? getRouteForWorkflowStep("match_detail", item.matchId)
          : getRouteForWorkflowStep("publishing", item.matchId),
      timestamp: item.publishAt,
      tone: item.status === "published" ? ("green" as const) : ("stone" as const),
    })),
  ]
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
    .slice(0, 5);

  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-stone-950">Recent Activity</h2>

      <div className="mt-5 space-y-3">
        {activity.map((item) => (
          <a
            className="flex flex-col gap-3 rounded-md border border-stone-200 bg-stone-50 p-4 transition hover:border-emerald-300 hover:bg-emerald-50/40 sm:flex-row sm:items-center sm:justify-between"
            href={item.href}
            key={item.id}
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-stone-950">{item.label}</p>
              <p className="mt-1 text-sm text-stone-600">{item.detail}</p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span className="text-sm font-medium text-stone-600">
                {formatActivityTime(item.timestamp)}
              </span>
              <StatusPill tone={item.tone}>{item.detail.split(" ").at(-1)}</StatusPill>
              <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Open →
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
