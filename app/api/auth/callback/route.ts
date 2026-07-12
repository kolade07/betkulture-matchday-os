import { NextResponse } from "next/server";
import { routeError } from "@/lib/api/response";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const next = url.searchParams.get("next") ?? "/";

    return NextResponse.redirect(new URL(next, url.origin));
  } catch (error) {
    return routeError(error);
  }
}
