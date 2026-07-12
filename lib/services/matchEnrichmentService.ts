import { runMatchIntelligenceEngine } from "@/lib/services/matchIntelligenceService";

export const matchEnrichmentService = {
  runMatchEnrichment: runMatchIntelligenceEngine,
};

export { runMatchIntelligenceEngine, runMatchIntelligenceEngine as runMatchEnrichment };
