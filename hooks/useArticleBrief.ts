"use client";

import { useMemo, useState } from "react";
import { useAutomationAction } from "@/hooks/useAutomationAction";
import { getMatchById, updateMatchById, type ArticleBrief, type MatchRecord } from "@/lib/masterWorkflow";
import { seoBriefService } from "@/lib/services/seoBriefService";

export function useArticleBrief(matchId: string) {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const match = getMatchById(matchId);
  const brief = match?.articleBrief;
  const createBriefAutomation = useAutomationAction<
    { matchRecord: MatchRecord; shepherdInterpretation: NonNullable<MatchRecord["shepherdData"]> },
    { articleBrief: ArticleBrief }
  >({ endpoint: "/api/automations/create-brief" });

  return useMemo(() => ({
    brief,
    error,
    isLoading,
    sourceMap: brief?.sourceMap,
    async createBrief() {
      if (!match) {
        setError("Match record is required before creating a brief.");
        return undefined;
      }
      if (!match.shepherdData) {
        setError("Shepherd interpretation is required before creating a brief.");
        return undefined;
      }
      setIsLoading(true);
      setError(null);
      try {
        const result = await createBriefAutomation.run({
          matchRecord: match,
          shepherdInterpretation: match.shepherdData,
        });
        updateMatchById(matchId, {
          articleBrief: result.articleBrief,
          articleDraft: undefined,
          status: "article_generated",
        });
        return result;
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Article brief generation failed.");
        return undefined;
      } finally {
        setIsLoading(false);
      }
    },
    downloadBrief(format: "md" | "txt" = "md") {
      if (!brief) return undefined;
      return seoBriefService.downloadArticleBrief(brief, format);
    },
    editBriefMetadata(updates: Partial<NonNullable<typeof brief>>) {
      if (!match || !brief) return undefined;
      return updateMatchById(matchId, { articleBrief: { ...brief, ...updates } });
    },
  }), [brief, createBriefAutomation, error, isLoading, match, matchId]);
}
