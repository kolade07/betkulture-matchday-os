import "server-only";

import type { LiveDataBundle, ResearchCacheEntry, ResearchPurpose } from "@/lib/masterWorkflow";

const memoryCache = new Map<string, ResearchCacheEntry>();

function cacheKey(matchId: string, researchPurpose: ResearchPurpose, provider = "composite") {
  return `${matchId}:${researchPurpose}:${provider}`;
}

function defaultExpiry(bundle: LiveDataBundle) {
  const created = new Date(bundle.createdAt).getTime();
  const ttlHours =
    bundle.researchPurpose === "atg_review" ? 6 :
    bundle.researchPurpose === "publishing" ? 3 :
    bundle.researchPurpose === "social_asset" ? 24 :
    bundle.researchPurpose.includes("btg") ? 24 :
    48;
  return new Date(created + ttlHours * 36e5).toISOString();
}

export function cacheResearchResult(matchId: string, researchPurpose: ResearchPurpose, result: LiveDataBundle, provider = "composite") {
  const entry: ResearchCacheEntry = {
    cacheId: cacheKey(matchId, researchPurpose, provider),
    confidence: result.confidence,
    expiresAt: defaultExpiry(result),
    matchId,
    provider,
    query: `${result.fixture} ${researchPurpose}`,
    researchPurpose,
    result,
    retrievedAt: result.createdAt,
    sourceIds: result.sources.map((source) => source.sourceId),
  };
  memoryCache.set(entry.cacheId, entry);
  return entry;
}

export function getCachedResearch(matchId: string, researchPurpose: ResearchPurpose, provider = "composite") {
  const entry = memoryCache.get(cacheKey(matchId, researchPurpose, provider));
  if (!entry) return undefined;
  if (new Date(entry.expiresAt).getTime() < Date.now()) return undefined;
  return entry;
}

export function getCachedResearchEvenIfStale(matchId: string, researchPurpose: ResearchPurpose, provider = "composite") {
  return memoryCache.get(cacheKey(matchId, researchPurpose, provider));
}

export function clearCachedResearch(matchId: string, researchPurpose?: ResearchPurpose) {
  for (const key of memoryCache.keys()) {
    if (key.startsWith(`${matchId}:`) && (!researchPurpose || key.includes(`:${researchPurpose}:`))) {
      memoryCache.delete(key);
    }
  }
}

export const researchCacheService = {
  cacheResearchResult,
  clearCachedResearch,
  getCachedResearch,
  getCachedResearchEvenIfStale,
};
