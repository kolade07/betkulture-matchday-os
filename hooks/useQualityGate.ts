"use client";

import { useMemo, useState } from "react";
import type { MatchRecord, QualityGateResult, SourceMap } from "@/lib/masterWorkflow";
import { qualityGateService } from "@/lib/services/qualityGateService";

export function useQualityGate() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<QualityGateResult>();

  return useMemo(() => ({
    error,
    isLoading,
    result,
    run(text: string, sourceMap: SourceMap, matchRecord?: MatchRecord) {
      setIsLoading(true);
      setError(null);
      try {
        const next = qualityGateService.gradeOutputWithRubric(text, sourceMap, matchRecord);
        setResult(next);
        return next;
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Quality gate failed.");
        return undefined;
      } finally {
        setIsLoading(false);
      }
    },
    checkBriefCompleteness: qualityGateService.checkBriefCompleteness,
    checkDraftGrounding: qualityGateService.checkDraftGrounding.bind(qualityGateService),
    checkKeywordUse: qualityGateService.checkKeywordUse,
    checkNoDummyText: qualityGateService.checkNoDummyText,
    checkOriginality: qualityGateService.checkOriginality,
    checkOutputRelevance: qualityGateService.checkOutputRelevance,
    checkResponsibleLanguage: qualityGateService.checkResponsibleLanguage,
    gradeOutputWithRubric: qualityGateService.gradeOutputWithRubric,
    service: qualityGateService,
  }), [error, isLoading, result]);
}
