-- BetKulture Matchday OS seed data.
-- Responsible sample data only: no betslips, stake prompts, sportsbook links, ROI, views, engagement, or conversion fields.

insert into public.organizations (id, name, type, target_geo, content_needs, lifecycle_stage, onboarding_status)
values (
  'org-betkulture-internal',
  'BetKulture',
  'internal',
  'Nigeria, Ghana, Kenya',
  '["BTG articles", "ATG reviews", "safe social assets"]'::jsonb,
  'active',
  'seeded'
)
on conflict (id) do update set
  name = excluded.name,
  target_geo = excluded.target_geo,
  content_needs = excluded.content_needs,
  updated_at = now();

insert into public.user_profiles (id, email, full_name, role, active_organization_id)
values
  ('user-owner-seed', 'owner@betkulture.local', 'BetKulture Owner', 'owner', 'org-betkulture-internal'),
  ('user-editor-seed', 'editor@betkulture.local', 'BetKulture Editor', 'editor', 'org-betkulture-internal'),
  ('user-reviewer-seed', 'reviewer@betkulture.local', 'BetKulture Reviewer', 'reviewer', 'org-betkulture-internal')
on conflict (id) do update set
  email = excluded.email,
  full_name = excluded.full_name,
  role = excluded.role,
  active_organization_id = excluded.active_organization_id,
  updated_at = now();

insert into public.organization_members (id, organization_id, user_id, role)
values
  ('member-owner-seed', 'org-betkulture-internal', 'user-owner-seed', 'owner'),
  ('member-editor-seed', 'org-betkulture-internal', 'user-editor-seed', 'editor'),
  ('member-reviewer-seed', 'org-betkulture-internal', 'user-reviewer-seed', 'reviewer')
on conflict (organization_id, user_id) do update set role = excluded.role, updated_at = now();

