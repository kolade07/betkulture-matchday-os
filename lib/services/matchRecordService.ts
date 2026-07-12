import {
  createInitialMatchRecord,
  getMatchById,
  saveMatchRecord,
  updateMatchById,
  type MatchRecord,
  type MatchUserInput,
} from "@/lib/masterWorkflow";
import { runMatchIntelligenceEngine } from "@/lib/services/matchIntelligenceService";

export const matchRecordService = {
  createFromIntake(input: MatchUserInput) {
    const { enrichment } = runMatchIntelligenceEngine(input);
    return createInitialMatchRecord(input, enrichment);
  },
  getMatchById,
  save(record: MatchRecord) {
    return saveMatchRecord(record);
  },
  update(matchId: string, updates: Partial<MatchRecord>) {
    return updateMatchById(matchId, updates);
  },
};
