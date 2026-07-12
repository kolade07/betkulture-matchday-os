"use client";

import { useMemo } from "react";
import { qualityGateService } from "@/lib/services/qualityGateService";

export function useQualityChecks() {
  return useMemo(() => qualityGateService, []);
}
