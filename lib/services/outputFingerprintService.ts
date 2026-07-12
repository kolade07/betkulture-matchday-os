import type { MatchRecord, OutputFingerprint, SocialAsset } from "@/lib/masterWorkflow";

function now() {
  return new Date().toISOString();
}

function firstSentence(text: string) {
  return text.split(/[.!?]\s+/).find((sentence) => sentence.trim().length > 0)?.trim() ?? "";
}

function keyPhrases(text: string) {
  return Array.from(new Set(text.toLowerCase().match(/[a-z][a-z\s-]{4,30}/g)?.slice(0, 8) ?? []));
}

export function createOutputFingerprint(input: {
  body: string;
  headline: string;
  matchRecord: MatchRecord;
  outputId: string;
  outputType: string;
  platform?: SocialAsset["platform"];
}): OutputFingerprint {
  const selected = input.matchRecord.selectedContentAngle;
  const shepherdSignal = input.matchRecord.shepherdData?.matchSummary?.strongestSignal ?? input.matchRecord.shepherdData?.summary.strongestSignal ?? "Shepherd signal not used";
  const openingSentence = firstSentence(input.body);
  const lines = input.body.split(/\n+/).filter(Boolean);
  return {
    closingCTA: lines.at(-1) ?? "",
    createdAt: now(),
    fingerprintId: `fingerprint-${input.outputId}-${Date.now()}`,
    headline: input.headline,
    hook: openingSentence,
    keyPhrases: keyPhrases(input.body),
    matchId: input.matchRecord.matchId,
    openingSentence,
    outputId: input.outputId,
    outputType: input.outputType,
    platform: input.platform,
    primaryAngle: selected?.primaryAngle.title ?? input.matchRecord.aiEnrichment.contentAngle,
    secondaryAngle: selected?.secondaryAngle.title,
    shepherdSignalUsed: shepherdSignal,
    structurePattern: lines.map((line) => line.startsWith("#") ? "heading" : line.length < 80 ? "short" : "paragraph").slice(0, 8).join(">"),
  };
}

export const outputFingerprintService = {
  createOutputFingerprint,
};