insert into public.matches (
  id,
  organization_id,
  match_code,
  competition,
  target_geo,
  priority_score,
  priority_tier,
  stage,
  venue,
  kickoff_at,
  home_team,
  away_team,
  status,
  editorial_priority,
  audience_relevance,
  content_angle,
  key_narrative,
  internal_links,
  source_checks,
  responsible_wording,
  workflow_step,
  public_status
)
values
  (
    'match-mex-eng-2026',
    'org-betkulture-internal',
    'world-cup-2026-group-stage-mexico-england-2026-06-12',
    'World Cup 2026',
    'Mexico, Nigeria, United Kingdom',
    92,
    'S-tier',
    'Group stage',
    'Estadio Azteca, Mexico City',
    '2026-06-12T20:00:00Z',
    'Mexico',
    'England',
    'intake',
    'high',
    'Opening-night fixture with strong diaspora and tournament interest.',
    'Atmosphere, tempo control, and first-match emotional management.',
    'A heavyweight opener where crowd energy and patience can shape the public read.',
    '["/match/match-mex-eng-2026", "/scorecard"]'::jsonb,
    '[{"label":"Fixture verified","status":"confirmed"},{"label":"Responsible note added","status":"confirmed"}]'::jsonb,
    '18+ only. No guarantees. This fixture content is for context and risk education, not instructions to gamble.',
    'match_intake',
    false
  ),
  (
    'match-bra-nor-2026',
    'org-betkulture-internal',
    'world-cup-2026-group-stage-brazil-norway-2026-06-14',
    'World Cup 2026',
    'Brazil, Nigeria, Norway',
    88,
    'S-tier',
    'Group stage',
    'MetLife Stadium, New Jersey',
    '2026-06-14T19:00:00Z',
    'Brazil',
    'Norway',
    'qa',
    'high',
    'High-interest tactical contrast with global reach.',
    'Brazil rotations, Norway transitions, and uncertainty in game states.',
    'Flair and control meet compact defending and direct forward moves.',
    '["/match/match-bra-nor-2026", "/public-hub", "/scorecard"]'::jsonb,
    '[{"label":"Fixture verified","status":"confirmed"},{"label":"Responsible note added","status":"confirmed"}]'::jsonb,
    '18+ only. No guarantees. Use this football context to understand risk and uncertainty.',
    'qa_article',
    true
  ),
  (
    'match-can-mar-2026',
    'org-betkulture-internal',
    'world-cup-2026-group-stage-canada-morocco-2026-06-16',
    'World Cup 2026',
    'Canada, Morocco, Nigeria',
    73,
    'A-tier',
    'Group stage',
    'BMO Field, Toronto',
    '2026-06-16T22:00:00Z',
    'Canada',
    'Morocco',
    'drafting',
    'standard',
    'Host nation energy and African football interest.',
    'Home-stage lift against Morocco tournament composure.',
    'Host momentum meets a side comfortable managing emotional matches.',
    '["/match/match-can-mar-2026", "/scorecard"]'::jsonb,
    '[{"label":"Fixture verified","status":"confirmed"},{"label":"Responsible note added","status":"confirmed"}]'::jsonb,
    '18+ only. No guarantees. Football outcomes are uncertain; keep decisions responsible and risk-aware.',
    'editor',
    false
  ),
  (
    'match-par-fra-2026',
    'org-betkulture-internal',
    'world-cup-2026-group-stage-paraguay-france-2026-06-18',
    'World Cup 2026',
    'Paraguay, France, Nigeria',
    69,
    'B-tier',
    'Group stage',
    'SoFi Stadium, Los Angeles',
    '2026-06-18T01:00:00Z',
    'Paraguay',
    'France',
    'atomising',
    'standard',
    'Useful education angle around reputation, resistance, and squad depth.',
    'Paraguay resistance against France depth.',
    'Compact resistance can stretch a contest even when one squad has more layers.',
    '["/match/match-par-fra-2026", "/public-hub"]'::jsonb,
    '[{"label":"Fixture verified","status":"confirmed"},{"label":"Responsible note added","status":"confirmed"}]'::jsonb,
    '18+ only. No guarantees. Treat match coverage as educational context with risk awareness.',
    'atomiser',
    true
  ),
  (
    'match-usa-bel-2026',
    'org-betkulture-internal',
    'world-cup-2026-group-stage-united-states-belgium-2026-06-20',
    'World Cup 2026',
    'United States, Belgium, Nigeria',
    84,
    'A-tier',
    'Group stage',
    'AT&T Stadium, Arlington',
    '2026-06-20T00:00:00Z',
    'United States',
    'Belgium',
    'published',
    'high',
    'Host-nation attention with strong tactical learning value.',
    'Midfield pressure, reset moments, and reading uncertainty.',
    'Energy and experience meet in a match built around pressure management.',
    '["/match/match-usa-bel-2026", "/scorecard"]'::jsonb,
    '[{"label":"Fixture verified","status":"confirmed"},{"label":"Responsible note added","status":"confirmed"}]'::jsonb,
    '18+ only. No guarantees. This public content supports safer football discussion and risk education.',
    'match_detail',
    true
  )
on conflict (id) do update set
  status = excluded.status,
  workflow_step = excluded.workflow_step,
  public_status = excluded.public_status,
  updated_at = now();

insert into public.shepherd_interpretations (
  id,
  match_id,
  outcomes,
  plain_language_read,
  editorial_takeaways,
  responsible_angle_summary,
  is_public
)
values
  (
    'shepherd-match-bra-nor-2026',
    'match-bra-nor-2026',
    '[{"id":"outcome-bra-nor-tempo","label":"Tempo signal","summary":"Signal suggests Brazil control may matter, but Norway transition timing could point to pressure moments.","editorialUse":"Use as cautious tactical context."}]'::jsonb,
    'The signal suggests Brazil can shape longer spells, while the main warning is Norway direct transition quality. Check against team news before final framing.',
    '["Use cautious tempo language.","Name the main warning clearly.","Check against team news before publishing."]'::jsonb,
    '18+ only. No guarantees. This model read supports responsible context and risk education.',
    true
  ),
  (
    'shepherd-match-mex-eng-2026',
    'match-mex-eng-2026',
    '[{"id":"outcome-mex-eng-crowd","label":"Crowd energy","summary":"Signal suggests crowd energy could affect rhythm without settling the result.","editorialUse":"Frame uncertainty and game-state change."}]'::jsonb,
    'Signal suggests atmosphere could matter early. The main warning is that first-match tempo can change quickly, so check against team news.',
    '["Keep uncertainty visible.","Avoid certainty claims.","Use crowd energy as context."]'::jsonb,
    '18+ only. No guarantees. This interpretation is for responsible football context.',
    false
  )
