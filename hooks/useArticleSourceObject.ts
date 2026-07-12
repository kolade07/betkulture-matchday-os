"use client";

import { useMemo, useState } from "react";
import { getMatchById, importArticleForAtomiser } from "@/lib/masterWorkflow";
import { articleSourceService } from "@/lib/services/articleSourceService";

export function useArticleSourceObject(matchId: string) {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const match = getMatchById(matchId);

  return useMemo(() => ({
    error,
    isLoading,
    sourceMap: match?.articleSourceObject?.sourceMap,
    sourceObject: match?.articleSourceObject,
    loadSavedArticle() {
      return importArticleForAtomiser(matchId);
    },
    parseArticleContent(bodyText: string) {
      return articleSourceService.parsePastedArticle(bodyText);
    },
    extractHeadings(bodyText: string) {
      return articleSourceService.extractHeadings(bodyText);
    },
    extractSections(bodyText: string) {
      return articleSourceService.extractSections(bodyText);
    },
    extractKeyPoints(bodyText: string) {
      return articleSourceService.extractKeyPoints(bodyText, articleSourceService.extractSections(bodyText));
    },
    extractMatchAngles(bodyText: string) {
      return match ? articleSourceService.extractKeyAngles(bodyText, match, match.shepherdData) : [];
    },
    extractShepherdInsights() {
      return articleSourceService.extractShepherdInsights(match?.shepherdData);
    },
    createSourceObjectAndRoute() {
      setError(null);
      return articleSourceService.createSourceObjectFromEditedArticle(matchId);
    },
    createSourceObject(bodyText?: string) {
      if (!match) {
        setError("Match record could not be loaded.");
        return undefined;
      }
      const article = importArticleForAtomiser(matchId);
      const sourceText = bodyText ?? article?.contentText;
      if (!sourceText?.trim()) {
        setError("No saved article found. Save or import an article in the Article Editor before generating social assets.");
        return undefined;
      }
      const sourceObject = articleSourceService.runSourceObjectEngine(
        {
          bodyText: sourceText,
          metaDescription: article?.metaDescription,
          sourceType: article ? "saved_editor_article" : "pasted_article",
          title: article?.title,
        },
        match,
        match.articleBrief,
        match.shepherdData,
      );
      articleSourceService.saveArticleSourceObject(matchId, sourceObject);
      setError(null);
      return sourceObject;
    },
    saveSourceObject(sourceObject: NonNullable<typeof match>["articleSourceObject"]) {
      if (!sourceObject) return undefined;
      return articleSourceService.saveArticleSourceObject(matchId, sourceObject);
    },
    async importArticleFile(file: File) {
      if (!match) {
        setError("Match record could not be loaded.");
        return undefined;
      }
      try {
        setIsLoading(true);
        const bodyText = await articleSourceService.parseImportedArticleFile(file);
        const sourceObject = articleSourceService.runSourceObjectEngine(
          { bodyText, fileName: file.name, sourceType: "imported_file" },
          match,
          match.articleBrief,
          match.shepherdData,
        );
        articleSourceService.saveArticleSourceObject(matchId, sourceObject);
        setError(null);
        return sourceObject;
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Article import failed.");
        return undefined;
      } finally {
        setIsLoading(false);
      }
    },
    pasteDraft(bodyText: string) {
      if (!match) {
        setError("Match record could not be loaded.");
        return undefined;
      }
      const sourceObject = articleSourceService.runSourceObjectEngine(
        { bodyText, sourceType: "pasted_draft" },
        match,
        match.articleBrief,
        match.shepherdData,
      );
      articleSourceService.saveArticleSourceObject(matchId, sourceObject);
      setError(null);
      return sourceObject;
    },
  }), [error, isLoading, match, matchId]);
}
