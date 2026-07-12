import type { QualityGateResult, SourceMap } from "@/lib/masterWorkflow";

export type GroundedAutomationOutput<T> = {
  result: T;
  sourceMap?: SourceMap;
  qualityGate?: QualityGateResult;
};

export function createGroundedOutput<T>(result: T, sourceMap?: SourceMap, qualityGate?: QualityGateResult): GroundedAutomationOutput<T> {
  return { qualityGate, result, sourceMap };
}
