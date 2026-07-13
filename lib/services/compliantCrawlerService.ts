import "server-only";

import type { ExtractedSourceFacts, MatchRecord, SourceCandidate } from "@/lib/masterWorkflow";
import { factExtractionService } from "@/lib/services/factExtractionService";
import { pageFetchService } from "@/lib/services/pageFetchService";
import { robotsPolicyService } from "@/lib/services/robotsPolicyService";
import { sourceExtractionService } from "@/lib/services/sourceExtractionService";

export async function fetchAllowedSource(sourceCandidate: SourceCandidate) {
  return pageFetchService.fetchAllowedSource(sourceCandidate);
}

export function validateSourceTerms(sourceCandidate: SourceCandidate) {
  const unsafe = /sportsbook|bookmaker|betslip|casino|odds|tips|predictions?\/?betting/i.test(sourceCandidate.url);
  return {
    allowed: !unsafe && !sourceCandidate.requiresLogin && !sourceCandidate.paywalled,
    reason: unsafe ? "Betting execution or gambling-tip source is not used for editorial evidence." : "No obvious terms risk detected.",
  };
}

export async function fetchAndExtractCandidates(matchRecord: MatchRecord, candidates: SourceCandidate[]) {
  const results: Array<{
    candidate: SourceCandidate;
    facts?: ExtractedSourceFacts;
    readableText?: string;
    status: "fetched" | "skipped" | "failed";
    summary: string;
  }> = [];

  for (const candidate of candidates.slice(0, 5)) {
    const terms = validateSourceTerms(candidate);
    const robotsStatus = await robotsPolicyService.checkRobotsPolicy(candidate.url);
    const safeCandidate = {
      ...candidate,
      allowedToFetch: candidate.allowedToFetch && terms.allowed && robotsStatus !== "disallowed",
      robotsStatus,
    };

    if (!safeCandidate.allowedToFetch) {
      results.push({
        candidate: safeCandidate,
        status: "skipped",
        summary: terms.allowed ? "Skipped by robots or source policy." : terms.reason,
      });
      continue;
    }

    const fetched = await fetchAllowedSource(safeCandidate);
    if (!fetched.ok || !fetched.html) {
      results.push({
        candidate: fetched.candidate,
        status: "failed",
        summary: fetched.text,
      });
      continue;
    }

    const readable = sourceExtractionService.extractReadablePageContent(fetched.html);
    const facts = factExtractionService.extractFactsFromSource(readable, matchRecord, fetched.candidate);
    results.push({
      candidate: fetched.candidate,
      facts,
      readableText: readable.bodyText.slice(0, 1200),
      status: "fetched",
      summary: facts.sourceSummary || fetched.text,
    });
  }

  return results;
}

export const compliantCrawlerService = {
  fetchAllowedSource,
  fetchAndExtractCandidates,
  validateSourceTerms,
};
