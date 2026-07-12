PRD: BetKulture Matchday OS MVP
1. Product name
BetKulture Matchday OS
2. Product type
A matchday content production system for iGaming operators, affiliates, and internal BetKulture teams.
It helps teams turn one structured football match record into:
BTG article
ATG article
X thread
Instagram carousel copy
TikTok/Reels script
Facebook post
WhatsApp/Telegram teaser
Graphic brief
QA checklist
Publishing schedule
Public match page
3. Core truth
African iGaming will reward the companies that turn betting attention into trusted local context.
This MVP turns that truth into a practical workflow.
Nigerian and African football audiences already gather around match windows, group chats, social posts, fixtures, odds conversations, and post-match reactions. BetKulture Matchday OS helps operators and affiliates serve that behaviour with clearer, safer, localised match context, not reckless prediction hype.
4. Product positioning
For operators
Create responsible matchday campaigns from one approved match article.
For affiliates
Turn priority fixtures into SEO-ready articles and social assets faster.
For public users
Understand the match before kickoff. Learn from the review after full-time.
5. MVP product promise
One approved match article becomes a full, reviewable media asset pack.
The system is not a gambling assistant. It is not an odds tool. It is not a betslip optimiser.
It is a content workflow product.

6. MVP scope
Admin MVP pages
1. Dashboard
2. Match Intake
3. Shepherd Interpretation
4. Article Editor
5. Social Atomiser
6. QA Review
7. Publishing Queue
8. Asset Library
Public MVP pages
9. Public Hub
10. Match Detail
11. Scorecard
For the first coded prototype, the public pages can be lighter than the admin pages.

7. Removed from MVP
Remove methodology pages
No separate:
Methodology page
Methodology card
Methodology sidebar item
Methodology CTA
View methodology links
A tiny “How the loop works” explainer can remain on the Public Hub, but it must not become a separate page.
Use this instead:
BTG read → Match happens → ATG review → Scorecard memory
Remove performance monitoring
No:
Reports page
Performance dashboard
Total views
Social engagement
Conversion rate
Top-performing asset leaderboard
Export performance report
GA4 dashboard
HubSpot dashboard
Best posting windows
Predicted reach
Engagement forecasting
You may keep operational workflow counts, because they help production:
Fixtures today
Articles in draft
Assets in QA
Ready to schedule
ATG reviews pending
Assets generated
Assets approved
These are not performance metrics. They are production status indicators.

8. Core workflow
Match Intake
↓
Shepherd Interpretation
↓
Article Editor
↓
QA Review
↓
Social Atomiser
↓
QA Review
↓
Publishing Queue
↓
Asset Library
↓
Public Hub / Match Detail
↓
Scorecard
The product should always make it clear that BTG and ATG are separate.
BTG = before-kickoff context
ATG = post-match review and accountability

9. Product principles
9.1 Context over prediction
Allowed language:
match context
risk signal
game-state warning
editorial angle
model read
what could change the read
post-match learning
scorecard memory
Avoid:
sure win
guaranteed
fixed match
banker
must bet
stake big
risk-free
easy money
cannot lose
100% win
book this code
bet now
9.2 One source object, many outputs
The approved article is the source object.
BTG article or ATG article
↓
Social Atomiser
↓
Thread, carousel, script, caption, teaser, graphic brief
9.3 QA before publishing
Nothing should move to publishing until it passes review.
QA checks:
Certainty language
Responsible note
Internal links
Factual gaps
SEO structure
Readability
Brand tone
No pressure CTA
BTG/ATG separation
9.4 Public trust loop
The public product should show:
Before The Game
After The Game
What held
What failed
What we learned
This is the trust moat.

10. User stories
Operator content manager
As an operator content manager, I want to turn a priority match into a full campaign pack so my team can publish across blog, social, and community without starting from scratch.
Acceptance criteria:
Can create match record
Can draft article
Can generate social assets
Can review assets
Can schedule approved assets
Can store outputs for reuse
Affiliate editor
As an affiliate editor, I want SEO-ready football content that can be repurposed into social assets so I can move faster during tournaments.
Acceptance criteria:
Can create BTG/ATG article
Can add internal links
Can generate meta description
Can generate threads/carousels/captions
Can send assets to QA
BetKulture editor
As an internal editor, I want risky language flagged so we do not publish reckless or overconfident content.
Acceptance criteria:
Can scan article
Can see flagged phrases
Can request revision
Can approve content
Can leave notes
Public reader
As a public reader, I want curated match context before kickoff and a post-match review after full-time.
Acceptance criteria:
Can see curated matches
Can open match detail
Can read BTG summary
Can read ATG review
Can see scorecard result
Can see responsible-use note

