import type { LiveSource, ResearchPurpose } from "@/lib/masterWorkflow";

function hoursBetween(isoDate?: string) {
  if (!isoDate) return Number.POSITIVE_INFINITY;
  const time = new Date(isoDate).getTime();
  if (Number.isNaN(time)) return Number.POSITIVE_INFINITY;
  return Math.abs(Date.now() - time) / 36e5;
}

function freshnessLimitHours(purpose: ResearchPurpose, source: Pick<LiveSource, "sourceType" | "usedFor">) {
  const usedFor = source.usedFor.join(" ").toLowerCase();
  if (purpose === "atg_review" || usedFor.includes("final score") || usedFor.includes("result")) return 6;
  if (purpose === "publishing" && /team news|injur|suspension/.test(usedFor)) return 24;
  if (/team news|injur|suspension/.test(usedFor)) return 24;
  if (/kickoff|venue/.test(usedFor)) return 48;
  if (source.sourceType === "internal" || source.sourceType === "user_provided") return 168;
  return 72;
}

export function validateSourceCredibility(source: Pick<LiveSource, "publisher" | "sourceType" | "url">): LiveSource["credibilityStatus"] {
  if (source.sourceType === "official" || source.sourceType === "data_provider") return "high";
  if (source.sourceType === "internal") return "high";
  if (source.sourceType === "user_provided") return "medium";
  if (/fifa|football-data|federation|official|club|team/i.test(`${source.publisher} ${source.url}`)) return "high";
  if (source.sourceType === "news" || source.sourceType === "rss" || source.sourceType === "sitemap" || source.sourceType === "search_result") return "medium";
  return "unknown";
}

export function validateSourceFreshness(source: Pick<LiveSource, "publishedAt" | "retrievedAt" | "sourceType" | "usedFor">, purpose: ResearchPurpose): LiveSource["freshnessStatus"] {
  if (source.sourceType === "internal" && !source.publishedAt) return "fresh";
  const basis = source.publishedAt || source.retrievedAt;
  const ageHours = hoursBetween(basis);
  if (!Number.isFinite(ageHours)) return "unknown";
  const limit = freshnessLimitHours(purpose, source);
  if (ageHours <= limit) return "fresh";
  if (ageHours <= limit * 2) return "acceptable";
  return "stale";
}

export function summarizeFreshness(sources: LiveSource[]) {
  if (sources.some((source) => source.freshnessStatus === "stale")) return "stale";
  if (sources.some((source) => source.freshnessStatus === "unknown")) return "unknown";
  if (sources.some((source) => source.freshnessStatus === "acceptable")) return "acceptable";
  return "fresh";
}

export const sourceValidationService = {
  summarizeFreshness,
  validateSourceCredibility,
  validateSourceFreshness,
};
