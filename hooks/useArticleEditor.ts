"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { saveEditedArticle, type EditedArticle } from "@/lib/masterWorkflow";
import { useMatch } from "@/hooks/useMasterWorkflow";
import { articleSourceService } from "@/lib/services/articleSourceService";

export function useArticleEditor(matchId: string) {
  const router = useRouter();
  const workflow = useMatch(matchId);
  const [editorMode, setEditorMode] = useState<"brief" | "draft" | "article">(
    workflow.match?.editedArticle || workflow.match?.articleDraft ? "article" : "brief",
  );
  const [error, setError] = useState<string | null>(null);

  return useMemo(() => ({
    articleDraft: workflow.match?.articleDraft,
    articleSourceObject: workflow.match?.articleSourceObject,
    brief: workflow.match?.articleBrief,
    editedArticle: workflow.match?.editedArticle,
    editorMode,
    error,
    importArticle(bodyText: string) {
      if (!workflow.match) {
        setError("Match record is required before importing an article.");
        return undefined;
      }
      try {
        const sourceObject = articleSourceService.runSourceObjectEngine(
          { bodyText, sourceType: "pasted_draft" },
          workflow.match,
          workflow.match.articleBrief,
          workflow.match.shepherdData,
        );
        articleSourceService.saveArticleSourceObject(matchId, sourceObject);
        workflow.refresh();
        return sourceObject;
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Article import failed.");
        return undefined;
      }
    },
    loadBriefAndDraft() {
      return {
        articleDraft: workflow.match?.articleDraft,
        brief: workflow.match?.articleBrief,
      };
    },
    saveArticle(article: EditedArticle) {
      saveEditedArticle(matchId, { ...article, updatedAt: new Date().toISOString() });
      articleSourceService.saveArticle(matchId, article);
      workflow.refresh();
    },
    sendToAtomiser() {
      if (!workflow.match?.editedArticle && !workflow.match?.articleSourceObject) {
        setError("Save or import an article before sending to Atomiser.");
        return;
      }
      router.push(`/social-atomiser/${encodeURIComponent(matchId)}`);
    },
    setEditorMode,
    updateEditorContent(article: EditedArticle, contentText: string) {
      return { ...article, contentHtml: contentText.replaceAll("\n", "<br />"), contentText };
    },
  }), [editorMode, error, matchId, router, workflow]);
}
