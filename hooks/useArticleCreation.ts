"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAutomationAction } from "@/hooks/useAutomationAction";
import { getMatchById, updateMatchById, type ArticleBrief, type MatchRecord } from "@/lib/masterWorkflow";

export function useArticleCreation(matchId: string) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const createBriefAutomation = useAutomationAction<
    { matchRecord: MatchRecord; shepherdInterpretation: NonNullable<MatchRecord["shepherdData"]> },
    { articleBrief: ArticleBrief }
  >({ endpoint: "/api/automations/create-brief" });

  return useMemo(() => {
    function validateBriefInputs() {
      const match = getMatchById(matchId);
      return {
        match,
        ok: Boolean(match?.shepherdData),
        reason: match ? match.shepherdData ? "" : "Shepherd interpretation is required." : "Match record could not be loaded.",
      };
    }

    async function createDetailedBrief() {
      const { match, ok, reason } = validateBriefInputs();
      if (!match || !ok) {
        setError(reason);
        return undefined;
      }
      setIsLoading(true);
      setError(null);
      try {
        const result = await createBriefAutomation.run({
          matchRecord: match,
          shepherdInterpretation: match.shepherdData as NonNullable<MatchRecord["shepherdData"]>,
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
    }

    return {
      createBriefAndDraft() {
        return createDetailedBrief().then((result) => {
          if (result) router.push(`/article-editor/${encodeURIComponent(matchId)}`);
          return result;
        });
      },
      createDetailedBrief,
      error,
      isLoading,
      routeToEditor() {
        router.push(`/article-editor/${encodeURIComponent(matchId)}`);
      },
      saveArticleBrief: createDetailedBrief,
      validateBriefInputs,
    };
  }, [createBriefAutomation, error, isLoading, matchId, router]);
}
