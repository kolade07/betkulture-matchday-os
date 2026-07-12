# HubSpot Data Model

BetKulture Matchday OS keeps Supabase as the source of truth for match, article, asset, QA, publishing, and scorecard workflow state.

HubSpot is only the CRM, client lifecycle, sales, task, contact, company, ticket, deal, note, and automation layer.

## Object Mapping

### Organization -> HubSpot Company

Property labels and internal names:

- BetKulture Organization ID: `betkulture_org_id`
- Organization Type: `organization_type`
- Target Geography: `target_geo`
- Content Needs: `content_needs`
- Lifecycle Stage: `lifecycle_stage`
- Onboarding Status: `onboarding_status`

Sync when:

- Organization is created
- Organization lifecycle or onboarding state changes
- Client success needs CRM visibility

### Client Contact/User -> HubSpot Contact

Property labels and internal names:

- BetKulture User ID: `betkulture_user_id`
- Role: `role`
- Organization ID: `organization_id`
- Consent Status: `consent_status`
- Preferred Content Type: `preferred_content_type`

Sync when:

- Client contact is added
- Role or consent metadata changes
- Contact needs to be associated to a company or deal

### Sales Opportunity/Pilot -> HubSpot Deal

Property labels and internal names:

- BetKulture Deal Source: `betkulture_deal_source`
- Package Interest: `package_interest`
- Target Tournament: `target_tournament`
- Campaign Volume: `campaign_volume`
- Pilot Status: `pilot_status`
- Expected Start Date: `expected_start_date`

Sync when:

- A pilot or commercial opportunity is created
- Campaign scope, dates, or lifecycle stage changes

### Content Request/Issue -> HubSpot Ticket

Property labels and internal names:

- BetKulture Request ID: `betkulture_request_id`
- Request Type: `request_type`
- Urgency: `urgency`
- Workflow Stage: `workflow_stage`
- Content Due Date: `content_due_date`

Sync when:

- Client content request needs operational follow-up
- Implementation or handoff issue needs CRM visibility

### Optional Custom Objects

If the HubSpot tier supports custom objects, use:

- Matchday Campaign
- Match Record
- Content Asset

Fallback plan:

- Store campaign summaries as notes on companies, deals, tickets, or tasks.
- Store approved asset summaries only, not full draft content by default.

## External ID Strategy

Use stable app IDs:

- Organization: `betkulture_org_id`
- Match: `betkulture_match_id`
- Article: `betkulture_article_id`
- Asset: `betkulture_asset_id`

These prevent duplicate CRM records and allow safe manual sync.

## Associations

- Contact -> Company
- Deal -> Company
- Deal -> Contact
- Ticket -> Company
- Ticket -> Deal when request relates to a campaign
- Task/Note -> Company, Deal, Contact, or Ticket where applicable

## When Not To Sync

Do not sync:

- Raw Shepherd model rows by default
- Full draft content unless a client workflow explicitly needs a summary
- Public-reader behaviour or engagement analytics
- Betting slips, stake data, sportsbook links, booking codes, or wagering data
- ROI/profit claims or performance dashboard data

HubSpot sync failure must not block app workflow. Failed sync attempts are recorded in `hubspot_sync_logs`.
