"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type UseHydratedDataOptions<T> = {
  loader: () => T;
};

export function useHydratedData<T>({ loader }: UseHydratedDataOptions<T>) {
  const [data, setData] = useState<T | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const reload = useCallback(() => {
    setIsLoading(true);
    setError(null);
    try {
      const nextData = loader();
      setData(nextData);
      setIsHydrated(true);
    } catch (caught) {
      console.error(caught);
      setError(caught instanceof Error ? caught.message : "Data could not be loaded.");
      setIsHydrated(true);
    } finally {
      setIsLoading(false);
    }
  }, [loader]);

  useEffect(() => {
    reload();
  }, [reload]);

  const hasData = useMemo(() => {
    if (Array.isArray(data)) return data.length > 0;
    return Boolean(data);
  }, [data]);

  return { data, error, hasData, isHydrated, isLoading, reload };
}
