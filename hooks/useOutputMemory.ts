"use client";

import { useMemo } from "react";
import { outputMemoryService } from "@/lib/services/outputMemoryService";

export function useOutputMemory(matchId?: string) {
  return useMemo(() => ({
    fingerprints: matchId ? outputMemoryService.getOutputFingerprints(matchId) : outputMemoryService.getRecentOutputFingerprints(20),
    getFingerprintsByPlatform: outputMemoryService.getFingerprintsByPlatform,
    getRecentOutputFingerprints: outputMemoryService.getRecentOutputFingerprints,
    saveOutputFingerprint: outputMemoryService.saveOutputFingerprint,
  }), [matchId]);
}
