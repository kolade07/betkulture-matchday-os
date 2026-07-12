-- BetKulture Matchday OS RLS policies.

create or replace function public.current_profile_id()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select id from public.user_profiles where auth_user_id = auth.uid()),
    auth.uid()::text
  )
$$;

create or replace function public.is_org_member(org_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members
    where organization_id = org_id
      and user_id = public.current_profile_id()
  )
$$;

create or replace function public.has_org_role(org_id text, allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members
    where organization_id = org_id
      and user_id = public.current_profile_id()
      and role = any(allowed_roles)
  )
$$;

create or replace function public.is_workflow_user(org_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_org_role(org_id, array['owner', 'admin', 'editor', 'reviewer'])
$$;

alter table public.organizations enable row level security;
alter table public.user_profiles enable row level security;
alter table public.profiles enable row level security;
alter table public.organization_members enable row level security;
alter table public.matches enable row level security;
alter table public.source_checks enable row level security;
alter table public.shepherd_interpretations enable row level security;
alter table public.shepherd_outcomes enable row level security;
alter table public.articles enable row level security;
alter table public.article_versions enable row level security;
alter table public.media_assets enable row level security;
alter table public.qa_reviews enable row level security;
alter table public.qa_comments enable row level security;
alter table public.publishing_items enable row level security;
alter table public.scorecard_entries enable row level security;
alter table public.workflow_events enable row level security;
alter table public.audit_logs enable row level security;
alter table public.crm_accounts enable row level security;
alter table public.crm_links enable row level security;
alter table public.hubspot_sync_logs enable row level security;
alter table public.background_jobs enable row level security;
alter table public.asset_files enable row level security;

create policy "organizations member read" on public.organizations
for select using (public.is_org_member(id));

create policy "organizations owner admin write" on public.organizations
for all using (public.has_org_role(id, array['owner', 'admin']))
with check (public.has_org_role(id, array['owner', 'admin']));

create policy "profiles self read" on public.user_profiles
for select using (id = public.current_profile_id());

create policy "profiles self bootstrap" on public.user_profiles
for insert with check (auth.uid()::text = id or auth.uid() = auth_user_id);

create policy "profiles admin write" on public.user_profiles
for update using (
  active_organization_id is not null
  and public.has_org_role(active_organization_id, array['owner', 'admin'])
) with check (
  active_organization_id is not null
  and public.has_org_role(active_organization_id, array['owner', 'admin'])
);

create policy "legacy profiles self read" on public.profiles
for select using (id = auth.uid());

create policy "legacy profiles self write" on public.profiles
for all using (id = auth.uid())
with check (id = auth.uid());

create policy "members read same org" on public.organization_members
for select using (public.is_org_member(organization_id));

create policy "members owner admin manage" on public.organization_members
for all using (public.has_org_role(organization_id, array['owner', 'admin']))
with check (public.has_org_role(organization_id, array['owner', 'admin']));

create policy "matches workflow read" on public.matches
for select using (organization_id is null or public.is_workflow_user(organization_id));

create policy "matches editor write" on public.matches
for all using (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin', 'editor']))
with check (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin', 'editor']));

create policy "matches public read" on public.matches
for select using (public_status = true or status in ('published', 'reviewed'));

create policy "source checks workflow manage" on public.source_checks
for all using (
  exists (select 1 from public.matches m where m.id = match_id and (m.organization_id is null or public.is_workflow_user(m.organization_id)))
) with check (
  exists (select 1 from public.matches m where m.id = match_id and (m.organization_id is null or public.is_workflow_user(m.organization_id)))
);

create policy "shepherd workflow read" on public.shepherd_interpretations
for select using (
  exists (select 1 from public.matches m where m.id = match_id and (m.organization_id is null or public.is_workflow_user(m.organization_id)))
);

create policy "shepherd editor write" on public.shepherd_interpretations
for all using (
  exists (select 1 from public.matches m where m.id = match_id and (m.organization_id is null or public.has_org_role(m.organization_id, array['owner', 'admin', 'editor'])))
) with check (
  exists (select 1 from public.matches m where m.id = match_id and (m.organization_id is null or public.has_org_role(m.organization_id, array['owner', 'admin', 'editor'])))
);

create policy "shepherd public limited read" on public.shepherd_interpretations
for select using (is_public = true);

create policy "shepherd outcomes workflow manage" on public.shepherd_outcomes
for all using (
  exists (
    select 1
    from public.shepherd_interpretations si
    join public.matches m on m.id = si.match_id
    where si.id = interpretation_id
      and (m.organization_id is null or public.is_workflow_user(m.organization_id))
  )
) with check (
  exists (
    select 1
    from public.shepherd_interpretations si
    join public.matches m on m.id = si.match_id
    where si.id = interpretation_id
      and (m.organization_id is null or public.is_workflow_user(m.organization_id))
  )
);

create policy "articles workflow read" on public.articles
for select using (organization_id is null or public.is_workflow_user(organization_id));

create policy "articles editor write" on public.articles
for all using (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin', 'editor']))
with check (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin', 'editor']));

create policy "articles reviewer status write" on public.articles
for update using (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin', 'reviewer']))
with check (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin', 'reviewer']));

create policy "articles public published read" on public.articles
for select using (status = 'published' or is_public = true);

create policy "article versions workflow read" on public.article_versions
for select using (
  exists (select 1 from public.articles a where a.id = article_id and (a.organization_id is null or public.is_workflow_user(a.organization_id)))
);

create policy "article versions editor write" on public.article_versions
for insert with check (
  exists (select 1 from public.articles a where a.id = article_id and (a.organization_id is null or public.has_org_role(a.organization_id, array['owner', 'admin', 'editor'])))
);

create policy "assets workflow read" on public.media_assets
for select using (organization_id is null or public.is_workflow_user(organization_id));

create policy "assets editor write" on public.media_assets
for all using (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin', 'editor']))
with check (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin', 'editor']));

create policy "assets reviewer status write" on public.media_assets
for update using (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin', 'reviewer']))
with check (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin', 'reviewer']));

create policy "assets public published read" on public.media_assets
for select using (status = 'published' and is_public = true);

create policy "qa workflow manage" on public.qa_reviews
for all using (organization_id is null or public.is_workflow_user(organization_id))
with check (organization_id is null or public.is_workflow_user(organization_id));

create policy "qa comments workflow manage" on public.qa_comments
for all using (
  exists (select 1 from public.qa_reviews qr where qr.id = qa_review_id and (qr.organization_id is null or public.is_workflow_user(qr.organization_id)))
) with check (
  exists (select 1 from public.qa_reviews qr where qr.id = qa_review_id and (qr.organization_id is null or public.is_workflow_user(qr.organization_id)))
);

create policy "publishing workflow read" on public.publishing_items
for select using (organization_id is null or public.is_workflow_user(organization_id));

create policy "publishing editor publisher write" on public.publishing_items
for all using (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin', 'editor']))
with check (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin', 'editor']));

create policy "scorecards workflow read" on public.scorecard_entries
for select using (organization_id is null or public.is_workflow_user(organization_id));

create policy "scorecards editor write" on public.scorecard_entries
for all using (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin', 'editor', 'reviewer']))
with check (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin', 'editor', 'reviewer']));

create policy "scorecards public read" on public.scorecard_entries
for select using (is_public = true or status = 'published');

create policy "workflow events workflow read" on public.workflow_events
for select using (organization_id is null or public.is_workflow_user(organization_id));

create policy "workflow events server insert" on public.workflow_events
for insert with check (organization_id is null or public.is_workflow_user(organization_id));

create policy "audit logs owner admin read" on public.audit_logs
for select using (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin']));

create policy "audit logs owner admin insert" on public.audit_logs
for insert with check (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin']));

create policy "crm accounts owner admin manage" on public.crm_accounts
for all using (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin']))
with check (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin']));

create policy "crm links owner admin manage" on public.crm_links
for all using (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin']))
with check (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin']));

create policy "hubspot logs owner admin read" on public.hubspot_sync_logs
for select using (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin']));

create policy "hubspot logs owner admin insert" on public.hubspot_sync_logs
for insert with check (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin']));

create policy "jobs owner admin manage" on public.background_jobs
for all using (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin']))
with check (organization_id is null or public.has_org_role(organization_id, array['owner', 'admin']));

create policy "asset files workflow manage" on public.asset_files
for all using (
  exists (select 1 from public.media_assets a where a.id = media_asset_id and (a.organization_id is null or public.is_workflow_user(a.organization_id)))
) with check (
  exists (select 1 from public.media_assets a where a.id = media_asset_id and (a.organization_id is null or public.is_workflow_user(a.organization_id)))
);

create policy "workflow upload betkulture assets" on storage.objects
for insert with check (
  bucket_id = 'betkulture-assets'
  and (auth.role() = 'service_role' or public.current_profile_id() is not null)
);

create policy "workflow read betkulture assets" on storage.objects
for select using (
  bucket_id = 'betkulture-assets'
  and (auth.role() = 'service_role' or public.current_profile_id() is not null)
);

create policy "workflow update betkulture assets" on storage.objects
for update using (
  bucket_id = 'betkulture-assets'
  and (auth.role() = 'service_role' or public.current_profile_id() is not null)
) with check (
  bucket_id = 'betkulture-assets'
  and (auth.role() = 'service_role' or public.current_profile_id() is not null)
);

create policy "public read public betkulture asset files" on storage.objects
for select using (
  bucket_id = 'betkulture-assets'
  and name like 'public/%'
);
