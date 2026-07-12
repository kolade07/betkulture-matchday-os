import "server-only";

import { createServerSupabaseClient } from "@/lib/supabase/server";

export function getAccessTokenFromRequest(request: Request) {
  const authorization = request.headers.get("authorization");

  if (!authorization?.toLowerCase().startsWith("bearer ")) {
    return undefined;
  }

  return authorization.slice("bearer ".length).trim();
}

export function getRequestSupabase(request: Request) {
  return createServerSupabaseClient(getAccessTokenFromRequest(request));
}
