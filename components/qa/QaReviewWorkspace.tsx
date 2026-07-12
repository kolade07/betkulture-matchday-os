"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { WaveLineAccent } from "@/components/illustrations/ReferenceAccents";
import { QaChecklist } from "@/components/qa/QaChecklist";
import { ReviewDocument } from "@/components/qa/ReviewDocument";
import {
  ReviewQueue,
  type ReviewContentType,
  type ReviewQueueItem,
} from "@/components/qa/ReviewQueue";
import { EmptyState } from "@/components/shared/EmptyState";
import { AppDialog } from "@/components/shared/AppDialog";
import { ErrorState, PageSkeleton } from "@/components/shared/LoadingStates";
import { useMatches } from "@/hooks/useMasterWorkflow";
import {
  sendAssetsToPublishingQueue,
  updateMatchById,
  updateSocialAsset,
  type MatchRecord,
  type SocialAsset,
} from "@/lib/masterWorkflow";
import { scanContent } from "@/lib/guardrails";
import type { ArticleStatus, AssetStatus } from "@/lib/types";

type QaReviewWorkspaceProps = {
  initialArticleId?: string;
  initialAssetId?: string;
  initialContentType?: string;
  initialMatchId?: string;
};

type SelectedReview =
  | {
      contentType: "article";
      id: string;
      record: MatchRecord;
    }
  | {
      asset: SocialAsset;
      contentType: "asset";
      id: string;
      record: MatchRecord;
    };

type NotesByItem = Record<string, string[]>;

function isReviewContentType(value?: string): value is ReviewContentType {
  return value === "article" || value === "asset";
}

function articleIdFor(record: MatchRecord) {
  return `article-${record.matchId}`;
}

function itemKey(contentType: ReviewContentType, id: string) {
  return `${contentType}:${id}`;
}

function articleStatusFor(record: MatchRecord): ArticleStatus {
  if (record.status === "article_editing") return "needs_revision";
  if (["atomised", "queued", "scheduled", "published", "reported"].includes(record.status)) {
    return "approved";
  }
  if (record.status === "published") return "published";
  return "in_review";
}

function assetStatusFor(asset: SocialAsset): AssetStatus {
  if (asset.qaStatus === "passed") return "approved";
  if (asset.qaStatus === "needs_revision") return "needs_revision";
  if (asset.qaStatus === "removed_from_review") return "removed_from_review";
  return "in_review";
}

function articleContent(record: MatchRecord) {
  const article = record.editedArticle;
  const draft = record.articleDraft;
  const body =
    article?.contentText ??
    draft?.sections.map((section) => `${section.heading}\n${section.body}`).join("\n\n") ??
    "";

  return `${article?.title ?? draft?.title ?? record.aiEnrichment.fixture}

${article?.metaDescription ?? draft?.metaDescription ?? ""}

${body}

${record.aiEnrichment.responsibleNote}`;
}

function assetContent(record: MatchRecord, asset: SocialAsset) {
  return `${asset.title}

${asset.body}

${record.aiEnrichment.responsibleNote}`;
}

function queueItemsFromRecords(records: MatchRecord[]): ReviewQueueItem[] {
  const articleItems = records
    .filter((record) => record.editedArticle || record.articleDraft)
    .filter((record) =>
      ["article_generated", "article_editing", "article_saved"].includes(record.status),
    )
    .map((record) => ({
      contentType: "article" as const,
      id: articleIdFor(record),
      label: record.editedArticle?.title ?? record.articleDraft?.title ?? record.aiEnrichment.fixture,
      meta: `${record.aiEnrichment.fixture} · BTG`,
      status: articleStatusFor(record),
    }));

  const assetItems = records.flatMap((record) =>
    (record.socialAssets ?? [])
      .filter((asset) => ["unchecked", "needs_revision"].includes(asset.qaStatus))
      .map((asset) => ({
        contentType: "asset" as const,
        id: asset.assetId,
        label: asset.title,
        meta: `${record.aiEnrichment.fixture} · ${asset.platform} · ${asset.contentType}`,
        status: assetStatusFor(asset),
      })),
  );

  return [...articleItems, ...assetItems];
}

function findSelection(
  records: MatchRecord[],
  contentType: ReviewContentType | undefined,
  articleId: string | undefined,
  assetId: string | undefined,
  matchId: string | undefined,
): SelectedReview | undefined {
  if (contentType === "article") {
    const record = records.find((item) =>
      item.matchId === matchId ||
      item.matchId === articleId ||
      articleIdFor(item) === articleId ||
      item.editedArticle?.slug === articleId ||
      item.articleDraft?.slug === articleId,
    );

    if (record) return { contentType: "article", id: articleIdFor(record), record };
  }

  if (contentType === "asset" && assetId) {
    for (const record of records) {
      const asset = record.socialAssets?.find((item) => item.assetId === assetId);
      if (asset) return { asset, contentType: "asset", id: asset.assetId, record };
    }
  }

  const queued = queueItemsFromRecords(records)[0];
  if (!queued) return undefined;

  if (queued.contentType === "article") {
    const record = records.find((item) => articleIdFor(item) === queued.id);
    return record ? { contentType: "article", id: queued.id, record } : undefined;
  }

  for (const record of records) {
    const asset = record.socialAssets?.find((item) => item.assetId === queued.id);
    if (asset) return { asset, contentType: "asset", id: queued.id, record };
  }

  return undefined;
}

