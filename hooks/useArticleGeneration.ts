"use client";

import { useMemo, useState } from "react";
import { useAutomationAction } from "@/hooks/useAutomationAction";
import { useMatch } from "@/hooks/useMasterWorkflow";
import { articleGenerationService } from "@/lib/services/articleGenerationService";
import { updateMatchById, type ArticleBrief, type ArticleDraft, type MatchRecord, type SourceMap } from "@/lib/masterWorkflow";

export function useArticleGeneration(matchId?: string) {
  const workflow = useMatch(matchId);
  const [articleDraft, setArticleDraft] = useState<ArticleDraft | undefined>(workflow.match?.articleDraft);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [sourceMap, setSourceMap] = useState<SourceMap | undefined>(workflow.match?.articleDraft?.sourceMap);
  const createDraftAutomation = useAutomationAction<
    { articleBrief: ArticleBrief; matchRecord: MatchRecord },
    ArticleDraft
  >({ endpoint: "/api/automations/create-draft" });

  return useMemo(() => ({
    articleDraft: articleDraft ?? workflow.match?.articleDraft,
    error,
    isLoading,
    sourceMap,
    async generateArticleDraftFromBrief() {
      if (!workflow.match?.articleBrief) {
        setError("Create an ArticleBrief before generating a draft.");
        return undefined;
      }
      setIsLoading(true);
      setError(null);
      try {
        const next = await createDraftAutomation.run({
          articleBrief: workflow.match.articleBrief,
          matchRecord: workflow.match,
        });
        updateMatchById(workflow.match.matchId, { articleDraft: next, status: "article_generated" });
        setArticleDraft(next);
        setSourceMap(next.sourceMap);
        workflow.refresh();
        return next;
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Article draft generation failed.");
        return undefined;
      } finally {
        setIsLoading(false);
      }
    },
  }), [articleDraft, createDraftAutomation, error, isLoading, sourceMap, workflow]);
}
