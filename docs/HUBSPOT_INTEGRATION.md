# HubSpot Integration

BetKulture Matchday OS keeps the application database as the source of truth for match, article, asset, QA, publishing, and scorecard workflow state.

HubSpot is used only for CRM and client/commercial workflows:

- Companies and contacts for client lifecycle management
- Tasks for sales, success, and handoff follow-up
- Automation triggers around client workflows
- Sync event logs for auditability

HubSpot must not store or drive betting execution, betslips, stake recommendations, sportsbook links, booking codes, ROI/profit tracking, engagement analytics, reports, or methodology pages.

## Environment

Required for backend workflow persistence:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Required for protected write APIs:

- `BETKULTURE_API_SECRET`

Required for HubSpot:

- `HUBSPOT_PRIVATE_APP_TOKEN`
- `HUBSPOT_WEBHOOK_SECRET`
- `HUBSPOT_PORTAL_ID`

## API Surface

Workflow collections:

- `GET /api/matches`
- `POST /api/matches`
- `GET /api/matches/:id`
- `PATCH /api/matches/:id`
- `DELETE /api/matches/:id`

The same collection pattern exists for:

- `/api/articles`
- `/api/assets`
- `/api/publishing`
- `/api/scorecard`
- `/api/shepherd`

Workflow transitions:

- `POST /api/workflow/transition`

Supported transition events:

- `match_intake_saved`
- `shepherd_used`
- `article_sent_to_qa`
- `article_approved`
- `asset_pack_generated`
- `asset_approved`
- `asset_scheduled`
- `atg_article_approved`

Storage:

- `POST /api/storage/sign-upload`
- `POST /api/storage/sign-download`

QA review records:

- `GET /api/qa-reviews`
- `POST /api/qa-reviews`
- `GET /api/qa-reviews/:id`
- `PATCH /api/qa-reviews/:id`
- `DELETE /api/qa-reviews/:id`

HubSpot:

- `POST /api/hubspot/sync`
- `POST /api/hubspot/webhook`

## Data Ownership

Supabase owns:

- Match Intake
- Shepherd Interpretation
- Article Editor
- Social Atomiser assets
- QA Review
- Publishing Queue
- Asset Library
- Public Hub data
- Match Detail data
- Scorecard memory

HubSpot owns:

- CRM companies
- CRM contacts
- Commercial tasks
- Client lifecycle automation

`crm_links` maps BetKulture records to HubSpot objects. `hubspot_sync_events` records inbound and outbound sync attempts.

## Responsible Content Boundary

All workflow APIs run content safety checks before saving public or production content. Certainty language, pressure CTAs, missing responsible wording, betting execution flows, and sportsbook-style prompts must be rejected before approval or publishing.
