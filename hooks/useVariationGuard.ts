"use client";

import { useCallback } from "react";
import type { MatchRecord } from "@/lib/masterWorkflow";
import { variationGuardService } from "@/lib/services/variationGuardService";

export function useVariationGuard() {
  return {
    runVariationGuard: useCallback((input: { body: string; headline: string; matchRecord: MatchRecord; hook?: string; platform?: string; primaryAngle?: string }) =>
      variationGuardService.runVariationGuard(input), []),
  };
}
