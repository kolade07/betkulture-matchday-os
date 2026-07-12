"use client";

import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState, PageSkeleton } from "@/components/shared/LoadingStates";
import { LiveResearchPanel } from "@/components/shared/LiveResearchPanel";
import { StatusPill } from "@/components/shared/StatusPill";
import { useMatchRecord } from "@/hooks/useWorkflowIntelligence";
import { getWorkflowRoute } from "@/lib/workflowNavigation";

function Detail({ label, value }: { label: string; value?: string | number }) {
  return (
    <div className="rounded-md border border-stone-200 bg-white/80 p-3">
      <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-stone-950">{value || "-"}</dd>
    </div>
  );
}

export function MatchRecordWorkflow({ matchId }: { matchId: string }) {
  const { error, isHydrated, isLoading, match, refresh, workflowState } = useMatchRecord(matchId);

  if (isLoading || !isHydrated) return <PageSkeleton />;
  if (error) return <ErrorState message={error} onRetry={refresh} />;
  if (!match) {
    return (
      <EmptyState
        description="This match record was not found in local workflow storage."
        primaryAction={{ href: "/dashboard", label: "Back to Dashboard" }}
        secondaryAction={{ href: "/match-intake", label: "Start Match Intake" }}
        title="Match record not found"
      />
    );
  }

  const enrichment = match.aiEnrichment;

  return (
    <div className="space-y-5">
      <section className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <p className="bk-accent-text text-xs font-semibold uppercase tracking-wide">Match Record</p>
            <h2 className="mt-1 text-2xl font-bold text-stone-950">{enrichment.fixture}</h2>
            <p className="mt-2 break-all text-xs text-stone-500">{match.matchId}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusPill tone="blue">{workflowState?.currentStage.replaceAll("_", " ") ?? match.status}</StatusPill>
            <StatusPill tone={enrichment.priorityTier === "S-tier" ? "amber" : "green"}>{enrichment.priorityTier}</StatusPill>
            <StatusPill tone="stone">{enrichment.priorityScore}/100</StatusPill>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <a className="bk-btn bk-btn-md text-sm" href={`/match-intake?matchId=${encodeURIComponent(match.matchId)}`}>Edit Record</a>
          <a className="bk-btn bk-btn-md text-sm" href={getWorkflowRoute(match.matchId, "shepherd")}>Open Shepherd Step</a>
          {match.shepherdData ? <a className="bk-btn bk-btn-md text-sm" href={getWorkflowRoute(match.matchId, "article")}>Create Article</a> : null}
          <a className="rounded-md border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-900 transition hover:border-orange-300 hover:bg-orange-50" href={getWorkflowRoute(match.matchId, "report")}>Open Report</a>
          <a className="rounded-md border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-900 transition hover:border-orange-300 hover:bg-orange-50" href={getWorkflowRoute(match.matchId, "publishing")}>Open Publishing</a>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="space-y-5">
          <div className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
            <h3 className="text-base font-semibold text-stone-950">Saved Intake Data</h3>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Detail label="Tournament" value={match.userInput.tournament} />
              <Detail label="Round" value={match.userInput.round} />
              <Detail label="Date" value={match.userInput.matchDate} />
              <Detail label="Kickoff" value={match.userInput.kickoffTime} />
              <Detail label="Venue" value={match.userInput.venue} />
              <Detail label="Target geo" value={match.userInput.targetGeo} />
              <Detail label="Team A" value={match.userInput.teamA} />
              <Detail label="Team B" value={match.userInput.teamB} />
              <Detail label="Status" value={match.status.replaceAll("_", " ")} />
              <Detail label="Created" value={new Date(match.createdAt).toLocaleString()} />
              <Detail label="Updated" value={new Date(match.updatedAt).toLocaleString()} />
            </dl>
          </div>

          <div className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
            <h3 className="text-base font-semibold text-stone-950">AI Enrichment</h3>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {[
                ["Content angle", enrichment.contentAngle],
                ["Audience demand", enrichment.audienceDemand],
                ["African/Nigerian relevance", enrichment.africanNigerianRelevance],
                ["Key battle", enrichment.keyBattle],
                ["Betting IQ concept", enrichment.bettingIqConcept],
                ["SEO opportunity", enrichment.seoOpportunity],
                ["Social angle", enrichment.socialAngle],
                ["Community angle", enrichment.communityAngle],
                ["Design brief direction", enrichment.designBriefDirection],
              ].map(([label, value]) => (
                <div className="rounded-md border border-stone-200 bg-stone-50 p-4" key={label}>
                  <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{label}</p>
                  <p className="mt-2 text-sm leading-6 text-stone-700">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="space-y-5">
          <LiveResearchPanel
            autoRun
            matchRecord={match}
            purpose="report"
            title="Live Source Checks"
          />

          <section className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
            <h3 className="text-base font-semibold text-stone-950">Workflow Intelligence</h3>
            <p className="mt-2 text-sm text-stone-600">Readiness score: {workflowState?.readinessScore ?? 0}/100</p>
            <div className="mt-4 space-y-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Missing steps</p>
                <p className="mt-1 text-sm text-stone-700">{workflowState?.missingSteps.join(", ") || "No major gaps detected."}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Next action</p>
                <a className="mt-1 inline-flex text-sm font-bold text-orange-700" href={workflowState?.nextBestRoute ?? getWorkflowRoute(match.matchId, "shepherd")}>{workflowState?.nextBestAction ?? "Shepherd"}</a>
              </div>
              {workflowState?.warnings.map((warning) => (
                <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800" key={warning}>{warning}</p>
              ))}
            </div>
          </section>

          <section className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
            <h3 className="text-base font-semibold text-stone-950">Links & Source Checks</h3>
            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Internal links</p>
                <ul className="mt-2 space-y-2 text-sm text-stone-700">
                  {enrichment.internalLinkTargets.map((link) => (
                    <li key={link.url}><span className="font-semibold">{link.label}</span> · {link.url}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Source checks</p>
                <ul className="mt-2 space-y-2 text-sm text-stone-700">
                  {enrichment.requiredSourceChecks.map((check) => <li key={check}>{check}</li>)}
                </ul>
              </div>
            </div>
          </section>
        </aside>
      </section>
    </div>
  );
}
