"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AssetDetailPanel } from "@/components/assets/AssetDetailPanel";
import { AssetFilters, type AssetFiltersValue } from "@/components/assets/AssetFilters";
import { AssetTable, type AssetTableRow } from "@/components/assets/AssetTable";
import { EmptyState } from "@/components/shared/EmptyState";
import { useLocalData } from "@/hooks/useLocalData";
import { appRoutes } from "@/lib/routes";
import type { Article, Match, MediaAsset } from "@/lib/types";

type AssetLibraryWorkspaceProps = {
  initialAssetId?: string;
  initialMatchId?: string;
  seedArticles: Article[];
  seedAssets: MediaAsset[];
  seedMatches: Match[];
};

const initialFilters: AssetFiltersValue = {
  channel: "all",
  format: "all",
  matchId: "all",
  search: "",
  sourceType: "all",
  status: "all",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
}

function getMatchLabel(matches: Match[], matchId: string) {
  const match = matches.find((item) => item.id === matchId);

  if (!match) {
    return matchId;
  }

  return `${match.homeTeam} vs ${match.awayTeam}`;
}

function getUniqueValues(values: string[]) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return slug.length > 0 ? slug : "asset";
}

export function AssetLibraryWorkspace({
  initialAssetId,
  initialMatchId,
  seedArticles,
  seedAssets,
  seedMatches,
}: AssetLibraryWorkspaceProps) {
  const router = useRouter();
  const { data: articleItems } = useLocalData("articles");
  const { data: assetItems, upsert: upsertAsset } = useLocalData("assets");
  const [filters, setFilters] = useState<AssetFiltersValue>({
    ...initialFilters,
    matchId: initialMatchId ?? "all",
  });
  const [selectedAssetId, setSelectedAssetId] = useState(
    initialAssetId ?? seedAssets[0]?.id ?? "",
  );
  const [exportMessage, setExportMessage] = useState("");

  function getArticle(asset: MediaAsset) {
    return articleItems.find((article) => article.id === asset.sourceArticleId);
  }

  function assetMatchesFilters(asset: MediaAsset) {
    const article = getArticle(asset);
    const fixture = getMatchLabel(seedMatches, asset.matchId);
    const searchIndex = [asset.title, fixture, asset.channel, asset.format]
      .join(" ")
      .toLowerCase();
    const searchTerm = filters.search.trim().toLowerCase();

    return (
      (filters.matchId === "all" || asset.matchId === filters.matchId) &&
      (filters.channel === "all" || asset.channel === filters.channel) &&
      (filters.status === "all" || asset.status === filters.status) &&
      (filters.format === "all" || asset.format === filters.format) &&
      (filters.sourceType === "all" || article?.type === filters.sourceType) &&
      (!searchTerm || searchIndex.includes(searchTerm))
    );
  }

  function toTableRow(asset: MediaAsset): AssetTableRow {
    const article = getArticle(asset);

    return {
      asset: asset.title,
      channel: asset.channel,
      editor: asset.owner ?? "Unassigned",
      format: asset.format,
      id: asset.id,
      sourceArticle: article?.title ?? asset.sourceArticleId,
      status: asset.status,
      updated: formatDate(asset.updatedAt),
    };
  }

  const filteredAssets = useMemo(
    () => assetItems.filter((asset) => assetMatchesFilters(asset)),
    [assetItems, filters],
  );
  const rows = useMemo(() => filteredAssets.map(toTableRow), [filteredAssets]);
  const selectedAsset =
    filteredAssets.find((asset) => asset.id === selectedAssetId) ??
    filteredAssets[0] ??
    assetItems.find((asset) => asset.id === selectedAssetId);
  const selectedArticle = selectedAsset ? getArticle(selectedAsset) : undefined;
  const selectedMatch = selectedAsset
    ? seedMatches.find((match) => match.id === selectedAsset.matchId)
    : undefined;
  const matchOptions = seedMatches.map((match) => ({
    id: match.id,
    label: getMatchLabel(seedMatches, match.id),
  }));
  const channels = getUniqueValues(assetItems.map((asset) => asset.channel));
  const formats = getUniqueValues(assetItems.map((asset) => asset.format));
  const statuses = getUniqueValues(assetItems.map((asset) => asset.status));
  const sourceTypes = getUniqueValues(articleItems.map((article) => article.type));
  const invalidAssetId = Boolean(
    initialAssetId && !assetItems.some((asset) => asset.id === initialAssetId),
  );

  function handleSelectAsset(assetId: string) {
    setSelectedAssetId(assetId);
    setExportMessage("");
    router.push(`/assets?assetId=${encodeURIComponent(assetId)}`);
  }

  function handleDuplicateAsset(asset: MediaAsset) {
    const now = new Date().toISOString();
    const duplicatedAsset: MediaAsset = {
      ...asset,
      createdAt: now,
      id: `${asset.id}-copy-${Date.now().toString(36)}`,
      scheduledAt: undefined,
      status: "draft",
      title: `Copy of ${asset.title}`,
      updatedAt: now,
      workflowStep: "atomiser",
    };

    upsertAsset(duplicatedAsset);
    setSelectedAssetId(duplicatedAsset.id);
    setExportMessage("");
    router.push(`/assets?assetId=${encodeURIComponent(duplicatedAsset.id)}`);
  }

  function handleExportAsset(asset: MediaAsset) {
    const fileBody = [
      asset.title,
      "",
      `Channel: ${asset.channel}`,
      `Format: ${asset.format}`,
      `Status: ${asset.status}`,
      `Source article: ${asset.sourceArticleId}`,
      `Match: ${asset.matchId}`,
      "",
      asset.content,
      "",
      asset.responsibleWording,
    ].join("\n");
    const blob = new Blob([fileBody], { type: "text/plain;charset=utf-8" });
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = downloadUrl;
    link.download = `${slugify(asset.title)}.txt`;
    link.click();
    window.URL.revokeObjectURL(downloadUrl);
    setExportMessage(`Export downloaded for ${asset.title}.`);
  }

  return (
    <div className="space-y-5">
      <AssetFilters
        channels={channels}
        formats={formats}
        matches={matchOptions}
        onChange={setFilters}
        sourceTypes={sourceTypes}
        statuses={statuses}
        value={filters}
      />

      {invalidAssetId ? (
        <EmptyState
          description="That asset ID is not available in this session. Open Publishing or generate a fresh asset pack from Social Atomiser."
          primaryAction={{ href: appRoutes.assets, label: "Open Publishing" }}
          secondaryAction={{ href: appRoutes.atomiser, label: "Go to Social Atomiser" }}
          title="Asset not found"
        />
      ) : null}

      {!invalidAssetId ? (
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <AssetTable
          onSelect={handleSelectAsset}
          rows={rows}
          selectedAssetId={selectedAsset?.id ?? ""}
        />
        <AssetDetailPanel
          article={selectedArticle}
          asset={selectedAsset}
          exportMessage={exportMessage}
          match={selectedMatch}
          onDuplicate={handleDuplicateAsset}
          onExport={handleExportAsset}
        />
      </div>
      ) : null}
    </div>
  );
}
