import "server-only";

import type { MatchRecord, ResearchPurpose, SourceCandidate } from "@/lib/masterWorkflow";
import { sourceRankingService } from "@/lib/services/sourceRankingService";

function configuredSitemaps() {
  return (process.env.RESEARCH_SITEMAPS ?? "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);
}

export async function discoverFromSitemaps(matchRecord: MatchRecord, researchPurpose: ResearchPurpose): Promise<SourceCandidate[]> {
  const sitemaps = configuredSitemaps();
  if (!sitemaps.length) return [];

  return sitemaps.flatMap((url, index) => {
    let hostname = "";
    try {
      hostname = new URL(url).hostname;
    } catch {
      return [];
    }
    const candidate: SourceCandidate = {
      allowedToFetch: true,
      credibilityScore: 0,
      discoveredFrom: "sitemap",
      freshnessScore: 55,
      matchRelevanceScore: 0,
      paywalled: false,
      publisher: hostname,
      queryUsed: `${matchRecord.userInput.teamA} ${matchRecord.userInput.teamB} ${researchPurpose}`,
      reasonSelected: "Configured sitemap candidate for autonomous research.",
      requiresLogin: false,
      retrievedAt: new Date().toISOString(),
      robotsStatus: "unknown",
      selectedForExtraction: false,
      sourceId: `sitemap-${matchRecord.matchId}-${index + 1}`,
      sourceType: "sitemap",
      title: `Configured sitemap: ${hostname}`,
      url,
    };
    return [{
      ...candidate,
      credibilityScore: sourceRankingService.rankSourceCredibility(candidate),
      matchRelevanceScore: sourceRankingService.rankSourceRelevance(candidate, matchRecord),
    }];
  });
}

export const sitemapDiscoveryService = {
  discoverFromSitemaps,
};