on conflict (id) do update set
  plain_language_read = excluded.plain_language_read,
  responsible_angle_summary = excluded.responsible_angle_summary,
  updated_at = now();

insert into public.articles (
  id,
  organization_id,
  article_code,
  match_id,
  shepherd_id,
  type,
  title,
  meta_description,
  body,
  outline,
  internal_links,
  seo_basics_complete,
  guardrails,
  status,
  responsible_wording,
  workflow_step,
  is_public
)
values
  (
    'article-bra-nor-btg-2026',
    'org-betkulture-internal',
    'brazil-norway-btg-2026',
    'match-bra-nor-2026',
    'shepherd-match-bra-nor-2026',
    'BTG',
    'Brazil vs Norway: BTG context read',
    'Brazil vs Norway context with tempo signals, transition warnings, and uncertainty left visible.',
    'Brazil vs Norway is a context story, not a certainty story. The Shepherd signal suggests Brazil may control longer spells, but the main warning is Norway transition timing. What could change the read: team news, early tempo, and game-state pressure. 18+ only. No guarantees. This is responsible football context and risk education.',
    '["Introduction","Match info","Key battle","Shepherd match angles","What could change the read","Responsible note"]'::jsonb,
    '["/match/match-bra-nor-2026","/scorecard"]'::jsonb,
    true,
    '[]'::jsonb,
    'in_review',
    '18+ only. No guarantees. This article keeps football context responsible and risk-aware.',
    'qa_article',
    false
  ),
  (
    'article-usa-bel-btg-2026',
    'org-betkulture-internal',
    'usa-belgium-btg-2026',
    'match-usa-bel-2026',
    null,
    'BTG',
    'United States vs Belgium: BTG context read',
    'United States vs Belgium context with midfield pressure and reset moments.',
    'United States vs Belgium should be read through pressure management and reset moments. This is not an outcome certainty claim. 18+ only. No guarantees. Keep decisions responsible and risk-aware.',
    '["Introduction","Match info","Key battle","What could change the read","Responsible note"]'::jsonb,
    '["/match/match-usa-bel-2026","/scorecard"]'::jsonb,
    true,
    '[]'::jsonb,
    'published',
    '18+ only. No guarantees. This public article supports safer football discussion and risk education.',
    'match_detail',
    true
  )
on conflict (id) do update set
  status = excluded.status,
  workflow_step = excluded.workflow_step,
  is_public = excluded.is_public,
  updated_at = now();

insert into public.media_assets (
  id,
  organization_id,
  asset_code,
  source_article_id,
  match_id,
  channel,
  format,
  title,
  content,
  preview_text,
  status,
  owner,
  responsible_wording,
  workflow_step,
  is_public
)
values
  (
    'asset-usa-bel-x-thread-2026',
    'org-betkulture-internal',
    'usa-belgium-x-thread-2026',
    'article-usa-bel-btg-2026',
    'match-usa-bel-2026',
    'X',
    'Thread',
    'United States vs Belgium X thread',
    '1/ United States vs Belgium is a match context story, not a certainty story. 2/ Read midfield pressure and reset moments. 3/ Check team news and game state. 4/ 18+ only. No guarantees. Responsible football discussion only.',
    'United States vs Belgium context thread with responsible note.',
    'published',
    'Publishing desk',
    '18+ only. No guarantees. Responsible football discussion only.',
    'assets',
    true
  ),
  (
    'asset-bra-nor-ig-carousel-2026',
    'org-betkulture-internal',
    'brazil-norway-ig-carousel-2026',
    'article-bra-nor-btg-2026',
    'match-bra-nor-2026',
    'Instagram',
    'Carousel',
    'Brazil vs Norway IG carousel',
    'Slide 1: Brazil vs Norway. Slide 2: Tempo context. Slide 3: Transition warning. Slide 4: What could change the read. Slide 5: 18+ only. No guarantees. Responsible football discussion only.',
    'Brazil vs Norway carousel ready for QA.',
    'in_review',
    'Social editor',
    '18+ only. No guarantees. Responsible football discussion only.',
    'qa_asset',
    false
  )
