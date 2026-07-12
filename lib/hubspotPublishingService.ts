export type HubSpotPublishingStatus = "not_connected" | "ready_for_sync" | "synced" | "sync_failed";

let connected = false;

export const hubSpotPublishingService = {
  connectHubSpot() {
    connected = true;
    return { connected };
  },
  disconnectHubSpot() {
    connected = false;
    return { connected };
  },
  getConnectionStatus() {
    return connected ? "connected" : "not_connected";
  },
  createCampaign() {
    return { hubSpotStatus: connected ? "synced" : "not_connected" as HubSpotPublishingStatus };
  },
  createSocialDraft() {
    return { hubSpotStatus: connected ? "synced" : "ready_for_sync" as HubSpotPublishingStatus };
  },
  scheduleSocialPost() {
    return { hubSpotStatus: connected ? "synced" : "ready_for_sync" as HubSpotPublishingStatus };
  },
  syncPublishingItem() {
    return { hubSpotStatus: connected ? "synced" : "ready_for_sync" as HubSpotPublishingStatus };
  },
  syncPublishingQueue() {
    return { hubSpotStatus: connected ? "synced" : "ready_for_sync" as HubSpotPublishingStatus };
  },
  getSyncStatus() {
    return connected ? "synced" : "ready_for_sync";
  },
};
