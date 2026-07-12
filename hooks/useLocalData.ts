"use client";

import { useCallback, useEffect, useState } from "react";
import {
  deleteItem,
  loadCollection,
  saveCollection,
  updateItem,
  upsertItem,
  type CollectionMap,
  type CollectionName,
} from "@/lib/localStore";

type CollectionAction<Name extends CollectionName> =
  | CollectionMap[Name]
  | ((current: CollectionMap[Name]) => CollectionMap[Name]);

const collectionEndpoints: Record<CollectionName, string> = {
  articles: "/api/articles",
  assets: "/api/assets",
  matches: "/api/matches",
  publishing: "/api/publishing",
  scorecard: "/api/scorecard",
};

function getResponseData<Name extends CollectionName>(
  payload: unknown,
): CollectionMap[Name] | undefined {
  if (!payload || typeof payload !== "object" || !("data" in payload)) {
    return undefined;
  }

  const data = (payload as { data?: unknown }).data;

  return Array.isArray(data) ? (data as CollectionMap[Name]) : undefined;
}

export function useLocalData<Name extends CollectionName>(name: Name) {
  const [data, setData] = useState<CollectionMap[Name]>(() => loadCollection(name));
  const [backendState, setBackendState] = useState<"idle" | "synced" | "fallback">("idle");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;

    setData(loadCollection(name));
    setHydrated(true);

    async function hydrateFromBackend() {
      try {
        const response = await fetch(collectionEndpoints[name], {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Backend unavailable");
        }

        const nextData = getResponseData<Name>(await response.json());

        if (!cancelled && nextData) {
          setData(saveCollection(name, nextData));
          setBackendState("synced");
        }
      } catch {
        if (!cancelled) {
          setBackendState("fallback");
        }
      }
    }

    void hydrateFromBackend();

    return () => {
      cancelled = true;
    };
  }, [name]);

  const persistCollection = useCallback(
    async (nextData: CollectionMap[Name]) => {
      try {
        await Promise.all(
          nextData.map((item) =>
            fetch(collectionEndpoints[name], {
              body: JSON.stringify(item),
              headers: {
                "content-type": "application/json",
              },
              method: "POST",
            }),
          ),
        );
        setBackendState("synced");
      } catch {
        setBackendState("fallback");
      }
    },
    [name],
  );

  const save = useCallback((nextData: CollectionAction<Name>) => {
    setData((currentData) => {
      const resolvedData =
        typeof nextData === "function"
          ? (nextData as (current: CollectionMap[Name]) => CollectionMap[Name])(currentData)
          : nextData;

      const savedData = saveCollection(name, resolvedData);

      void persistCollection(savedData);

      return savedData;
    });
  }, [name, persistCollection]);

  const upsert = useCallback((item: CollectionMap[Name][number] & { id: string }) => {
    const nextData = upsertItem(name, item);

    setData(nextData);
    void fetch(collectionEndpoints[name], {
      body: JSON.stringify(item),
      headers: {
        "content-type": "application/json",
      },
      method: "POST",
    })
      .then((response) => {
        setBackendState(response.ok ? "synced" : "fallback");
      })
      .catch(() => {
        setBackendState("fallback");
      });
  }, [name]);

  const update = useCallback((id: string, changes: Partial<CollectionMap[Name][number]>) => {
    const nextData = updateItem(name, id, changes);

    setData(nextData);
    void fetch(`${collectionEndpoints[name]}/${encodeURIComponent(id)}`, {
      body: JSON.stringify(changes),
      headers: {
        "content-type": "application/json",
      },
      method: "PATCH",
    })
      .then((response) => {
        setBackendState(response.ok ? "synced" : "fallback");
      })
      .catch(() => {
        setBackendState("fallback");
      });
  }, [name]);

  const remove = useCallback((id: string) => {
    const nextData = deleteItem(name, id);

    setData(nextData);
    void fetch(`${collectionEndpoints[name]}/${encodeURIComponent(id)}`, {
      method: "DELETE",
    })
      .then((response) => {
        setBackendState(response.ok ? "synced" : "fallback");
      })
      .catch(() => {
        setBackendState("fallback");
      });
  }, [name]);

  return {
    backendState,
    data,
    hydrated,
    remove,
    save,
    setData: save,
    update,
    upsert,
  };
}
