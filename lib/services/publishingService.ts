import {
  getAssetsByMatchId,
  getPublishingItemsByMatchId,
  sendAssetsToPublishingQueue,
  updateMatchById,
  type WorkflowPublishingItem,
} from "@/lib/masterWorkflow";
import { hubSpotPublishingService } from "@/lib/hubspotPublishingService";

export type PublishingScheduleSettings = {
  assignedTo?: string;
  channel?: string;
  scheduledDate?: string;
  scheduledTime?: string;
  timezone?: string;
};

export function runPublishingOrchestration(assetIds: string[], scheduleSettings: PublishingScheduleSettings = {}) {
  const records = sendAssetsToPublishingQueue(assetIds);
  const hubSpotConnected = hubSpotPublishingService.getConnectionStatus() === "connected";

  records.forEach((record) => {
    const updatedItems = (record.publishingItems ?? []).map((item) =>
      assetIds.includes(item.assetId)
        ? {
            ...item,
            assignedTo: scheduleSettings.assignedTo ?? item.assignedTo,
            hubSpotStatus: hubSpotConnected ? "synced" as const : "ready_for_sync" as const,
            scheduledDate: scheduleSettings.scheduledDate ?? item.scheduledDate,
            scheduledTime: scheduleSettings.scheduledTime ?? item.scheduledTime,
            status: scheduleSettings.scheduledDate && scheduleSettings.scheduledTime ? "scheduled" as const : item.status,
            timezone: scheduleSettings.timezone ?? item.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
            updatedAt: new Date().toISOString(),
          }
        : item,
    );
    updateMatchById(record.matchId, {
      publishingItems: updatedItems,
      status: updatedItems.some((item) => item.status === "scheduled") ? "scheduled" : record.status,
    });
  });

  return records;
}

export const publishingService = {
  createPublishingItem(assetIds: string[], scheduleSettings: PublishingScheduleSettings = {}) {
    return runPublishingOrchestration(assetIds, scheduleSettings);
  },
  getPublishingItemsByMatchId,
  markAsPublished(matchId: string, queueId: string) {
    const items = getPublishingItemsByMatchId(matchId);
    return updateMatchById(matchId, {
      publishingItems: items.map((item) =>
        item.queueId === queueId ? { ...item, status: "published", updatedAt: new Date().toISOString() } : item,
      ),
      status: "published",
    });
  },
  runPublishingOrchestration,
  markPublished(matchId: string, queueId: string) {
    return publishingService.markAsPublished(matchId, queueId);
  },
  prepareHubSpotPayload(item: WorkflowPublishingItem) {
    const asset = getAssetsByMatchId(item.matchId).find((candidate) => candidate.assetId === item.assetId);
    return {
      assignedTo: item.assignedTo,
      assetId: item.assetId,
      contentBody: asset?.body,
      contentType: item.contentType,
      hubSpotStatus: item.hubSpotStatus ?? "ready_for_sync",
      matchId: item.matchId,
      platform: item.platform,
      queueId: item.queueId,
      scheduledAt: item.scheduledDate && item.scheduledTime
        ? `${item.scheduledDate}T${item.scheduledTime}`
        : undefined,
      status: item.status,
      timezone: item.timezone,
      title: asset?.title,
    };
  },
  saveSchedule(matchId: string, queueId: string, schedule: PublishingScheduleSettings) {
    const items = getPublishingItemsByMatchId(matchId);
    const timezone = schedule.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
    const scheduled = Boolean(schedule.scheduledDate && schedule.scheduledTime);
    return updateMatchById(matchId, {
      publishingItems: items.map((item): WorkflowPublishingItem =>
        item.queueId === queueId
          ? {
              ...item,
              assignedTo: schedule.assignedTo ?? item.assignedTo,
              hubSpotStatus: hubSpotPublishingService.getConnectionStatus() === "connected" ? "synced" : "ready_for_sync",
              scheduledDate: schedule.scheduledDate,
              scheduledTime: schedule.scheduledTime,
              status: scheduled ? "scheduled" : item.status,
              timezone,
              updatedAt: new Date().toISOString(),
            }
          : item,
      ),
      ...(scheduled ? { status: "scheduled" as const } : {}),
    });
  },
  scheduleItem(matchId: string, queueId: string, schedule: PublishingScheduleSettings) {
    return publishingService.saveSchedule(matchId, queueId, schedule);
  },
  updateSchedule(matchId: string, queueId: string, schedule: PublishingScheduleSettings) {
    return publishingService.saveSchedule(matchId, queueId, schedule);
  },
};