11. Page-by-page requirements
Page 1: Dashboard
Purpose
Show what needs to be produced today.
Main question
What needs attention before kickoff?
Required modules
KPI strip
Today’s Fixtures
Priority Matches
Production Blockers
Recent Activity
KPI strip
Use only production metrics:
Fixtures Today
Articles in Draft
Assets in QA
Ready to Schedule
ATG Reviews Pending
Do not include
views
engagement
conversion
performance snapshot
charts
reports links
Primary action
New Match Intake

Page 2: Match Intake
Purpose
Create a structured match record that feeds the entire workflow.
Main question
What match are we creating content for?
Required fields
Fixture
Tournament
Round
Kickoff time
Venue
Target geo
Priority score
Priority tier
Audience relevance
Primary content angle
Key narrative/hook
Internal links
Source checks
Responsible note
Operator proof note
Required source-check pills
Fixture verified
Kickoff verified
Venue verified
Team news pending
Responsible note added
No certainty language
Right panel
Intake checklist
Match record preview
Next workflow step
Acceptance criteria
Cannot save without fixture
Cannot save without kickoff
Cannot save without target geo
Cannot save without responsible note
Generates match_id
Creates workflow item

Page 3: Shepherd Interpretation
Purpose
Turn Shepherd/model input into readable editorial match angles.
Main question
What does the signal suggest without pretending certainty?
Required modules
Model data table
Plain-language interpretation
Editorial takeaways
Responsible angle summary
Use in Article button
Upload CSV button
Model table fields
Outcome
Event Outcome %
Market View %
Value Gap %
Chance
Strength
Required language style
Use:
The signal suggests...
The main warning is...
This could point to...
This should be checked against team news...
Do not use:
This will happen
Guaranteed
Locked
Banker
Acceptance criteria
Can view model outcomes
Can generate editorial takeaways
Can send interpretation into Article Editor
Includes responsible note

Page 4: Article Editor
Purpose
Write the master BTG or ATG article.
Main question
Is the article structured, useful, and safe enough to become the source object?
Required editor toolbar
Heading dropdown
H1
H2
H3
Bold
Italic
Underline
Bullet list
Numbered list
Quote
Internal link
External link
Table
Divider
Image/media placeholder
CTA block
AI writing assistant
Undo
Redo
Required article structure for BTG
Meta description
H1
Short introduction
Match Info table
Pre-Match Summary
Key Battle
Shepherd Match Angles
BetKulture Top Picks as educational market angles
What Could Change The Read?
Betting IQ Lesson
Responsible Note
Required article structure for ATG
Meta description
H1
Short introduction
Final Score
Match Review
What Held
What Failed
Picks/Angles Review
Scorecard Lesson
Responsible Note
Right rail checks
No certainty language
Responsible note included
Risk explained
No pressure CTA
Internal links added
SEO basics complete
BTG/ATG separation
Acceptance criteria
Can save draft
Can preview article
Can send to QA
Can show guardrail status
Can show article outline

Page 5: Social Atomiser
Purpose
Turn one approved article into multiple media assets.
Main question
What campaign assets can this approved article become?
Source options
BTG article
ATG article
Betting IQ explainer
Operator proof article
Output formats
X thread
Instagram carousel copy
TikTok/Reels script
Facebook post
WhatsApp/Telegram teaser
Social caption pack
Graphic brief
Layout
Left: source article + output settings
Center: editable generated asset
Right: live preview + guardrails
Bottom: actions
Controls
Article type: BTG / ATG
Channel chips
Format toggles
Voice/tone
Rewrite
Shorten
Localise
Add CTA
Add responsible note
Generate variants
Preview all
Send to QA
Generate asset pack
Acceptance criteria
Can select approved source article
Can choose channels
Can generate at least 5 asset formats
Can edit generated output
Can send assets to QA
Generated assets inherit guardrails

Page 6: QA Review
Purpose
Approve or revise articles and assets before publishing.
Main question
Is this safe, useful, accurate, and ready?
Layout
Left: review queue
Center: selected content preview
Right: QA checklist
Bottom: review actions
Queue filters
Articles
Social assets
BTG
ATG
Needs review
Checklist
Certainty Language
Responsible Note
Internal Links
Factual Gaps
SEO Structure
Readability
Brand Tone
No Pressure CTA
BTG/ATG Separation
Actions
Comment
Request Revision
Approve
Approve & Send to Publishing Queue
Acceptance criteria
Can approve content
Can request revision
Can leave reviewer notes
Can flag unsafe language
Approved assets become available in Publishing Queue

