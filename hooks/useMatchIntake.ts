"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { matchRecordService } from "@/lib/services/matchRecordService";
import { validateMatchIntakeForm } from "@/hooks/useMatchEnrichment";
import type { MatchUserInput } from "@/lib/masterWorkflow";

export function useMatchIntake() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  return useMemo(() => ({
    error,
    isLoading,
    saveAndContinue(input: MatchUserInput) {
      const missing = validateMatchIntakeForm(input);
      if (missing.length > 0) {
        setError(`Complete required fields: ${missing.join(", ")}`);
        return undefined;
      }

      setIsLoading(true);
      setError(null);
      const record = matchRecordService.createFromIntake(input);
      matchRecordService.save(record);
      setIsLoading(false);
      router.push(`/shepherd-interpretation/${encodeURIComponent(record.matchId)}`);
      return record;
    },
  }), [error, isLoading, router]);
}
