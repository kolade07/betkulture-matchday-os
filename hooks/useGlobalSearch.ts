"use client";

import { useMemo } from "react";
import type { MatchRecord } from "@/lib/masterWorkflow";

export type GlobalSearchResult = {
  group: string;
  href: string;
  label: string;
  meta: string;
};

export function useGlobalSearch(records: MatchRecord[], query: string) {
  return useMemo<GlobalSearchResult[]>(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];

    return records
      .flatMap((record) => {
        const items: GlobalSearchResult[] = [];
        const matchText = `${record.matchId} ${record.aiEnrichment.fixture} ${record.userInput.teamA} ${record.userInput.teamB} ${record.userInput.tournament} ${record.userInput.round}`.toLowerCase();

        if (matchText.includes(needle)) {
          items.push({
            group: "Matches",
            href: `/shepherd-interpretation/${encodeURIComponent(record.matchId)}`,
            label: record.aiEnrichment.fixture,
            meta: record.matchId,
          });
        }

        const articleText = `${record.articleBrief?.seoTitle ?? ""} ${record.articleBrief?.contentAngle ?? ""} ${record.articleDraft?.title ?? ""} ${record.editedArticle?.title ?? ""}`.toLowerCase();
        if (articleText.includes(needle)) {
          items.push({
            group: "Articles",
            href: `/article-editor/${encodeURIComponent(record.matchId)}`,
            label: record.editedArticle?.title ?? record.articleDraft?.title ?? record.articleBrief?.seoTitle ?? record.aiEnrichment.fixture,
            meta: record.aiEnrichment.fixture,
          });
        }

        (record.socialAssets ?? []).forEach((asset) => {
          const text = `${asset.title} ${asset.platform} ${asset.contentType} ${asset.assetId}`.toLowerCase();
          if (text.includes(needle)) {
            items.push({
              group: "Assets",
              href: `/publishing/${encodeURIComponent(record.matchId)}`,
              label: asset.title,
              meta: `${asset.platform} · ${asset.contentType}`,
            });
          }
        });

        (record.publishingItems ?? []).forEach((item) => {
          const text = `${item.platform} ${item.contentType} ${item.status} ${item.assetId}`.toLowerCase();
          if (text.includes(needle)) {
            items.push({
              group: "Publishing",
              href: `/publishing/${encodeURIComponent(record.matchId)}`,
              label: record.aiEnrichment.fixture,
              meta: item.status,
            });
          }
        });

        if (record.report && `${record.report.articleStatus} ${record.report.publishingStatus}`.toLowerCase().includes(needle)) {
          items.push({
            group: "Reports",
            href: `/reports/${encodeURIComponent(record.matchId)}`,
            label: record.aiEnrichment.fixture,
            meta: "Report",
          });
        }

        return items;
      })
      .slice(0, 12);
  }, [query, records]);
}
