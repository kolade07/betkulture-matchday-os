import type { MatchRecord } from "@/lib/masterWorkflow";
import { qualityGateService } from "@/lib/services/qualityGateService";

export function assertNoDummyText(text: string, matchRecord?: MatchRecord) {
  const result = qualityGateService.checkNoDummyText(text, matchRecord);
  if (!result.passed) {
    throw new Error(result.issues[0] ?? "Generated output contains dummy text.");
  }
  return result;
}
