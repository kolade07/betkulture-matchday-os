import type { ManualOverride, SourceMap } from "@/lib/masterWorkflow";

export function createManualOverride({
  field,
  liveValue,
  manualValue,
  overriddenBy = "Admin",
  reason,
}: Omit<ManualOverride, "overriddenAt">) {
  return {
    field,
    liveValue,
    manualValue,
    overriddenAt: new Date().toISOString(),
    overriddenBy,
    reason,
  };
}

export function applyManualOverrideToSourceMap(sourceMap: SourceMap, override: ManualOverride): SourceMap {
  return {
    ...sourceMap,
    manualOverrides: [...(sourceMap.manualOverrides ?? []), override],
  };
}

export const manualOverrideService = {
  applyManualOverrideToSourceMap,
  createManualOverride,
};
