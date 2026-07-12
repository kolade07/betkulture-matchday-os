export const userRoles = [
  "owner",
  "admin",
  "editor",
  "reviewer",
  "client_viewer",
] as const;

export const organizationTypes = [
  "internal",
  "operator",
  "affiliate",
  "agency",
  "community",
] as const;

export const matchStatuses = [
  "intake",
  "interpreting",
  "drafting",
  "qa",
  "atomising",
  "scheduled",
  "published",
  "reviewed",
] as const;

export const articleTypes = ["BTG", "ATG", "BettingIQ", "OperatorProof"] as const;

export const articleStatuses = [
  "draft",
  "in_review",
  "approved",
  "published",
  "needs_revision",
] as const;

export const channels = [
  "X",
  "Instagram",
  "TikTok",
  "Facebook",
  "WhatsApp",
  "Telegram",
  "Blog",
] as const;

export const assetFormats = [
  "Thread",
  "Carousel",
  "VideoScript",
  "Caption",
  "GraphicBrief",
  "CommunityTeaser",
  "BlogPost",
] as const;

export const assetStatuses = [
  "draft",
  "in_review",
  "approved",
  "scheduled",
  "published",
  "needs_revision",
] as const;

export const qaStatuses = ["pending", "passed", "failed", "needs_revision"] as const;

export const publishingStatuses = [
  "ready",
  "needs_qa",
  "queued",
  "scheduled",
  "published",
  "held",
] as const;

export const guardrailStatuses = ["pass", "warning", "fail"] as const;

export const hubspotSyncStatuses = [
  "pending",
  "synced",
  "failed",
  "skipped",
] as const;
