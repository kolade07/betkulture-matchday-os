import "server-only";

import { createClient } from "@supabase/supabase-js";
import { requireServerSupabaseEnv } from "@/lib/env";

export function createSupabaseAdminClient() {
  const env = requireServerSupabaseEnv();

  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
