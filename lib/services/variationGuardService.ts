import type { MatchRecord, OutputFingerprint, VariationGuardResult } from "@/lib/masterWorkflow";
import { genericOutputRejector } from "@/lib/services/genericOutputRejector";
import { outputMemoryService } from "@/lib/services/outputMemoryService";

export function runVariationGuard(input: {
  body: string;
  headline: string;
  hook?: string;
  matchRecord: MatchRecord;
  platform?: string;
  previousFingerprints?: OutputFingerprint[];
  primaryAngle?: string;
}): VariationGuardResult {
  const previous = input.previousFingerprints ?? outputMemoryService.getRecentOutputFingerprints(8);
  const comparisons = outputMemoryService.compareOutputSimilarity(`${input.headline}\n${input.hook ?? ""}\n${input.body}`, previous);
  const matchedPreviousOutputs = comparisons
    .filter((item) => item.headlineSimilarity > 75 || item.hookSimilarity > 70 || item.phraseSimilarity > 80)
    .map((item) => item.fingerprint.fingerprintId);
  const repeatedAngles = previous
    .slice(0, 3)
    .filter((fingerprint) => fingerprint.primaryAngle === input.primaryAngle)
    .map((fingerprint) => fingerprint.primaryAngle);
  const repeatedPhrases = comparisons
    .filter((item) => item.phraseSimilarity > 80)
    .map((item) => item.fingerprint.keyPhrases[0])
    .filter(Boolean);
  const genericTeamSwapRisk = genericOutputRejector.detectGenericTeamSwapRisk(input.body, input.matchRecord);
  const similarityScore = Math.max(0, ...comparisons.map((item) => Math.max(item.headlineSimilarity, item.hookSimilarity, item.phraseSimilarity)));
  const status =
    genericTeamSwapRisk === "high" || repeatedAngles.length >= 3
      ? "block"
      : matchedPreviousOutputs.length > 0 || genericTeamSwapRisk === "medium" || repeatedAngles.length > 1
        ? "revise"
        : "pass";
  return {
    genericTeamSwapRisk,
    matchedPreviousOutputs,
    recommendedVariationFixes: [
      ...(genericTeamSwapRisk !== "low" ? ["Add a team-specific detail, Shepherd-specific interpretation, and uncertainty note."] : []),
      ...(matchedPreviousOutputs.length ? ["Rewrite the hook/headline so it does not mirror recent outputs."] : []),
      ...(repeatedAngles.length ? ["Select a fresher content angle for this match."] : []),
    ],
    repeatedAngles,
    repeatedPhrases,
    similarityScore,
    status,
  };
}

export const variationGuardService = {
  runVariationGuard,
};