on conflict (id) do update set
  status = excluded.status,
  workflow_step = excluded.workflow_step,
  is_public = excluded.is_public,
  updated_at = now();

insert into public.qa_reviews (
  id,
  organization_id,
  content_type,
  content_id,
  article_id,
  media_asset_id,
  status,
  note,
  guardrail_scan
)
values
  (
    'qa-article-bra-nor-btg-2026',
    'org-betkulture-internal',
    'article',
    'article-bra-nor-btg-2026',
    'article-bra-nor-btg-2026',
    null,
    'open',
    'Review cautious language and responsible note.',
    '{"status":"pass"}'::jsonb
  ),
  (
    'qa-asset-bra-nor-ig-carousel-2026',
    'org-betkulture-internal',
    'asset',
    'asset-bra-nor-ig-carousel-2026',
    null,
    'asset-bra-nor-ig-carousel-2026',
    'open',
    'Check social copy for pressure CTAs.',
    '{"status":"pass"}'::jsonb
  )
on conflict (id) do update set
  status = excluded.status,
  note = excluded.note,
  updated_at = now();

insert into public.publishing_items (
  id,
  organization_id,
  match_id,
  article_id,
  asset_id,
  asset_ids,
  title,
  channel,
  format,
  owner,
  status,
  publish_at,
  scheduled_at,
  qa_approved_by,
  responsible_wording,
  workflow_step
)
values (
  'publish-usa-bel-x-thread-2026',
  'org-betkulture-internal',
  'match-usa-bel-2026',
  'article-usa-bel-btg-2026',
  'asset-usa-bel-x-thread-2026',
  '["asset-usa-bel-x-thread-2026"]'::jsonb,
  'United States vs Belgium X thread',
  'X',
  'Thread',
  'Publishing desk',
  'scheduled',
  '2026-06-20T10:00:00Z',
  '2026-06-20T10:00:00Z',
  'QA reviewer',
  '18+ only. No guarantees. Responsible football discussion only.',
  'assets'
)
on conflict (id) do update set
  status = excluded.status,
  publish_at = excluded.publish_at,
  updated_at = now();

insert into public.scorecard_entries (
  id,
  organization_id,
  match_id,
  article_id,
  btg_article_id,
  fixture,
  btg_status,
  atg_status,
  headline,
  summary,
  key_moments,
  what_held,
  what_failed,
  learning_note,
  status,
  responsible_wording,
  workflow_step,
  is_public
)
values (
  'score-match-usa-bel-2026',
  'org-betkulture-internal',
  'match-usa-bel-2026',
  'article-usa-bel-btg-2026',
  'article-usa-bel-btg-2026',
  'United States vs Belgium',
  'Published',
  'Pending',
  'United States vs Belgium scorecard memory',
  'BTG read is available; ATG review is pending after the match.',
  '["BTG published"]'::jsonb,
  '["Pressure-management angle remains the main learning area to review."]'::jsonb,
  '["ATG evidence is pending until after the match."]'::jsonb,
  'Scorecard is for accountability and learning, not win-rate framing.',
  'published',
  '18+ only. No guarantees. Scorecard memory supports responsible learning and risk education.',
  'scorecard',
  true
)
on conflict (id) do update set
  status = excluded.status,
  is_public = excluded.is_public,
  updated_at = now();
