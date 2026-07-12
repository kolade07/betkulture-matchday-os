"use client";

import { useMemo, useState } from "react";
import { hubSpotPublishingService } from "@/lib/services/hubSpotPublishingService";
import type { WorkflowPublishingItem } from "@/lib/masterWorkflow";

export function useHubSpotPublishing() {
  const [connectionStatus, setConnectionStatus] = useState(hubSpotPublishingService.getConnectionStatus());
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  return useMemo(() => ({
    connectionStatus,
    error,
    isLoading,
    connectHubSpot() {
      setIsLoading(true);
      setError(null);
      try {
        const result = hubSpotPublishingService.connectHubSpot();
        setConnectionStatus(hubSpotPublishingService.getConnectionStatus());
        return result;
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "HubSpot connection failed.");
        return undefined;
      } finally {
        setIsLoading(false);
      }
    },
    disconnectHubSpot() {
      const result = hubSpotPublishingService.disconnectHubSpot();
      setConnectionStatus(hubSpotPublishingService.getConnectionStatus());
      return result;
    },
    getSyncStatus: hubSpotPublishingService.getSyncStatus,
    syncPublishingItem(item?: WorkflowPublishingItem) {
      if (!item) return { hubSpotStatus: "ready_for_sync" as const };
      return hubSpotPublishingService.syncPublishingItem();
    },
    syncPublishingQueue: hubSpotPublishingService.syncPublishingQueue,
  }), [connectionStatus, error, isLoading]);
}