export function QaReviewWorkspace({
  initialArticleId,
  initialAssetId,
  initialContentType,
  initialMatchId,
}: QaReviewWorkspaceProps) {
  const router = useRouter();
  const { error, isHydrated, isLoading, records, refresh } = useMatches();
  const requestedContentType = isReviewContentType(initialContentType)
    ? initialContentType
    : undefined;
  const [notesByItem, setNotesByItem] = useState<NotesByItem>({});
  const [selected, setSelected] = useState<SelectedReview>();
  const [reviewText, setReviewText] = useState("");
  const [pendingRemoval, setPendingRemoval] = useState<ReviewQueueItem>();
  const [savedMessage, setSavedMessage] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    const nextSelection = findSelection(
      records,
      requestedContentType,
      initialArticleId,
      initialAssetId,
      initialMatchId,
    );
    setSelected(nextSelection);
  }, [records, requestedContentType, initialArticleId, initialAssetId, initialMatchId]);

  const queueItems = useMemo(() => queueItemsFromRecords(records), [records]);
  const selectedKey = selected ? itemKey(selected.contentType, selected.id) : "";
  const selectedNotes =
    selected?.contentType === "asset"
      ? (selected.asset.comments ?? []).map((comment) => `${comment.createdBy} · ${new Date(comment.createdAt).toLocaleString()}: ${comment.body}`)
      : notesByItem[selectedKey] ?? [];
  const selectedContent =
    selected?.contentType === "article"
      ? articleContent(selected.record)
      : selected
        ? assetContent(selected.record, selected.asset)
        : "";
  useEffect(() => {
    setReviewText(selectedContent);
    setSavedMessage("");
  }, [selectedContent]);
  const hasUnsavedChanges = selected?.contentType === "asset" && reviewText !== selectedContent;
  const scan = scanContent(reviewText || selectedContent);

  function selectQueueItem(item: ReviewQueueItem) {
    const nextSelected = findSelection(
      records,
      item.contentType,
      item.contentType === "article" ? item.id : undefined,
      item.contentType === "asset" ? item.id : undefined,
      undefined,
    );

    if (!nextSelected) return;

    setSelected(nextSelected);
    const idParam =
      item.contentType === "article"
        ? `articleId=${encodeURIComponent(item.id)}&matchId=${encodeURIComponent(nextSelected.record.matchId)}`
        : `assetId=${encodeURIComponent(item.id)}`;

    router.push(`/qa-review/${encodeURIComponent(nextSelected.record.matchId)}?contentType=${item.contentType}&${idParam}`);
  }

  function removeAssetFromReview(item: ReviewQueueItem) {
    if (item.contentType !== "asset") return;
    setPendingRemoval(item);
  }

  function confirmRemoveAssetFromReview() {
    const item = pendingRemoval;
    if (!item || item.contentType !== "asset") return;

    updateSocialAsset(item.id, { qaStatus: "removed_from_review" });
    const remaining = queueItems.filter((queueItem) => queueItem.id !== item.id);
    setToast("Asset removed from QA review.");
    setPendingRemoval(undefined);
    refresh();

    if (selected?.id === item.id) {
      const nextItem = remaining[0];
      if (nextItem) {
        window.setTimeout(() => selectQueueItem(nextItem), 0);
      } else {
        setSelected(undefined);
      }
    }
  }

  function addComment(note: string) {
    if (!selected) return;

    if (selected.contentType === "asset") {
      const commentBody = note.replace(/^Admin Desk · .*?:\s*/, "");
      updateSocialAsset(selected.asset.assetId, {
        comments: [
          ...(selected.asset.comments ?? []),
          {
            assetId: selected.asset.assetId,
            body: commentBody,
            commentId: `comment-${selected.asset.assetId}-${Date.now()}`,
            createdAt: new Date().toISOString(),
            createdBy: "Admin Desk",
            matchId: selected.record.matchId,
          },
        ],
      });
      refresh();
      return;
    }

    setNotesByItem((current) => ({
      ...current,
      [selectedKey]: [...(current[selectedKey] ?? []), note],
    }));
  }

  function requestRevision() {
    if (!selected) return;

    if (selected.contentType === "article") {
      updateMatchById(selected.record.matchId, { status: "article_editing" });
    } else {
      updateSocialAsset(selected.asset.assetId, { qaStatus: "needs_revision" });
    }

    refresh();
  }

  function approveSelected() {
    if (!selected) return;

    if (selected.contentType === "article") {
      updateMatchById(selected.record.matchId, { status: "article_saved" });
      refresh();
      router.push(`/social-atomiser/${encodeURIComponent(selected.record.matchId)}`);
      return;
    }

    updateSocialAsset(selected.asset.assetId, { qaStatus: "passed" });
    sendAssetsToPublishingQueue([selected.asset.assetId]);
    refresh();
    router.push(`/publishing/${encodeURIComponent(selected.record.matchId)}`);
  }

  function saveEdit() {
    if (!selected || selected.contentType !== "asset") return;
    updateSocialAsset(selected.asset.assetId, { body: reviewText });
    setSavedMessage("Saved");
    refresh();
  }

  if (isLoading || !isHydrated) return <PageSkeleton />;
  if (error) return <ErrorState message={error} onRetry={refresh} />;

  if (!selected) {
    return (
      <>
      <PageHeader
        title="QA Review"
        description="No in-review articles or assets are currently available."
        />
        <EmptyState
          description="Send a generated article or atomised asset to QA from the workflow. QA now reads the session match records, not seed fixtures."
          primaryAction={{ href: "/", label: "Go to Dashboard" }}
          secondaryAction={{ href: "/match-intake", label: "Start Match Intake" }}
          title="No QA items ready"
        />
        {toast ? <p className="mt-3 text-sm font-semibold text-emerald-700">{toast}</p> : null}
      </>
    );
  }

  const selectedQueueItem =
    selected.contentType === "article"
      ? {
          contentType: "article" as const,
          id: selected.id,
          label:
            selected.record.editedArticle?.title ??
            selected.record.articleDraft?.title ??
            selected.record.aiEnrichment.fixture,
          meta: `${selected.record.aiEnrichment.fixture} · BTG`,
          status: articleStatusFor(selected.record),
        }
      : {
          contentType: "asset" as const,
          id: selected.asset.assetId,
          label: selected.asset.title,
          meta: `${selected.asset.platform} · ${selected.asset.contentType}`,
          status: assetStatusFor(selected.asset),
        };
  const selectedDescription =
    selected.contentType === "article"
      ? selected.record.editedArticle?.metaDescription ??
        selected.record.articleDraft?.metaDescription ??
        selected.record.aiEnrichment.contentAngle
      : selected.asset.body;
  const hasInternalLinks =
    selected.contentType === "article"
      ? selected.record.aiEnrichment.internalLinkTargets.length > 0
      : Boolean(selected.asset.matchId);
  const hasSeoStructure =
    selected.contentType === "article"
      ? Boolean(
          selected.record.editedArticle?.title &&
            selected.record.editedArticle?.metaDescription &&
            selected.record.editedArticle?.contentText,
        )
      : selected.asset.body.trim().length > 40;
  const hasBtgAtgSeparation =
    selected.contentType === "article" ? true : Boolean(selected.asset.matchId);

  return (
    <>
      <div className="relative">
        <WaveLineAccent className="pointer-events-none absolute right-0 top-0 h-44 w-[32rem]" />
        <PageHeader
          eyebrow="Admin"
          title="QA Review"
          description="Review generated assets for compliance, clarity, and publishing readiness."
        />
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-[20rem_minmax(0,1fr)_24rem]">
        <ReviewQueue
          items={queueItems}
          onRemove={removeAssetFromReview}
          onSelect={selectQueueItem}
          selectedId={selected.id}
        />
        <ReviewDocument
          content={reviewText || selectedContent}
          contentType={selected.contentType}
          description={selectedDescription}
          editable={selected.contentType === "asset"}
          hasUnsavedChanges={hasUnsavedChanges}
          onContentChange={(value) => {
            setSavedMessage("");
            setReviewText(value);
          }}
          onSaveEdit={saveEdit}
          responsibleWording={selected.record.aiEnrichment.responsibleNote}
          saveState={savedMessage}
          scan={scan}
          title={selectedQueueItem.label}
          typeLabel={selectedQueueItem.meta}
        />
        <QaChecklist
          contentType={selected.contentType}
          hasBtgAtgSeparation={hasBtgAtgSeparation}
          hasInternalLinks={hasInternalLinks}
          hasSeoStructure={hasSeoStructure}
          notes={selectedNotes}
          onAddComment={addComment}
          onApprove={approveSelected}
          onRequestRevision={requestRevision}
          scan={scan}
        />
      </div>
      {toast ? (
        <div className="fixed bottom-5 right-5 z-50 rounded-md border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-700 shadow-xl">
          {toast}
        </div>
      ) : null}
      <AppDialog
        footer={
          <div className="flex justify-end gap-2">
            <button className="min-h-10 rounded-md border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-800" onClick={() => setPendingRemoval(undefined)} type="button">Cancel</button>
            <button className="bk-btn bk-btn-md text-sm" onClick={confirmRemoveAssetFromReview} type="button">Remove</button>
          </div>
        }
        onOpenChange={(open) => {
          if (!open) setPendingRemoval(undefined);
        }}
        open={Boolean(pendingRemoval)}
        size="sm"
        title="Remove this asset from QA review?"
      >
        <p className="text-sm leading-6 text-stone-600">
          The asset will stay in the product, but it will no longer appear in the QA review queue.
        </p>
      </AppDialog>
    </>
  );
}
