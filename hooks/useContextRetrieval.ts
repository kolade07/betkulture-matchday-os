"use client";

import { useMemo, useState } from "react";
import { contextRetrievalService, type ContextDocument } from "@/lib/services/contextRetrievalService";

export function useContextRetrieval() {
  const [context, setContext] = useState<ContextDocument[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  return useMemo(() => ({
    context,
    error,
    isLoading,
    retrieveContextForStage(stage: string, outputType?: string, platform?: string) {
      setIsLoading(true);
      setError(null);
      try {
        const next = contextRetrievalService.retrieveContextForStage(stage, outputType, platform);
        setContext(next);
        return next;
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Context retrieval failed.");
        return [];
      } finally {
        setIsLoading(false);
      }
    },
    loadQualitySamplesForStage(stage: string, contentType?: string, platform?: string) {
      return contextRetrievalService.loadQualitySamplesForStage(stage, contentType, platform);
    },
    retrieveRelevantSamples(matchId: string, outputType: string, platform?: string) {
      return contextRetrievalService.retrieveRelevantSamples(matchId, outputType, platform);
    },
    retrieveNegativeExamples(outputType: string, platform?: string) {
      return contextRetrievalService.retrieveNegativeExamples(outputType, platform);
    },
    retrieveBrandRules() {
      return contextRetrievalService.retrieveBrandRules();
    },
    validateContextFiles() {
      return contextRetrievalService.validateContextFiles();
    },
    service: contextRetrievalService,
  }), [context, error, isLoading]);
}
