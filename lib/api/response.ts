import { NextResponse } from "next/server";
import { AppError, ValidationError } from "@/lib/api/errors";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status });
}

export function created<T>(data: T) {
  return ok(data, 201);
}

export function badRequest(message: string, details?: unknown) {
  return NextResponse.json({ details, error: message }, { status: 400 });
}

export function unauthorized(message = "Authentication is required.") {
  return NextResponse.json({ error: message }, { status: 401 });
}

export function forbidden(message = "Forbidden.") {
  return NextResponse.json({ error: message }, { status: 403 });
}

export function notFound(message = "Not found.") {
  return NextResponse.json({ error: message }, { status: 404 });
}

export function serverError(message = "Server error.", details?: unknown) {
  return NextResponse.json({ details, error: message }, { status: 500 });
}

export function routeError(error: unknown) {
  if (error instanceof ValidationError) {
    return badRequest(error.message, error.details);
  }

  if (error instanceof AppError) {
    return NextResponse.json(
      { details: error.details, error: error.message },
      { status: error.status },
    );
  }

  if (error instanceof Error) {
    return serverError("Backend request failed.", error.message);
  }

  return serverError();
}
