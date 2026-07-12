"use client";

import { useCallback, useMemo, useState } from "react";
import { useAutomationAction } from "@/hooks/useAutomationAction";
import { useMatch } from "@/hooks/useMasterWorkflow";
import {
  deleteSocialAsset,
  saveSocialAsset,
  updateSocialAsset,
  type ArticleBrief,
  type MatchRecord,
  type SocialAsset,
} from "@/lib/masterWorkflow";
import { atomisationService } from "@/lib/services/atomisationService";
import { articleSourceService } from "@/lib/services/articleSourceService";

export function useSocialAtomiser(matchId?: string) {
  const workflow = useMatch(matchId);
  const [platform, setPlatform] = useState<SocialAsset["platform"]>("X");
  const [contentType, setContentType] = useState<SocialAsset["contentType"]>("thread");
  const [versionCount, setVersionCount] = useState(3);
  const [tone, setTone] = useState("clear, football-native, responsible");
  const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>([]);
  const [selectedAssetId, setSelectedAssetId] = useState<string>();
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const atomiseAutomation = useAutomationAction<
    {
      articleBrief?: ArticleBrief;
      articleSourceObject: NonNullable<MatchRecord["articleSourceObject"]>;
      contentType: SocialAsset["contentType"];
      matchRecord: MatchRecord;
      platform: SocialAsset["platform"];
      shepherdInterpretation?: MatchRecord["shepherdData"];
      tone: string;
      versionCount: number;
    },
    SocialAsset[]
  >({ endpoint: "/api/automations/atomise-article" });

  const generatedAssets = workflow.match?.socialAssets ?? [];
  const selectedAsset = generatedAssets.find((asset) => asset.assetId === selectedAssetId) ?? generatedAssets[0];

  const ensureArticleSourceObject = useCallback(() => {
    if (!workflow.match || !matchId) return undefined;
    if (workflow.match.articleSourceObject) return workflow.match.articleSourceObject;

    const savedArticle = workflow.match.editedArticle;
    if (!savedArticle?.contentText.trim()) return undefined;

    const sourceObject = articleSourceService.runSourceObjectEngine(
      {
        bodyText: savedArticle.contentText,
        metaDescription: savedArticle.metaDescription,
        sourceType: "saved_editor_article",
        title: savedArticle.title,
      },
      workflow.match,
      workflow.match.articleBrief,
      workflow.match.shepherdData,
    );
    articleSourceService.saveArticleSourceObject(matchId, sourceObject);
    workflow.refresh();
    return sourceObject;
  }, [matchId, workflow]);

  const generateVersions = useCallback(async () => {
    if (!workflow.match || !matchId) {
      setGenerationError("Match record is required before atomising.");
      return [];
    }

    const sourceObject = ensureArticleSourceObject();
    if (!sourceObject) {
      setGenerationError("No saved article found. Save or import an article in the Article Editor before generating social assets.");
      return [];
    }

    setIsGenerating(true);
    setGenerationError(null);
    try {
      const generated = await atomiseAutomation.run({
        articleBrief: workflow.match.articleBrief,
        articleSourceObject: sourceObject,
        contentType,
        matchRecord: workflow.match,
        platform,
        shepherdInterpretation: workflow.match.shepherdData,
        tone,
        versionCount,
      });
      if (generated.length === 0) {
        setGenerationError("Generated assets failed quality checks because they were too generic. Review the saved article source or regenerate.");
        return [];
      }
      atomisationService.saveAssets(matchId, generated);
      setSelectedAssetId(generated[0]?.assetId);
      setSelectedAssetIds([]);
      workflow.refresh();
      return generated;
    } catch (caught) {
      setGenerationError(caught instanceof Error ? caught.message : "Asset generation failed.");
      return [];
    } finally {
      setIsGenerating(false);
    }
  }, [atomiseAutomation, contentType, ensureArticleSourceObject, matchId, platform, tone, versionCount, workflow]);

  const selectAsset = useCallback((assetId: string) => {
    setSelectedAssetId(assetId);
  }, []);

  const toggleAssetForPublishing = useCallback((assetId: string) => {
    setSelectedAssetIds((current) =>
      current.includes(assetId) ? current.filter((id) => id !== assetId) : [...current, assetId],
    );
  }, []);

  const editAsset = useCallback((assetId: string, updates: Partial<SocialAsset>) => {
    const updated = updateSocialAsset(assetId, updates);
    workflow.refresh();
    return updated;
  }, [workflow]);

  const saveAsset = useCallback((asset: SocialAsset) => {
    if (!matchId) return undefined;
    const saved = saveSocialAsset(matchId, asset);
    workflow.refresh();
    return saved;
  }, [matchId, workflow]);

  const regenerateAsset = useCallback(() => generateVersions(), [generateVersions]);

  const duplicateAsset = useCallback((assetId: string) => {
    if (!matchId) return undefined;
    const asset = generatedAssets.find((item) => item.assetId === assetId);
    if (!asset) return undefined;
    const copy: SocialAsset = {
      ...asset,
      assetId: `${asset.assetId}-copy-${Date.now()}`,
      publishingStatus: "draft",
      qaStatus: "unchecked",
      selectedForQueue: false,
      title: `${asset.title} copy`,
      updatedAt: new Date().toISOString(),
      versionNumber: asset.versionNumber + 1,
    };
    const saved = saveSocialAsset(matchId, copy);
    workflow.refresh();
    return saved;
  }, [generatedAssets, matchId, workflow]);

  const removeAsset = useCallback((assetId: string) => {
    const deleted = deleteSocialAsset(assetId);
    setSelectedAssetIds((current) => current.filter((id) => id !== assetId));
    if (selectedAssetId === assetId) setSelectedAssetId(undefined);
    workflow.refresh();
    return deleted;
  }, [selectedAssetId, workflow]);

  const sendSelectedToPublishing = useCallback((assetIds = selectedAssetIds) => {
    if (assetIds.length === 0) {
      setGenerationError("Select at least one generated asset before sending to publishing.");
      return [];
    }
    const sent = atomisationService.sendSelectedToPublishing(assetIds);
    assetIds.forEach((assetId) => updateSocialAsset(assetId, { publishingStatus: "queued" }));
    workflow.refresh();
    return sent;
  }, [selectedAssetIds, workflow]);

  return useMemo(() => ({
    articleBrief: workflow.match?.articleBrief,
    articleSourceObject: workflow.match?.articleSourceObject,
    clearGeneratedAssets: () => setSelectedAssetIds([]),
    contentType,
    deleteAsset: removeAsset,
    duplicateAsset,
    editAsset,
    error: workflow.error ?? generationError,
    generateVersions,
    generatedAssets,
    generationError,
    isGenerating,
    isHydrated: workflow.isHydrated,
    isLoading: workflow.isLoading || isGenerating,
    loadAtomiserContext: workflow.refresh,
    matchRecord: workflow.match,
    platform,
    qualityWarnings: selectedAsset?.qualityWarnings ?? [],
    regenerateAsset,
    saveAsset,
    selectAsset,
    selectedAsset,
    selectedAssetId,
    selectedAssetIds,
    sendSelectedToPublishing,
    setContentType,
    setPlatform,
    setTone,
    setVersionCount,
    shepherdInterpretation: workflow.match?.shepherdData,
    socialAssets: generatedAssets,
    sourceMap: selectedAsset?.sourceMap,
    toggleAssetForPublishing,
    tone,
    validateGenerationInputs: () => Boolean(workflow.match && ensureArticleSourceObject() && platform && contentType && tone.trim()),
    versionCount,
  }), [
    contentType,
    duplicateAsset,
    editAsset,
    ensureArticleSourceObject,
    generateVersions,
    generatedAssets,
    generationError,
    isGenerating,
    platform,
    regenerateAsset,
    removeAsset,
    saveAsset,
    selectAsset,
    selectedAsset,
    selectedAssetId,
    selectedAssetIds,
    sendSelectedToPublishing,
    toggleAssetForPublishing,
    tone,
    versionCount,
    workflow,
  ]);
}