Page 7: Publishing Queue
Purpose
Schedule approved assets.
Main question
What approved content goes live, where, and when?
Required filters
Channel
Date
Status
Owner
Required tabs
Today
Tomorrow
This Week
Queue item fields
Time
Asset title
Format
Channel
Owner
Status
Right rail
Keep only:
Queue Summary
Needs QA
Ready to Schedule
Community Handoff
Remove from this page
Best posting windows
Channel readiness
Link tracking readiness
Engagement prediction
Performance notes
Acceptance criteria
Can view approved assets
Can assign owner
Can schedule asset
Can mark asset as scheduled
Can show community handoff items

Page 8: Asset Library
Purpose
Store all generated assets and link each one to its source article.
Main question
What assets have we created and what can we reuse?
Filters
Match
Channel
Status
Format
Source Type
Table columns
Asset
Source Article
Channel
Format
Status
Editor
Updated
Right panel
Selected asset preview
Metadata
Linked source article
Edit in Social Atomiser
Duplicate
Export
Open Source Article
Remove from this page
views
engagement
performance rank
top asset labels
Acceptance criteria
Generated assets are stored
Every asset links to source article
Every asset has status
Every asset can be edited, duplicated, exported, or opened from source

Page 9: Public Hub
Purpose
Show curated match context to public readers.
Main question
What matches are worth understanding today?
Public navigation
Public Hub
Match Slate
Scorecard
Required modules
Hero
Featured Match
Match Slate
How the loop works
Scorecard Preview
Responsible-use note
Hero headline
Match context with uncertainty left visible.
How the loop works
Use one compact non-clickable strip:
BTG read → Match happens → ATG review → Scorecard memory
Public Hub operational stats
Use trust-loop stats only:
Matches covered
BTG reads available
ATG reviews completed
Scorecard updated
Do not include:
total views
QA pass rate
engagement
traffic
conversion

Page 10: Match Detail
Purpose
Show one match’s BTG and ATG content.
Main question
What is the match context before kickoff, and what did we learn after?
Required modules
Fixture header
BTG tab
ATG tab
Shepherd Match Angles summary
Key Battle
What Could Change The Read?
Scorecard status
Responsible note
Acceptance criteria
Can view BTG before kickoff
Can view ATG after full-time
BTG and ATG are clearly separate
Responsible note visible

Page 11: Scorecard
Purpose
Show accountability without becoming a performance dashboard.
Main question
What did the read learn from the result?
Required modules
Match list
BTG status
ATG status
What held
What failed
Learning note
Avoid
win-rate flexing
profit claims
ROI claims
gambling-result hype

12. Data model
Match
export type MatchStatus =
  | "intake"
  | "interpreting"
  | "drafting"
  | "qa"
  | "atomising"
  | "scheduled"
  | "published"
  | "reviewed";

export type PriorityTier = "S-tier" | "A-tier" | "B-tier";

export type MatchRecord = {
  id: string;
  fixture: string;
  teamA: string;
  teamB: string;
  tournament: string;
  round: string;
  kickoff: string;
  venue: string;
  targetGeo: string;
  priorityScore: number;
  priorityTier: PriorityTier;
  status: MatchStatus;
  audienceRelevance: string;
  contentAngle: string;
  keyNarrative: string;
  internalLinks: string[];
  sourceChecks: SourceCheck[];
  responsibleNote: string;
  operatorProofNote?: string;
  createdAt: string;
  updatedAt: string;
};

export type SourceCheck = {
  label: string;
  status: "pending" | "confirmed" | "not_required";
};
Shepherd interpretation
export type ChanceLabel = "Low" | "Medium" | "High";

export type ShepherdOutcome = {
  label: string;
  eventOutcomePercent: number;
  marketViewPercent: number;
  valueGapPercent: number;
  chance: ChanceLabel;
  strength: number;
};

export type ShepherdInterpretation = {
  id: string;
  matchId: string;
  outcomes: ShepherdOutcome[];
  plainLanguageRead: string;
  editorialTakeaways: string[];
  responsibleAngleSummary: string;
  createdAt: string;
};
Article
export type ArticleType = "BTG" | "ATG" | "BettingIQ" | "OperatorProof";

export type ArticleStatus =
  | "draft"
  | "in_review"
  | "approved"
  | "published"
  | "needs_revision";

