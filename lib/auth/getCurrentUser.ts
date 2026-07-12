import "server-only";

import { getRequestSupabase } from "@/lib/auth/session";

export async function getCurrentUser(request: Request) {
  const supabase = getRequestSupabase(request);
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    return undefined;
  }

  return data.user;
}
