"use client";

import { useMemo, useState } from "react";
import { PublishFilters, type PublishFilterValue } from "@/components/publishing/PublishFilters";
import {
  QueueList,
  type QueueGroup,
  type QueueItem,
  type QueueTab,
} from "@/components/publishing/QueueList";
import { QueueSummary } from "@/components/publishing/QueueSummary";
import { EmptyState } from "@/components/shared/EmptyState";
import { useLocalData } from "@/hooks/useLocalData";
import { getRouteForWorkflowStep } from "@/lib/routes";
import type { Channel, MediaAsset, PublishingItem, PublishingStatus } from "@/lib/types";

type PublishingQueueWorkspaceProps = {
  seedAssets: MediaAsset[];
  seedPublishingItems: PublishingItem[];
};

type ScheduleForm = {
  channel: string;
  date: string;
  owner: string;
  time: string;
};

const tabs: QueueTab[] = ["Today", "Tomorrow", "This Week"];
const fallbackPublishDate = "2026-06-20";
const channelOptions: Channel[] = [
  "X",
  "Instagram",
  "TikTok",
  "Facebook",
  "WhatsApp",
  "Telegram",
  "Blog",
];

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(value));
}

function getDatePart(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return fallbackPublishDate;
  }

  return date.toISOString().slice(0, 10);
}

function getTimePart(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "12:00";
  }

  return date.toISOString().slice(11, 16);
}

function toPublishAt(date: string, time: string) {
  return `${date || fallbackPublishDate}T${time || "12:00"}:00Z`;
}

function getUniqueValues(values: string[]) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

function makeQueueItemFromPublishingItem(
  publishingItem: PublishingItem,
  asset: MediaAsset | undefined,
): QueueItem {
  return {
    articleId: publishingItem.articleId,
    assetId: asset?.id ?? publishingItem.assetIds[0] ?? "unlinked-asset",
    assetTitle: asset?.title ?? publishingItem.articleId,
    channel: publishingItem.channel,
    format: asset?.format ?? "BlogPost",
    id: publishingItem.id,
    owner: asset?.owner ?? publishingItem.qaApprovedBy,
    publishAt: publishingItem.publishAt,
    status: publishingItem.status,
    time: formatTime(publishingItem.publishAt),
  };
}

function makeQueueItemFromAsset(asset: MediaAsset): QueueItem {
  const publishAt = asset.scheduledAt ?? `${fallbackPublishDate}T12:00:00Z`;

  return {
    articleId: asset.sourceArticleId,
    assetId: asset.id,
    assetTitle: asset.title,
    channel: asset.channel,
    format: asset.format,
    id: `asset-${asset.id}`,
    owner: asset.owner ?? "Publishing desk",
    publishAt,
    status: asset.status === "scheduled" ? "scheduled" : "queued",
    time: formatTime(publishAt),
  };
}

function buildQueueItems(assets: MediaAsset[], publishingItems: PublishingItem[]) {
  const publishingRows = publishingItems.map((item) =>
    makeQueueItemFromPublishingItem(
      item,
      assets.find((asset) => item.assetIds.includes(asset.id)),
    ),
  );
  const publishedAssetIds = new Set(publishingItems.flatMap((item) => item.assetIds));
  const assetRows = assets
    .filter((asset) => ["approved", "scheduled"].includes(asset.status))
    .filter((asset) => !publishedAssetIds.has(asset.id))
    .map(makeQueueItemFromAsset);

  return [...publishingRows, ...assetRows].sort(
    (a, b) => new Date(a.publishAt).getTime() - new Date(b.publishAt).getTime(),
  );
}

function bucketQueueItems(items: QueueItem[]): QueueGroup[] {
  return [
    { label: "Today", items: items.slice(0, 2) },
    { label: "Tomorrow", items: items.slice(2, 3) },
    { label: "This Week", items: items.slice(3) },
  ];
}

function itemMatchesFilters(item: QueueItem, filters: PublishFilterValue) {
  const matchesChannel = filters.channel === "all" || item.channel === filters.channel;
  const matchesDate = !filters.date || getDatePart(item.publishAt) === filters.date;
  const matchesOwner = filters.owner === "all" || item.owner === filters.owner;
  const matchesStatus = filters.status === "all" || item.status === filters.status;

  return matchesChannel && matchesDate && matchesOwner && matchesStatus;
}

function getScheduleFormFromItem(item: QueueItem): ScheduleForm {
  return {
    channel: item.channel,
    date: getDatePart(item.publishAt),
    owner: item.owner,
    time: getTimePart(item.publishAt),
  };
}

