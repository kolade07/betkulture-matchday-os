export const APP_NAME = "BetKulture Matchday OS";
export const DEFAULT_ORGANIZATION_NAME = "BetKulture";
export const DEFAULT_STORAGE_BUCKET = "betkulture-assets";
export const LEGACY_STORAGE_BUCKET = "matchday-assets";
export const RESPONSIBLE_SIGNAL_TEXT =
  "18+ only. No guarantees. Keep football context responsible and risk-aware.";

export const forbiddenProductSurfaces = [
  "betting execution",
  "betslip uploads",
  "betslip analysis",
  "stake recommendations",
  "sportsbook links",
  "booking codes",
  "prediction guarantees",
  "ROI/profit tracking",
  "performance dashboards",
  "reports pages",
  "engagement analytics",
  "methodology pages",
] as const;
