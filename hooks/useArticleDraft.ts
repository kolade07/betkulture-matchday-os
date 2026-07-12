"use client";

import { useMemo, useState } from "react";
import { useAutomationAction } from "@/hooks/useAutomationAction";
import { updateMatchById, type ArticleBrief, type ArticleDraft, type MatchRecord } from "@/lib/masterWorkflow";
import { useMatch } from "@/hooks/useMasterWorkflow";
import { articleGenerationService } from "@/lib/services/articleGenerationService";

export function useArticleDraft(matchId: string) {
  const workflow = useMatch(matchId);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const createDraftAutomation = useAutomationAction<
    { articleBrief: ArticleBrief; matchRecord: MatchRecord },
    ArticleDraft
  >({ endpoint: "/api/automations/create-draft" });

  return useMemo(() => ({
    articleDraft: workflow.match?.articleDraft,
    async createDraftFromBrief() {
      if (!workflow.match?.articleBrief) {
        setError("Article brief is required before creating a draft.");
        return undefined;
      }
      setIsLoading(true);
      setError(null);
      try {
        const draft = await createDraftAutomation.run({
          articleBrief: workflow.match.articleBrief,
          matchRecord: workflow.match,
        });
        updateMatchById(matchId, { articleDraft: draft, status: "article_generated" });
        workflow.refresh();
        return draft;
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Draft generation failed.");
        return undefined;
      } finally {
        setIsLoading(false);
      }
    },
    error,
    isLoading,
    runDraftQualityChecks(draft: ArticleDraft = workflow.match?.articleDraft as ArticleDraft) {
      if (!workflow.match || !draft) return undefined;
      return articleGenerationService.validateArticleDraft(draft, workflow.match);
    },
    saveDraft(draft: ArticleDraft) {
      const saved = updateMatchById(matchId, { articleDraft: { ...draft, updatedAt: new Date().toISOString() } });
      workflow.refresh();
      return saved;
    },
    updateDraft(changes: Partial<ArticleDraft>) {
      if (!workflow.match?.articleDraft) return undefined;
      const saved = updateMatchById(matchId, {
        articleDraft: { ...workflow.match.articleDraft, ...changes, updatedAt: new Date().toISOString() },
      });
      workflow.refresh();
      return saved;
    },
  }), [createDraftAutomation, error, isLoading, matchId, workflow]);
}