export function PublishingQueueWorkspace({
  seedAssets,
  seedPublishingItems,
}: PublishingQueueWorkspaceProps) {
  const { data: assets, setData: setAssets } = useLocalData("assets");
  const { data: publishingItems, setData: setPublishingItems } =
    useLocalData("publishing");
  const { update: updateMatch } = useLocalData("matches");
  const [activeTab, setActiveTab] = useState<QueueTab>("Today");
  const [filters, setFilters] = useState<PublishFilterValue>({
    channel: "all",
    date: "",
    owner: "all",
    status: "all",
  });
  const [editingItem, setEditingItem] = useState<QueueItem | null>(null);
  const [scheduleForm, setScheduleForm] = useState<ScheduleForm>({
    channel: "Blog",
    date: fallbackPublishDate,
    owner: "Publishing desk",
    time: "12:00",
  });

  const queueItems = useMemo(() => buildQueueItems(assets, publishingItems), [assets, publishingItems]);
  const filteredGroups = useMemo(
    () =>
      bucketQueueItems(queueItems).map((group) => ({
        ...group,
        items: group.items.filter((item) => itemMatchesFilters(item, filters)),
      })),
    [filters, queueItems],
  );
  const activeItems = filteredGroups.find((group) => group.label === activeTab)?.items ?? [];
  const channels = getUniqueValues([...channelOptions, ...queueItems.map((item) => item.channel)]);
  const owners = getUniqueValues(queueItems.map((item) => item.owner));
  const statuses = getUniqueValues(queueItems.map((item) => item.status));

  function openScheduleEditor(item: QueueItem) {
    setEditingItem(item);
    setScheduleForm(getScheduleFormFromItem(item));
  }

  function buildPublishingItem(
    item: QueueItem,
    status: PublishingStatus,
    form: ScheduleForm,
  ): PublishingItem {
    return {
      articleId: item.articleId,
      assetIds: [item.assetId],
      channel: form.channel as Channel,
      id: `pub-${item.assetId}`,
      matchId: assets.find((asset) => asset.id === item.assetId)?.matchId ?? "unlinked-match",
      publishAt: toPublishAt(form.date, form.time),
      qaApprovedBy: form.owner,
      responsibleWording:
        assets.find((asset) => asset.id === item.assetId)?.responsibleWording ??
        "18+ only. No guarantees. Keep public release wording responsible and risk-aware.",
      status,
      workflowStep: "publishing",
    };
  }

  function upsertPublishingItem(item: QueueItem, status: PublishingStatus, form: ScheduleForm) {
    setPublishingItems((currentItems) => {
      const existing = currentItems.find(
        (publishingItem) =>
          publishingItem.id === item.id || publishingItem.assetIds.includes(item.assetId),
      );

      if (!existing) {
        return [...currentItems, buildPublishingItem(item, status, form)];
      }

      return currentItems.map((publishingItem) =>
        publishingItem.id === existing.id
          ? {
              ...publishingItem,
              channel: form.channel as Channel,
              publishAt: toPublishAt(form.date, form.time),
              qaApprovedBy: form.owner,
              status,
            }
          : publishingItem,
      );
    });
  }

  function updateAssetSchedule(item: QueueItem, status: MediaAsset["status"], form: ScheduleForm) {
    setAssets((currentAssets) =>
      currentAssets.map((asset) =>
        asset.id === item.assetId
          ? {
              ...asset,
              channel: form.channel as Channel,
              owner: form.owner,
              scheduledAt: toPublishAt(form.date, form.time),
              status,
              updatedAt: new Date().toISOString(),
            }
          : asset,
      ),
    );
  }

  function saveSchedule() {
    if (!editingItem) {
      return;
    }

    upsertPublishingItem(
      editingItem,
      editingItem.status === "published" ? "published" : "queued",
      scheduleForm,
    );
    updateAssetSchedule(
      editingItem,
      editingItem.status === "published" ? "published" : "approved",
      scheduleForm,
    );
    setEditingItem(null);
  }

  function markScheduled(item: QueueItem) {
    const form = editingItem?.id === item.id ? scheduleForm : getScheduleFormFromItem(item);
    const asset = assets.find((currentAsset) => currentAsset.id === item.assetId);

    setScheduleForm(form);
    upsertPublishingItem(item, "scheduled", form);
    updateAssetSchedule(item, "scheduled", form);
    if (asset) {
      updateMatch(asset.matchId, {
        status: "scheduled",
        updatedAt: new Date().toISOString(),
        workflowStep: "publishing",
      });
    }
  }

  function markPublished(item: QueueItem) {
    const form = editingItem?.id === item.id ? scheduleForm : getScheduleFormFromItem(item);

    setScheduleForm(form);
    upsertPublishingItem(item, "published", form);
    updateAssetSchedule(item, "published", form);
  }

  return (
    <div className="space-y-5">
      <PublishFilters
        channels={channels}
        onChange={setFilters}
        owners={owners}
        statuses={statuses}
        value={filters}
      />

      {queueItems.length === 0 ? (
        <EmptyState
          description="There are no approved or scheduled assets in the publishing queue yet. Generate assets from an approved article, then send them through QA."
          primaryAction={{
            href: getRouteForWorkflowStep("atomiser"),
            label: "Go to Social Atomiser",
          }}
          secondaryAction={{
            href: getRouteForWorkflowStep("publishing"),
            label: "Open Publishing",
          }}
          title="No assets ready to schedule"
        />
      ) : null}

      {queueItems.length > 0 ? (
      <section className="rounded-lg border border-stone-200 bg-white p-2 shadow-sm">
        <div className="grid gap-2 md:grid-cols-3">
          {tabs.map((tab) => {
            const itemCount = filteredGroups.find((group) => group.label === tab)?.items.length ?? 0;
            const isActive = activeTab === tab;

            return (
              <button
                className={`rounded-md px-4 py-3 text-left transition ${
                  isActive
                    ? "bg-orange-400 text-white shadow-[0_0_16px_rgba(255,179,71,0.38)]"
                    : "text-stone-700 hover:bg-stone-100 hover:text-stone-950"
                }`}
                key={tab}
                onClick={() => setActiveTab(tab)}
                type="button"
              >
                <span className="block text-sm font-semibold">{tab}</span>
                <span className={isActive ? "text-xs text-orange-50" : "text-xs text-stone-500"}>
                  {itemCount} queue items
                </span>
              </button>
            );
          })}
        </div>
      </section>
      ) : null}

      {queueItems.length > 0 && editingItem ? (
        <section className="rounded-lg border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
          <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 className="text-base font-semibold text-stone-950">Schedule Asset</h2>
              <p className="mt-1 text-sm text-stone-600">{editingItem.assetTitle}</p>
            </div>
            <button
              className="bk-btn bk-btn-sm text-sm"
              onClick={() => setEditingItem(null)}
              type="button"
            >
              Close
            </button>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-4">
            <label className="space-y-2">
              <span className="text-sm font-semibold text-stone-700">Date</span>
              <input
                className="h-10 w-full rounded-md border border-emerald-200 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                onChange={(event) => setScheduleForm({ ...scheduleForm, date: event.target.value })}
                type="date"
                value={scheduleForm.date}
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-semibold text-stone-700">Time</span>
              <input
                className="h-10 w-full rounded-md border border-emerald-200 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                onChange={(event) => setScheduleForm({ ...scheduleForm, time: event.target.value })}
                type="time"
                value={scheduleForm.time}
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-semibold text-stone-700">Owner</span>
              <input
                className="h-10 w-full rounded-md border border-emerald-200 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                onChange={(event) => setScheduleForm({ ...scheduleForm, owner: event.target.value })}
                value={scheduleForm.owner}
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-semibold text-stone-700">Channel</span>
              <select
                className="h-10 w-full rounded-md border border-emerald-200 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                onChange={(event) =>
                  setScheduleForm({ ...scheduleForm, channel: event.target.value })
                }
                value={scheduleForm.channel}
              >
                {channels.map((channel) => (
                  <option key={channel} value={channel}>
                    {channel}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              className="bk-btn bk-btn-md text-sm"
              onClick={saveSchedule}
              type="button"
            >
              Save schedule
            </button>
            <button
              className="bk-btn bk-btn-md text-sm"
              onClick={() => markScheduled(editingItem)}
              type="button"
            >
              Mark as Scheduled
            </button>
          </div>
        </section>
      ) : null}

      {queueItems.length > 0 ? (
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <QueueList
          items={activeItems}
          label={activeTab}
          onMarkPublished={markPublished}
          onMarkScheduled={markScheduled}
          onSchedule={openScheduleEditor}
        />
        <QueueSummary groups={filteredGroups} />
      </div>
      ) : null}
    </div>
  );
}
