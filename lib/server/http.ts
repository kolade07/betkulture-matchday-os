import { NextResponse } from "next/server";

export type ApiErrorBody = {
  detail?: string;
  error: string;
};

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ data }, init);
}

export function created<T>(data: T) {
  return ok(data, { status: 201 });
}

export function noContent() {
  return new NextResponse(null, { status: 204 });
}

export function apiError(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json<ApiErrorBody>(
      { error: error.message },
      { status: error.status },
    );
  }

  if (error instanceof Error) {
    return NextResponse.json<ApiErrorBody>(
      { detail: error.message, error: "Backend request failed." },
      { status: 500 },
    );
  }

  return NextResponse.json<ApiErrorBody>(
    { error: "Backend request failed." },
    { status: 500 },
  );
}

export async function readJson<T>(request: Request): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    throw new ApiError(400, "Request body must be valid JSON.");
  }
}

export function getBearerToken(request: Request) {
  const authorization = request.headers.get("authorization");

  if (!authorization?.toLowerCase().startsWith("bearer ")) {
    return undefined;
  }

  return authorization.slice("bearer ".length).trim();
}

export function requireWriteAccess(request: Request) {
  const configuredSecret = process.env.BETKULTURE_API_SECRET;
  const providedSecret = request.headers.get("x-betkulture-api-secret");
  const hasBearerToken = Boolean(getBearerToken(request));

  if (hasBearerToken) {
    return;
  }

  if (configuredSecret && providedSecret === configuredSecret) {
    return;
  }

  if (!configuredSecret && process.env.NODE_ENV !== "production") {
    return;
  }

  throw new ApiError(401, "Missing workflow authorization.");
}