export type Article = {
  id: string;
  matchId: string;
  type: ArticleType;
  title: string;
  metaDescription: string;
  body: string;
  outline: string[];
  internalLinks: string[];
  seoBasicsComplete: boolean;
  guardrails: GuardrailCheck[];
  status: ArticleStatus;
  createdAt: string;
  updatedAt: string;
};
Media asset
export type Channel =
  | "X"
  | "Instagram"
  | "TikTok"
  | "Facebook"
  | "WhatsApp"
  | "Telegram"
  | "Blog";

export type AssetFormat =
  | "Thread"
  | "Carousel"
  | "VideoScript"
  | "Caption"
  | "GraphicBrief"
  | "CommunityTeaser"
  | "BlogPost";

export type AssetStatus =
  | "draft"
  | "in_review"
  | "approved"
  | "scheduled"
  | "published"
  | "needs_revision";

export type MediaAsset = {
  id: string;
  sourceArticleId: string;
  matchId: string;
  channel: Channel;
  format: AssetFormat;
  title: string;
  content: string;
  previewText?: string;
  status: AssetStatus;
  owner?: string;
  scheduledAt?: string;
  createdAt: string;
  updatedAt: string;
};
QA check
export type GuardrailStatus = "pass" | "warning" | "fail";

export type GuardrailCheck = {
  id: string;
  label: string;
  status: GuardrailStatus;
  note: string;
};
Publishing item
export type PublishingItem = {
  id: string;
  assetId: string;
  matchId: string;
  title: string;
  channel: Channel;
  format: AssetFormat;
  owner: string;
  scheduledAt: string;
  status: "ready" | "needs_qa" | "scheduled" | "published";
};
Scorecard entry
export type ScorecardEntry = {
  id: string;
  matchId: string;
  fixture: string;
  btgStatus: "published" | "not_published";
  atgStatus: "pending" | "published";
  whatHeld: string[];
  whatFailed: string[];
  learningNote: string;
  responsibleNote: string;
};

13. Guardrails logic
Create:
/lib/guardrails.ts
export const blockedPhrases = [
  "sure win",
  "guaranteed",
  "fixed match",
  "banker",
  "must bet",
  "stake big",
  "risk-free",
  "easy money",
  "lock",
  "cannot lose",
  "100% win",
  "book this code",
  "bet now"
];

export const pressureCtas = [
  "hurry and bet",
  "bet immediately",
  "stake now",
  "do not miss this",
  "cash out big",
  "print money"
];

export const requiredResponsibleSignals = [
  "18+",
  "No guarantees",
  "risk",
  "responsible"
];

export function scanContent(text: string) {
  const lower = text.toLowerCase();

  const blocked = blockedPhrases.filter((phrase) =>
    lower.includes(phrase.toLowerCase())
  );

  const pressure = pressureCtas.filter((phrase) =>
    lower.includes(phrase.toLowerCase())
  );

  const missingResponsibleSignals = requiredResponsibleSignals.filter(
    (signal) => !lower.includes(signal.toLowerCase())
  );

  return {
    blocked,
    pressure,
    missingResponsibleSignals,
    passes:
      blocked.length === 0 &&
      pressure.length === 0 &&
      missingResponsibleSignals.length === 0
  };
}

14. Content knowledge base
Create:
/docs/CONTENT_KB.md
/data/templates/
Written SEO content templates
BTG Preview
ATG Review
Betting IQ Explainer
Operator Proof Recap
Each template should define:
purpose
word count
required headings
tone
internal links
source checks
responsible note
banned language
example output
Social Atomiser templates
X Thread
Instagram Carousel
TikTok/Reels Script
Facebook Post
WhatsApp/Telegram Teaser
Caption Pack
Graphic Brief
Each template should define:
platform
format structure
recommended length
tone
CTA style
visual notes
responsible language
banned phrases
Graphic brief templates
BTG Match Angle Card
ATG Scorecard Card
Picks Education Card
Community Flyer
Operator Proof Graphic
Each template should define:
canvas size
headline
supporting copy
layout direction
colour mode
icon direction
image direction
alt text
Canva/Figma prompt
do-not-use list

15. UI system
Create:
/docs/UI_SYSTEM.md
Design principles
Clean white base
Deep green accent
Mint active states
Soft purple for ATG/accountability
Thin borders
Rounded cards
Large spacing
Minimal panels
Desktop-first admin UI
Mobile-friendly public hub
Avoid
casino styling
cash graphics
odds-board visuals
betslip UI
jackpot colours
flashy urgency
cluttered dashboards
too many cards
Page rule
Every page must answer one question:
Dashboard: What needs production attention today?
Match Intake: What match are we creating?
Shepherd Interpretation: What does the signal suggest?
Article Editor: Is the source article ready?
Social Atomiser: What assets can this article become?
QA Review: Is this safe and ready?
Publishing Queue: What goes live when?
Asset Library: What can we reuse?
Public Hub: What matches are worth understanding?
Scorecard: What did we learn?

