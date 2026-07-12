-- BetKulture Matchday OS initial backend schema.
-- App database is the source of truth for matchday workflow.
-- HubSpot is CRM/client automation only.

create extension if not exists pgcrypto;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.organizations (
  id text primary key default gen_random_uuid()::text,
  record_uuid uuid not null default gen_random_uuid(),
  name text not null,
  type text not null default 'internal' check (type in ('internal', 'operator', 'affiliate', 'agency', 'community')),
  target_geo text,
  content_needs jsonb not null default '[]'::jsonb,
  lifecycle_stage text,
  onboarding_status text,
  hubspot_company_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_profiles (
  id text primary key,
  auth_user_id uuid unique references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'client_viewer' check (role in ('owner', 'admin', 'editor', 'reviewer', 'client_viewer')),
  active_organization_id text references public.organizations(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null default 'client_viewer' check (role in ('owner', 'admin', 'editor', 'reviewer', 'client_viewer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  id text primary key default gen_random_uuid()::text,
  organization_id text not null references public.organizations(id) on delete cascade,
  user_id text not null references public.user_profiles(id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'editor', 'reviewer', 'client_viewer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create table if not exists public.matches (
  id text primary key,
  record_uuid uuid not null default gen_random_uuid(),
  organization_id text references public.organizations(id) on delete cascade,
  match_code text unique,
  competition text not null,
  target_geo text,
  priority_score integer,
  priority_tier text check (priority_tier in ('S-tier', 'A-tier', 'B-tier')),
  stage text not null,
  venue text not null,
  kickoff_at timestamptz not null,
  home_team text not null,
  away_team text not null,
  status text not null default 'intake' check (
    status in ('intake', 'interpreting', 'drafting', 'qa', 'atomising', 'scheduled', 'published', 'reviewed', 'in_review')
  ),
  editorial_priority text not null default 'standard' check (editorial_priority in ('standard', 'high')),
  audience_relevance text,
  content_angle text,
  key_narrative text,
  internal_links jsonb not null default '[]'::jsonb,
  source_checks jsonb not null default '[]'::jsonb,
  operator_proof_note text,
  responsible_wording text not null,
  workflow_step text,
  public_status boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  source_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.source_checks (
  id text primary key default gen_random_uuid()::text,
  match_id text not null references public.matches(id) on delete cascade,
  label text not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'not_required')),
  source_url text,
  checked_by text references public.user_profiles(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.shepherd_interpretations (
  id text primary key,
  match_id text not null references public.matches(id) on delete cascade,
  outcomes jsonb not null default '[]'::jsonb,
  plain_language_read text not null,
  editorial_takeaways jsonb not null default '[]'::jsonb,
  responsible_angle_summary text not null,
  is_public boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.shepherd_outcomes (
  id text primary key default gen_random_uuid()::text,
  interpretation_id text not null references public.shepherd_interpretations(id) on delete cascade,
  label text not null,
  summary text not null,
  editorial_use text not null,
  source_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.articles (
  id text primary key,
  record_uuid uuid not null default gen_random_uuid(),
  organization_id text references public.organizations(id) on delete cascade,
  article_code text unique,
  match_id text not null references public.matches(id) on delete cascade,
  shepherd_id text references public.shepherd_interpretations(id) on delete set null,
  type text not null check (type in ('BTG', 'ATG', 'BettingIQ', 'OperatorProof')),
  title text not null,
  meta_description text not null,
  body text not null,
  outline jsonb not null default '[]'::jsonb,
  internal_links jsonb not null default '[]'::jsonb,
  seo_basics_complete boolean not null default false,
  guardrails jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'in_review', 'approved', 'published', 'needs_revision')),
  responsible_wording text not null,
  workflow_step text,
  is_public boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  generated_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.article_versions (
  id text primary key default gen_random_uuid()::text,
  article_id text not null references public.articles(id) on delete cascade,
  version_number integer not null default 1,
  snapshot jsonb not null,
  created_by text references public.user_profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (article_id, version_number)
);

create table if not exists public.media_assets (
  id text primary key,
  record_uuid uuid not null default gen_random_uuid(),
  organization_id text references public.organizations(id) on delete cascade,
  asset_code text unique,
  source_article_id text not null references public.articles(id) on delete cascade,
  match_id text not null references public.matches(id) on delete cascade,
  channel text not null check (channel in ('X', 'Instagram', 'TikTok', 'Facebook', 'WhatsApp', 'Telegram', 'Blog')),
  format text not null check (format in ('Thread', 'Carousel', 'VideoScript', 'Caption', 'GraphicBrief', 'CommunityTeaser', 'BlogPost')),
  title text not null,
  content text not null,
  preview_text text,
  status text not null default 'draft' check (status in ('draft', 'in_review', 'approved', 'scheduled', 'published', 'needs_revision')),
  owner text,
  scheduled_at timestamptz,
  storage_path text,
  alt_text text,
  responsible_wording text not null,
  workflow_step text,
  is_public boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  generated_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.qa_reviews (
  id text primary key default gen_random_uuid()::text,
  organization_id text references public.organizations(id) on delete cascade,
  content_type text not null check (content_type in ('article', 'asset')),
  content_id text not null,
  article_id text references public.articles(id) on delete cascade,
  media_asset_id text references public.media_assets(id) on delete cascade,
  status text not null default 'pending' check (status in ('open', 'pending', 'approved', 'passed', 'failed', 'needs_revision')),
  reviewer_id text references public.user_profiles(id) on delete set null,
  note text,
  guardrail_scan jsonb not null default '{}'::jsonb,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (article_id is not null and media_asset_id is null)
    or (article_id is null and media_asset_id is not null)
    or (content_id is not null)
  )
);

create table if not exists public.qa_comments (
  id text primary key default gen_random_uuid()::text,
  qa_review_id text not null references public.qa_reviews(id) on delete cascade,
  author_user_id text references public.user_profiles(id) on delete set null,
  body text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.publishing_items (
  id text primary key,
  record_uuid uuid not null default gen_random_uuid(),
  organization_id text references public.organizations(id) on delete cascade,
  match_id text not null references public.matches(id) on delete cascade,
  article_id text not null references public.articles(id) on delete cascade,
  asset_id text references public.media_assets(id) on delete cascade,
  asset_ids jsonb not null default '[]'::jsonb,
  title text,
  channel text not null check (channel in ('X', 'Instagram', 'TikTok', 'Facebook', 'WhatsApp', 'Telegram', 'Blog')),
  format text check (format in ('Thread', 'Carousel', 'VideoScript', 'Caption', 'GraphicBrief', 'CommunityTeaser', 'BlogPost')),
  owner text,
  status text not null default 'ready' check (status in ('ready', 'needs_qa', 'queued', 'scheduled', 'published', 'held')),
  publish_at timestamptz not null,
  scheduled_at timestamptz,
  qa_approved_by text not null,
  responsible_wording text not null,
  workflow_step text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.scorecard_entries (
  id text primary key,
  organization_id text references public.organizations(id) on delete cascade,
  match_id text not null references public.matches(id) on delete cascade,
  article_id text references public.articles(id) on delete set null,
  btg_article_id text references public.articles(id) on delete set null,
  atg_article_id text references public.articles(id) on delete set null,
  fixture text,
  btg_status text,
  atg_status text,
  headline text not null,
  summary text not null,
  key_moments jsonb not null default '[]'::jsonb,
  what_held jsonb not null default '[]'::jsonb,
  what_failed jsonb not null default '[]'::jsonb,
  learning_note text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  responsible_wording text not null,
  workflow_step text,
  is_public boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace view public.scorecard_items as
select * from public.scorecard_entries;

create table if not exists public.workflow_events (
  id text primary key default gen_random_uuid()::text,
  organization_id text references public.organizations(id) on delete cascade,
  match_id text references public.matches(id) on delete cascade,
  article_id text references public.articles(id) on delete cascade,
  media_asset_id text references public.media_assets(id) on delete cascade,
  event_type text not null,
  from_status text,
  to_status text,
  metadata jsonb not null default '{}'::jsonb,
  actor_user_id text references public.user_profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id text primary key default gen_random_uuid()::text,
  organization_id text references public.organizations(id) on delete cascade,
  actor_user_id text references public.user_profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  before_state jsonb,
  after_state jsonb,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.crm_accounts (
  id text primary key default gen_random_uuid()::text,
  organization_id text references public.organizations(id) on delete cascade,
  name text not null,
  lifecycle_stage text not null default 'lead',
  hubspot_company_id text,
  owner text,
  owner_user_id text references public.user_profiles(id) on delete set null,
  notes text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.crm_links (
  id text primary key default gen_random_uuid()::text,
  organization_id text references public.organizations(id) on delete cascade,
  app_entity_type text not null check (app_entity_type in ('organization', 'match', 'article', 'asset', 'publishing_item', 'scorecard', 'crm_account')),
  app_entity_id text not null,
  hubspot_object_type text not null check (hubspot_object_type in ('contact', 'company', 'deal', 'ticket', 'task', 'note')),
  hubspot_object_id text not null,
  created_at timestamptz not null default now(),
  unique (app_entity_type, app_entity_id, hubspot_object_type, hubspot_object_id)
);

create table if not exists public.hubspot_sync_logs (
  id text primary key default gen_random_uuid()::text,
  organization_id text references public.organizations(id) on delete cascade,
  match_id text references public.matches(id) on delete set null,
  article_id text references public.articles(id) on delete set null,
  media_asset_id text references public.media_assets(id) on delete set null,
  external_id text unique,
  direction text not null check (direction in ('outbound', 'inbound')),
  object_type text not null,
  event_type text not null,
  status text not null default 'pending' check (status in ('pending', 'synced', 'failed', 'skipped')),
  payload jsonb not null default '{}'::jsonb,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace view public.hubspot_sync_events as
select
  id,
  direction,
  event_type,
  null::text as app_entity_type,
  coalesce(match_id, article_id, media_asset_id, organization_id) as app_entity_id,
  object_type as hubspot_object_type,
  external_id as hubspot_object_id,
  status,
  payload,
  error_message as error,
  created_at,
  updated_at
from public.hubspot_sync_logs;

create table if not exists public.background_jobs (
  id text primary key default gen_random_uuid()::text,
  organization_id text references public.organizations(id) on delete cascade,
  job_type text not null check (
    job_type in (
      'hubspot_sync_company',
      'hubspot_sync_contact',
      'hubspot_sync_deal',
      'hubspot_sync_ticket',
      'hubspot_sync_match_summary',
      'hubspot_create_task',
      'hubspot_create_note'
    )
  ),
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'pending' check (status in ('pending', 'running', 'completed', 'failed')),
  attempts integer not null default 0,
  max_attempts integer not null default 3,
  error_message text,
  run_after timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.asset_files (
  id text primary key default gen_random_uuid()::text,
  media_asset_id text not null references public.media_assets(id) on delete cascade,
  storage_path text not null,
  content_type text,
  size_bytes bigint,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists organization_members_org_user_idx on public.organization_members(organization_id, user_id);
create index if not exists matches_org_status_idx on public.matches(organization_id, status);
create index if not exists matches_kickoff_idx on public.matches(kickoff_at);
create index if not exists articles_match_status_idx on public.articles(match_id, status);
create index if not exists media_assets_match_status_idx on public.media_assets(match_id, status);
create index if not exists qa_reviews_target_idx on public.qa_reviews(content_type, content_id);
create index if not exists publishing_items_publish_at_idx on public.publishing_items(publish_at);
create index if not exists scorecard_entries_match_id_idx on public.scorecard_entries(match_id);
create index if not exists workflow_events_match_idx on public.workflow_events(match_id, created_at);
create index if not exists audit_logs_entity_idx on public.audit_logs(entity_type, entity_id);
create index if not exists background_jobs_pending_idx on public.background_jobs(status, run_after);

drop trigger if exists touch_organizations_updated_at on public.organizations;
create trigger touch_organizations_updated_at before update on public.organizations
for each row execute function public.touch_updated_at();

drop trigger if exists touch_user_profiles_updated_at on public.user_profiles;
create trigger touch_user_profiles_updated_at before update on public.user_profiles
for each row execute function public.touch_updated_at();

drop trigger if exists touch_profiles_updated_at on public.profiles;
create trigger touch_profiles_updated_at before update on public.profiles
for each row execute function public.touch_updated_at();

drop trigger if exists touch_organization_members_updated_at on public.organization_members;
create trigger touch_organization_members_updated_at before update on public.organization_members
for each row execute function public.touch_updated_at();

drop trigger if exists touch_matches_updated_at on public.matches;
create trigger touch_matches_updated_at before update on public.matches
for each row execute function public.touch_updated_at();

drop trigger if exists touch_source_checks_updated_at on public.source_checks;
create trigger touch_source_checks_updated_at before update on public.source_checks
for each row execute function public.touch_updated_at();

drop trigger if exists touch_shepherd_interpretations_updated_at on public.shepherd_interpretations;
create trigger touch_shepherd_interpretations_updated_at before update on public.shepherd_interpretations
for each row execute function public.touch_updated_at();

drop trigger if exists touch_shepherd_outcomes_updated_at on public.shepherd_outcomes;
create trigger touch_shepherd_outcomes_updated_at before update on public.shepherd_outcomes
for each row execute function public.touch_updated_at();

drop trigger if exists touch_articles_updated_at on public.articles;
create trigger touch_articles_updated_at before update on public.articles
for each row execute function public.touch_updated_at();

drop trigger if exists touch_media_assets_updated_at on public.media_assets;
create trigger touch_media_assets_updated_at before update on public.media_assets
for each row execute function public.touch_updated_at();

drop trigger if exists touch_qa_reviews_updated_at on public.qa_reviews;
create trigger touch_qa_reviews_updated_at before update on public.qa_reviews
for each row execute function public.touch_updated_at();

drop trigger if exists touch_publishing_items_updated_at on public.publishing_items;
create trigger touch_publishing_items_updated_at before update on public.publishing_items
for each row execute function public.touch_updated_at();

drop trigger if exists touch_scorecard_entries_updated_at on public.scorecard_entries;
create trigger touch_scorecard_entries_updated_at before update on public.scorecard_entries
for each row execute function public.touch_updated_at();

drop trigger if exists touch_crm_accounts_updated_at on public.crm_accounts;
create trigger touch_crm_accounts_updated_at before update on public.crm_accounts
for each row execute function public.touch_updated_at();

drop trigger if exists touch_hubspot_sync_logs_updated_at on public.hubspot_sync_logs;
create trigger touch_hubspot_sync_logs_updated_at before update on public.hubspot_sync_logs
for each row execute function public.touch_updated_at();

drop trigger if exists touch_background_jobs_updated_at on public.background_jobs;
create trigger touch_background_jobs_updated_at before update on public.background_jobs
for each row execute function public.touch_updated_at();

drop trigger if exists touch_asset_files_updated_at on public.asset_files;
create trigger touch_asset_files_updated_at before update on public.asset_files
for each row execute function public.touch_updated_at();

insert into storage.buckets (id, name, public)
values ('betkulture-assets', 'betkulture-assets', false)
on conflict (id) do update set public = excluded.public;
