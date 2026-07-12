import type { MatchRecord } from "@/lib/masterWorkflow";
import { contextRetrievalService } from "@/lib/services/contextRetrievalService";
import { outputMemoryService } from "@/lib/services/outputMemoryService";

export function buildIntelligencePrompt(matchRecord: MatchRecord, outputType: string, platform?: string) {
  const context = contextRetrievalService.loadQualitySamplesForStage(outputType, outputType, platform);
  const fingerprints = outputMemoryService.getRecentOutputFingerprints(8);
  const intelligence = matchRecord.matchIntelligenceSnapshot;
  const selected = matchRecord.selectedContentAngle;
  return [
    "This output must be specific to this match.",
    "Use MatchIntelligenceSnapshot, SelectedContentAngle, ShepherdInterpretation, OnlineResearchSnapshot, and previous OutputFingerprints.",
    "Do not reuse the same hook, structure, or primary angle unless the evidence strongly supports it.",
    "If the output could fit another fixture by replacing team names, reject it and regenerate.",
    "Create a distinct editorial spine for this fixture. The goal is evidence-led variation.",
    "",
    `Fixture: ${matchRecord.aiEnrichment.fixture}`,
    `Primary angle: ${selected?.primaryAngle.title ?? intelligence?.contentAngles.primaryAngle ?? matchRecord.aiEnrichment.contentAngle}`,
    `Secondary angle: ${selected?.secondaryAngle.title ?? intelligence?.contentAngles.secondaryAngle ?? matchRecord.aiEnrichment.riskOrUncertaintyAngle}`,
    `Shepherd read: ${intelligence?.shepherdContext.plainEnglishRead ?? matchRecord.shepherdData?.matchSummary?.editorialLead ?? "Needs Shepherd interpretation."}`,
    `Factual gaps: ${(intelligence?.factualGaps ?? []).join("; ") || "None logged."}`,
    `Recent output angles: ${fingerprints.map((fingerprint) => fingerprint.primaryAngle).join(" | ") || "No prior output memory."}`,
    `Context files: ${context.map((document) => document.path).join(", ")}`,
  ].join("\n");
}

export const intelligencePromptBuilder = {
  buildIntelligencePrompt,
};