16. Recommended stack
Use:
Next.js
TypeScript
Tailwind CSS
Local JSON seed data first
Supabase later
Vercel later
Vitest or Playwright later
Codex can be used in the IDE, CLI, desktop app, or cloud environment. OpenAI’s Codex documentation describes Codex as a coding agent that can read, edit, and run code, and the CLI can run locally from your terminal in a selected directory. The quickstart also points users to the Codex IDE extension, while the authentication docs say Codex can sign in through ChatGPT or an API key depending on the surface.

17. Repo structure
betkulture-matchday-os/
  app/
    page.tsx
    public-hub/
      page.tsx
    match/
      [matchId]/
        page.tsx
    match-intake/
      page.tsx
    shepherd/
      page.tsx
    editor/
      page.tsx
    atomiser/
      page.tsx
    qa/
      page.tsx
    publishing/
      page.tsx
    assets/
      page.tsx
    scorecard/
      page.tsx

  components/
    layout/
      AdminShell.tsx
      PublicShell.tsx
      AdminSidebar.tsx
      PublicSidebar.tsx
      TopBar.tsx
      PageHeader.tsx
    shared/
      StatusPill.tsx
      ResponsibleFooter.tsx
      EmptyState.tsx
      Card.tsx
      Button.tsx
    dashboard/
      ProductionKpis.tsx
      TodayFixtures.tsx
      PriorityMatches.tsx
      ProductionBlockers.tsx
      RecentActivity.tsx
    intake/
      MatchIntakeForm.tsx
      IntakeChecklist.tsx
      MatchPreviewCard.tsx
    shepherd/
      ModelTable.tsx
      InterpretationPanel.tsx
      EditorialTakeaways.tsx
    editor/
      RichTextToolbar.tsx
      ArticleOutline.tsx
      ArticleCanvas.tsx
      InternalLinksPanel.tsx
      GuardrailsPanel.tsx
    atomiser/
      SourceArticlePanel.tsx
      AssetComposer.tsx
      LivePreview.tsx
      OutputSummary.tsx
    qa/
      ReviewQueue.tsx
      ReviewDocument.tsx
      QaChecklist.tsx
    publishing/
      PublishFilters.tsx
      QueueList.tsx
      QueueSummary.tsx
    assets/
      AssetFilters.tsx
      AssetTable.tsx
      AssetDetailPanel.tsx
    public/
      PublicHero.tsx
      FeaturedMatch.tsx
      MatchSlate.tsx
      LoopExplainer.tsx
      ScorecardPreview.tsx
      MatchDetail.tsx
    scorecard/
      ScorecardList.tsx
      ScorecardEntryCard.tsx

  data/
    matches.json
    shepherd.json
    articles.json
    assets.json
    publishing.json
    scorecard.json
    templates/
      articleTemplates.json
      atomiserTemplates.json
      guardrailRules.json

  lib/
    types.ts
    guardrails.ts
    atomise.ts
    validators.ts
    formatters.ts
    workflow.ts

  docs/
    PRD.md
    AGENTS.md
    CONTENT_KB.md
    UI_SYSTEM.md

18. Automations inside the MVP
These are product automations, not external background automations yet.
Automation 1: Match Intake saved
Trigger:
Save & Continue
Action:
Create match record
Generate match_id
Create workflow status: interpreting
Create placeholder BTG article
Automation 2: Shepherd Interpretation used
Trigger:
Use in Article
Action:
Attach interpretation to article draft
Add editorial takeaways
Suggest key battle
Suggest responsible angle summary
Automation 3: Article sent to QA
Trigger:
Send to QA
Action:
Run guardrail scan
Create QA queue item
Set article status to in_review
Automation 4: Article approved
Trigger:
Approve Article
Action:
Set article status to approved
Unlock Social Atomiser
Automation 5: Asset pack generated
Trigger:
Generate Asset Pack
Action:
Create media assets
Run guardrail scan on each
Save to Asset Library
Set assets to draft or in_review
Automation 6: Asset approved
Trigger:
Approve Asset
Action:
Move asset to Publishing Queue
Set status to ready
Automation 7: Asset scheduled
Trigger:
Schedule asset
Action:
Set publishing status to scheduled
Show in queue
Automation 8: ATG completed
Trigger:
ATG article approved
Action:
Update Scorecard entry
Add what held / what failed / learning note
Show on Public Match Detail

