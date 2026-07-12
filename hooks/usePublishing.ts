"use client";

import { useMemo, useState } from "react";
import { updateMatchById } from "@/lib/masterWorkflow";
import { publishingService, type PublishingScheduleSettings } from "@/lib/services/publishingService";

export function usePublishing(matchId?: string) {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  return useMemo(() => ({
    error,
    isLoading,
    loadPublishingItems() {
      return matchId ? publishingService.getPublishingItemsByMatchId(matchId) : [];
    },
    markAsPublished(queueId: string) {
      if (!matchId) return undefined;
      return publishingService.markAsPublished(matchId, queueId);
    },
    saveSchedule(queueId: string, schedule: PublishingScheduleSettings) {
      if (!matchId) {
        setError("Match record is required before scheduling.");
        return undefined;
      }
      if ((schedule.scheduledDate && !schedule.scheduledTime) || (!schedule.scheduledDate && schedule.scheduledTime)) {
        setError("Choose both date and time before saving a schedule.");
        return undefined;
      }
      setError(null);
      setIsLoading(true);
      try {
        return publishingService.saveSchedule(matchId, queueId, schedule);
      } finally {
        setIsLoading(false);
      }
    },
    schedulePublishingItem(queueId: string, schedule: PublishingScheduleSettings) {
      if (!matchId) return undefined;
      return publishingService.saveSchedule(matchId, queueId, schedule);
    },
    updatePublishingStatus(queueId: string, status: "draft" | "ready" | "scheduled" | "published") {
      if (!matchId) return undefined;
      if (status === "published") return publishingService.markAsPublished(matchId, queueId);
      const item = publishingService.getPublishingItemsByMatchId(matchId).find((candidate) => candidate.queueId === queueId);
      if (!item) return undefined;
      const items = publishingService.getPublishingItemsByMatchId(matchId);
      return updateMatchById(matchId, {
        publishingItems: items.map((candidate) =>
          candidate.queueId === queueId ? { ...candidate, status, updatedAt: new Date().toISOString() } : candidate,
        ),
      });
    },
    scheduleAsset(assetIds: string[], schedule: PublishingScheduleSettings = {}) {
      setError(null);
      return publishingService.runPublishingOrchestration(assetIds, schedule);
    },
    syncWithHubSpot() {
      return { status: "ready_for_sync" as const };
    },
  }), [error, isLoading, matchId]);
}
