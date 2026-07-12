import { requireSupabaseEnv } from "@/lib/server/env";
import { ApiError, getBearerToken } from "@/lib/server/http";

type QueryValue = string | number | boolean | undefined;

type RequestOptions = {
  authToken?: string;
  body?: unknown;
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  prefer?: string;
  query?: Record<string, QueryValue>;
};

function getAuthKey(authToken?: string) {
  const env = requireSupabaseEnv();

  return authToken ?? env.supabaseServiceRoleKey ?? env.supabaseAnonKey!;
}

function getApiKey() {
  const env = requireSupabaseEnv();

  return env.supabaseAnonKey ?? env.supabaseServiceRoleKey!;
}

function buildUrl(path: string, query?: Record<string, QueryValue>) {
  const env = requireSupabaseEnv();
  const url = new URL(`${env.supabaseUrl!.replace(/\/$/, "")}${path}`);

  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

function encodeStoragePath(path: string) {
  return path.split("/").map(encodeURIComponent).join("/");
}

function getStorageBucket() {
  return process.env.SUPABASE_STORAGE_BUCKET ?? "betkulture-assets";
}

async function requestJson<T>(path: string, options: RequestOptions = {}) {
  const response = await fetch(buildUrl(path, options.query), {
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
    headers: {
      apikey: getApiKey(),
      authorization: `Bearer ${getAuthKey(options.authToken)}`,
      "content-type": "application/json",
      ...(options.prefer ? { prefer: options.prefer } : {}),
    },
    method: options.method ?? "GET",
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new ApiError(
      response.status,
      detail || `Supabase request failed with status ${response.status}.`,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function getRequestAuthToken(request: Request) {
  return getBearerToken(request);
}

export async function selectRows<T>(
  table: string,
  request: Request,
  query: Record<string, QueryValue> = {},
) {
  return requestJson<T[]>(`/rest/v1/${table}`, {
    authToken: getRequestAuthToken(request),
    query: {
      select: "*",
      ...query,
    },
  });
}

export async function selectRow<T>(table: string, request: Request, id: string) {
  const rows = await requestJson<T[]>(`/rest/v1/${table}`, {
    authToken: getRequestAuthToken(request),
    query: {
      id: `eq.${id}`,
      limit: 1,
      select: "*",
    },
  });

  return rows[0];
}

export async function upsertRow<T>(table: string, request: Request, row: unknown) {
  const rows = await requestJson<T[]>(`/rest/v1/${table}`, {
    authToken: getRequestAuthToken(request),
    body: row,
    method: "POST",
    prefer: "resolution=merge-duplicates,return=representation",
  });

  return rows[0];
}

export async function patchRow<T>(
  table: string,
  request: Request,
  id: string,
  changes: unknown,
) {
  const rows = await requestJson<T[]>(`/rest/v1/${table}`, {
    authToken: getRequestAuthToken(request),
    body: changes,
    method: "PATCH",
    prefer: "return=representation",
    query: {
      id: `eq.${id}`,
    },
  });

  return rows[0];
}

export async function deleteRow(table: string, request: Request, id: string) {
  await requestJson(`/rest/v1/${table}`, {
    authToken: getRequestAuthToken(request),
    method: "DELETE",
    query: {
      id: `eq.${id}`,
    },
  });
}

export async function uploadStorageObject({
  body,
  contentType,
  path,
  request,
}: {
  body: BodyInit;
  contentType: string;
  path: string;
  request: Request;
}) {
  const response = await fetch(
    buildUrl(`/storage/v1/object/${getStorageBucket()}/${encodeStoragePath(path)}`),
    {
      body,
      headers: {
        apikey: getApiKey(),
        authorization: `Bearer ${getAuthKey(getRequestAuthToken(request))}`,
        "content-type": contentType,
        "x-upsert": "true",
      },
      method: "POST",
    },
  );

  if (!response.ok) {
    throw new ApiError(response.status, await response.text());
  }

  return response.json() as Promise<{ Key: string }>;
}

export async function createSignedUploadUrl({
  path,
  request,
}: {
  path: string;
  request: Request;
}) {
  const response = await fetch(
    buildUrl(
      `/storage/v1/object/upload/sign/${getStorageBucket()}/${encodeStoragePath(path)}`,
    ),
    {
      headers: {
        apikey: getApiKey(),
        authorization: `Bearer ${getAuthKey(getRequestAuthToken(request))}`,
        "content-type": "application/json",
      },
      method: "POST",
    },
  );

  if (!response.ok) {
    throw new ApiError(response.status, await response.text());
  }

  return response.json() as Promise<{ path: string; signedURL: string; token: string }>;
}

export async function createSignedDownloadUrl({
  expiresIn = 3600,
  path,
  request,
}: {
  expiresIn?: number;
  path: string;
  request: Request;
}) {
  const response = await fetch(
    buildUrl(`/storage/v1/object/sign/${getStorageBucket()}/${encodeStoragePath(path)}`),
    {
      body: JSON.stringify({ expiresIn }),
      headers: {
        apikey: getApiKey(),
        authorization: `Bearer ${getAuthKey(getRequestAuthToken(request))}`,
        "content-type": "application/json",
      },
      method: "POST",
    },
  );

  if (!response.ok) {
    throw new ApiError(response.status, await response.text());
  }

  return response.json() as Promise<{ signedURL: string }>;
}
