"use client";

import { useCallback, useState } from "react";

type AutomationStatus = "idle" | "loading" | "success" | "error";

type AutomationOptions<TInput, TResult> = {
  endpoint: string;
  onError?: (error: string) => void;
  onSuccess?: (result: TResult, input: TInput) => void;
};

export function useAutomationAction<TInput, TResult>({
  endpoint,
  onError,
  onSuccess,
}: AutomationOptions<TInput, TResult>) {
  const [status, setStatus] = useState<AutomationStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (input: TInput) => {
    setStatus("loading");
    setError(null);

    try {
      const response = await fetch(endpoint, {
        body: JSON.stringify(input),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const payload = await response.json() as { error?: string; result?: TResult };

      if (!response.ok || payload.error) {
        throw new Error(payload.error ?? `Automation failed with status ${response.status}.`);
      }

      if (payload.result === undefined) {
        throw new Error("Automation returned no result.");
      }

      setStatus("success");
      onSuccess?.(payload.result, input);
      return payload.result;
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Automation failed.";
      setError(message);
      setStatus("error");
      onError?.(message);
      throw caught;
    }
  }, [endpoint, onError, onSuccess]);

  return {
    error,
    isLoading: status === "loading",
    run,
    status,
  };
}
