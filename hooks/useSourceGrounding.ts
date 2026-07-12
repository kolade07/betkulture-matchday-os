"use client";

import { useCallback } from "react";
import type { MatchRecord, SourceMap } from "@/lib/masterWorkflow";
import { sourceGroundingService } from "@/lib/services/sourceGroundingService";

export function useSourceGrounding() {
  return {
    checkSourceGrounding: useCallback((text: string, matchRecord: MatchRecord, sourceMap?: SourceMap) =>
      sourceGroundingService.checkSourceGrounding(text, matchRecord, sourceMap), []),
  };
}
