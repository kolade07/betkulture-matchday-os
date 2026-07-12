export const hubspotPropertyMapping = {
  company: {
    betkulture_org_id: "Single-line text",
    content_needs: "Multi-line text",
    lifecycle_stage: "Single-line text",
    onboarding_status: "Single-line text",
    organization_type: "Single-line text",
    target_geo: "Single-line text",
  },
  contact: {
    betkulture_user_id: "Single-line text",
    consent_status: "Single-line text",
    organization_id: "Single-line text",
    preferred_content_type: "Single-line text",
    role: "Single-line text",
  },
  deal: {
    betkulture_deal_source: "Single-line text",
    campaign_volume: "Number",
    expected_start_date: "Date",
    package_interest: "Single-line text",
    pilot_status: "Single-line text",
    target_tournament: "Single-line text",
  },
  ticket: {
    betkulture_request_id: "Single-line text",
    content_due_date: "Date",
    request_type: "Single-line text",
    urgency: "Single-line text",
    workflow_stage: "Single-line text",
  },
} as const;

export const safeExternalIds = {
  article: "betkulture_article_id",
  asset: "betkulture_asset_id",
  match: "betkulture_match_id",
  organization: "betkulture_org_id",
} as const;
