"use client";

import { useMemo, useState } from "react";
import type { MatchRecord, SocialAsset } from "@/lib/masterWorkflow";
import { trendContextService, type TrendContext } from "@/lib/services/trendContextService";

export function useTrendContext() {
  const [context, setContext] = useState<TrendContext>();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  return useMemo(() => ({
    context,
    error,
    isLoading,
    getTrendContext(matchRecord: MatchRecord, platform: SocialAsset["platform"], manualTopics?: string[]) {
      setIsLoading(true);
      setError(null);
      try {
        const next = manualTopics?.length
          ? trendContextService.acceptManualTrendInput(matchRecord, platform, manualTopics)
          : trendContextService.fetchTrendContext(platform, matchRecord);
        setContext(next);
        return next;
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Trend context failed.");
        return undefined;
      } finally {
        setIsLoading(false);
      }
    },
    service: trendContextService,
  }), [context, error, isLoading]);
}
