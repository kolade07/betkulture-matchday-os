export type BackendEnv = {
  appUrl?: string;
  hubspotPrivateAppToken?: string;
  hubspotWebhookSecret?: string;
  supabaseAnonKey?: string;
  supabaseServiceRoleKey?: string;
  supabaseUrl?: string;
};

export function getBackendEnv(): BackendEnv {
  return {
    appUrl: process.env.NEXT_PUBLIC_APP_URL,
    hubspotPrivateAppToken: process.env.HUBSPOT_PRIVATE_APP_TOKEN,
    hubspotWebhookSecret: process.env.HUBSPOT_WEBHOOK_SECRET,
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    supabaseUrl: process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL,
  };
}

export function requireSupabaseEnv() {
  const env = getBackendEnv();

  if (!env.supabaseUrl) {
    throw new Error("Missing SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL.");
  }

  if (!env.supabaseServiceRoleKey && !env.supabaseAnonKey) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  }

  return env;
}
