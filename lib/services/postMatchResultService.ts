import type { LiveDataBundle, MatchRecord } from "@/lib/masterWorkflow";
import { matchStatusService } from "@/lib/services/matchStatusService";

export function verifyFinalScore(bundle: LiveDataBundle) {
  return {
    finalScore: bundle.liveData.finalScore,
    isVerified: Boolean(bundle.liveData.finalScore && matchStatusService.isPostMatch(bundle)),
    sourceIds: bundle.sources
      .filter((source) => source.usedFor.some((purpose) => /result|score|match report/i.test(purpose)))
      .map((source) => source.sourceId),
  };
}

export function requireVerifiedResultForAtg(matchRecord: MatchRecord, bundle: LiveDataBundle, manualFinalScore?: string) {
  const verified = verifyFinalScore(bundle);
  if (verified.isVerified || manualFinalScore?.trim()) {
    return {
      finalScore: verified.finalScore || manualFinalScore?.trim() || "",
      sourceIds: verified.sourceIds,
      verified: verified.isVerified,
    };
  }

  throw new Error(`Final score for ${matchRecord.aiEnrichment.fixture} is not verified. Add a verified source or manual confirmation before generating ATG.`);
}

export const postMatchResultService = {
  requireVerifiedResultForAtg,
  verifyFinalScore,
};
