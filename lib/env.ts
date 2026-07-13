import { z } from "zod";
import { DEFAULT_STORAGE_BUCKET } from "@/lib/constants";

const emptyToUndefined = (value: unknown) => (value === "" ? undefined : value);

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.preprocess(emptyToUndefined, z.string().url().optional()),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  NEXT_PUBLIC_SUPABASE_URL: z.preprocess(emptyToUndefined, z.string().url().optional()),
});

const serverEnvSchema = publicEnvSchema.extend({
  BETKULTURE_API_SECRET: z.preprocess(emptyToUndefined, z.string().optional()),
  CRON_SECRET: z.preprocess(emptyToUndefined, z.string().optional()),
  HUBSPOT_PORTAL_ID: z.preprocess(emptyToUndefined, z.string().optional()),
  HUBSPOT_PRIVATE_APP_TOKEN: z.preprocess(emptyToUndefined, z.string().optional()),
  HUBSPOT_SYNC_ENABLED: z.preprocess(emptyToUndefined, z.enum(["true", "false"]).optional()),
  HUBSPOT_WEBHOOK_SECRET: z.preprocess(emptyToUndefined, z.string().optional()),
  FOOTBALL_DATA_API_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  GNEWS_API_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  NEWS_API_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  OPENAI_API_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  API_FOOTBALL_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  API_FOOTBALL_HOST: z.preprocess(emptyToUndefined, z.string().optional()),
  API_SPORTS_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  RESEARCH_API_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  RESEARCH_RSS_FEEDS: z.preprocess(emptyToUndefined, z.string().optional()),
  RESEARCH_SITEMAPS: z.preprocess(emptyToUndefined, z.string().optional()),
  SOURCE_PROVIDER_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  SUPABASE_SERVICE_ROLE_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  SUPABASE_STORAGE_BUCKET: z.preprocess(
    emptyToUndefined,
    z.string().default(DEFAULT_STORAGE_BUCKET),
  ),
  SUPABASE_URL: z.preprocess(emptyToUndefined, z.string().url().optional()),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function getPublicEnv(): PublicEnv {
  return publicEnvSchema.parse({
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  });
}

export function getServerEnv(): ServerEnv {
  return serverEnvSchema.parse({
    BETKULTURE_API_SECRET: process.env.BETKULTURE_API_SECRET,
    CRON_SECRET: process.env.CRON_SECRET,
    HUBSPOT_PORTAL_ID: process.env.HUBSPOT_PORTAL_ID,
    HUBSPOT_PRIVATE_APP_TOKEN: process.env.HUBSPOT_PRIVATE_APP_TOKEN,
    HUBSPOT_SYNC_ENABLED: process.env.HUBSPOT_SYNC_ENABLED,
    HUBSPOT_WEBHOOK_SECRET: process.env.HUBSPOT_WEBHOOK_SECRET,
    FOOTBALL_DATA_API_KEY: process.env.FOOTBALL_DATA_API_KEY,
    GNEWS_API_KEY: process.env.GNEWS_API_KEY,
    NEWS_API_KEY: process.env.NEWS_API_KEY,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    API_FOOTBALL_KEY: process.env.API_FOOTBALL_KEY,
    API_FOOTBALL_HOST: process.env.API_FOOTBALL_HOST,
    API_SPORTS_KEY: process.env.API_SPORTS_KEY,
    RESEARCH_API_KEY: process.env.RESEARCH_API_KEY,
    RESEARCH_RSS_FEEDS: process.env.RESEARCH_RSS_FEEDS,
    RESEARCH_SITEMAPS: process.env.RESEARCH_SITEMAPS,
    SOURCE_PROVIDER_KEY: process.env.SOURCE_PROVIDER_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    SUPABASE_STORAGE_BUCKET: process.env.SUPABASE_STORAGE_BUCKET,
    SUPABASE_URL: process.env.SUPABASE_URL,
  });
}

export function requirePublicSupabaseEnv() {
  const env = getPublicEnv();

  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    throw new Error("Missing public Supabase environment variables.");
  }

  return env as PublicEnv & {
    NEXT_PUBLIC_SUPABASE_ANON_KEY: string;
    NEXT_PUBLIC_SUPABASE_URL: string;
  };
}

export function requireServerSupabaseEnv() {
  const env = getServerEnv();
  const supabaseUrl = env.SUPABASE_URL ?? env.NEXT_PUBLIC_SUPABASE_URL;

  if (!supabaseUrl || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Missing server Supabase environment variables.");
  }

  return {
    ...env,
    SUPABASE_SERVICE_ROLE_KEY: env.SUPABASE_SERVICE_ROLE_KEY,
    SUPABASE_URL: supabaseUrl,
  };
}
