"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ProductionKpis } from "@/components/dashboard/ProductionKpis";
import { AppIcon } from "@/components/icons/AppIcon";
import { StadiumEmptyStateIllustration } from "@/components/illustrations/ReferenceAccents";
import { StatusPill } from "@/components/shared/StatusPill";
import { AppDialog } from "@/components/shared/AppDialog";
import { ErrorState, PageSkeleton } from "@/components/shared/LoadingStates";
import type { MatchRecord } from "@/lib/masterWorkflow";
import { formatTeamName } from "@/lib/formatting";
import { getMatchNextAction } from "@/hooks/useMatchNextAction";
import { useMatchesCreated } from "@/hooks/useMatchesCreated";
import { getWorkflowRoute } from "@/lib/workflowNavigation";

const workflowSteps = [
  {
    step: "Match Intake",
    what: "Start here and give the OS the fixture facts it needs to stop guessing and start building.",
  },
  {
    step: "Shepherd Interpretation",
    what: "Drop in the model data and let the system turn numbers into matchday meaning.",
  },
  {
    step: "Article Brief",
    what: "This is where the content skeleton gets muscles, keywords, angles, and editorial direction.",
  },
  {
    step: "Article Editor",
    what: "Polish the draft until it sounds like a sharp football brain, not a spreadsheet in boots.",
  },
  {
    step: "Social Atomiser",
    what: "Turn one article into platform-ready posts without flattening the match story.",
  },
  {
    step: "QA Review",
    what: "Catch risky wording, weak context, and sleepy copy before it goes public.",
  },
  {
    step: "Publishing",
    what: "Line up approved assets with timing, status, and channel discipline.",
  },
  {
    step: "Reports",
    what: "See what the workflow produced without pretending production metrics are revenue.",
  },
];

function fixtureFor(record: MatchRecord) {
  return `${formatTeamName(record.userInput.teamA)} vs ${formatTeamName(record.userInput.teamB)}`;
}

export function DashboardWorkspace() {
  const router = useRouter();
  const { error, isHydrated, isLoading, records, refresh } = useMatchesCreated();
  const [guideOpen, setGuideOpen] = useState(false);
  const [openStep, setOpenStep] = useState(0);

  if (isLoading || !isHydrated) return <PageSkeleton />;
  if (error) return <ErrorState message={error} onRetry={refresh} />;

  const kpis = [
    {
      label: "Active Matches" as const,
      icon: "dashboard" as const,
      value: records.filter((record) => !["reported"].includes(record.status)).length,
    },
    {
      label: "BTG Drafts Waiting" as const,
      icon: "article" as const,
      value: records.filter((record) => record.articleDraft && !record.editedArticle).length,
    },
    {
      label: "Assets in QA" as const,
      icon: "qa" as const,
      value: records.reduce(
        (sum, record) =>
          sum +
          (record.socialAssets ?? []).filter((asset) => ["unchecked", "needs_revision"].includes(asset.qaStatus)).length,
        0,
      ),
    },
    {
      label: "ATG Reviews Pending" as const,
      icon: "reports" as const,
      value: records.filter((record) => (record.articleDraft || record.editedArticle) && !record.report && ["scheduled", "published"].includes(record.status)).length,
    },
  ];

  return (
    <div className="relative space-y-5">
      <div className="relative z-[1] space-y-5">
      <ProductionKpis items={kpis} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
      {records.length === 0 ? (
        <section className="bk-panel relative min-h-[28rem] overflow-hidden rounded-lg border border-stone-200 bg-white p-7 text-center shadow-sm">
          <StadiumEmptyStateIllustration className="pointer-events-none absolute inset-x-0 bottom-0 h-full w-full opacity-90" />
          <div className="relative mx-auto mt-8 max-w-md">
            <StadiumEmptyStateIllustration className="mx-auto h-44 w-full" />
          </div>
          <h2 className="relative mt-3 text-3xl font-serif font-bold text-stone-950">No match records yet</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-sm leading-6 text-stone-600">
            Create a factual match intake to start the workflow. The Dashboard no longer depends on hard-coded fixtures.
          </p>
          <div className="relative mt-7 flex flex-wrap items-center justify-center gap-3">
            <a className="bk-btn bk-btn-md text-sm" href="/match-intake">+ Start Intake</a>
            <button className="rounded-md border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-950 transition hover:border-orange-300 hover:bg-orange-50" onClick={() => setGuideOpen(true)} type="button">
              View Workflow Guide
            </button>
          </div>
        </section>
      ) : (
        <section className="bk-panel rounded-lg border border-stone-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-stone-200 px-5 py-4">
            <div>
              <h2 className="text-xl font-semibold text-stone-950">Matches Created</h2>
            </div>
          </div>
          <div className="divide-y divide-stone-200">
            {records.map((record) => {
              const fixture = fixtureFor(record);
              const reportRoute = getWorkflowRoute(record.matchId, "report");
              const recordRoute = getWorkflowRoute(record.matchId, "matchRecord");
              return (
                <article
                  aria-label={`Open report for ${fixture}`}
                  className="bk-lift flex cursor-pointer flex-col gap-3 px-5 py-4 transition hover:bg-orange-50/60 focus:outline-none focus:ring-2 focus:ring-orange-200 sm:flex-row sm:items-center sm:justify-between"
                  key={record.matchId}
                  onClick={() => router.push(reportRoute)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      router.push(reportRoute);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-stone-950">{fixture}</p>
                    <p className="mt-1 text-xs text-stone-600">
                      {record.userInput.tournament} · {record.userInput.round} · {record.userInput.matchDate} · {record.userInput.kickoffTime}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <a
                      aria-label={`View match record for ${fixture}`}
                      className="whitespace-nowrap rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-semibold text-stone-700 transition hover:border-orange-300 hover:text-orange-700"
                      href={recordRoute}
                      onClick={(event) => event.stopPropagation()}
                      onKeyDown={(event) => event.stopPropagation()}
                    >
                      View Record
                    </a>
                    <button
                      className="cursor-default border-0 bg-transparent p-0"
                      onClick={(event) => event.stopPropagation()}
                      onKeyDown={(event) => event.stopPropagation()}
                      title={`Priority score: ${record.aiEnrichment.priorityScore}/100`}
                      type="button"
                    >
                      <StatusPill tone={record.aiEnrichment.priorityTier === "S-tier" ? "amber" : record.aiEnrichment.priorityTier === "A-tier" ? "green" : "stone"}>{record.aiEnrichment.priorityTier}</StatusPill>
                    </button>
                    {(() => {
                      const nextAction = getMatchNextAction(record);
                      return (
                        <a
                          className="whitespace-nowrap rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700 transition hover:bg-orange-100"
                          href={nextAction.route}
                          onClick={(event) => event.stopPropagation()}
                          onKeyDown={(event) => event.stopPropagation()}
                          title={nextAction.statusReason}
                        >
                          {nextAction.label}
                        </a>
                      );
                    })()}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

        <button className="bk-panel flex min-h-52 flex-col justify-between rounded-lg border border-stone-200 bg-white p-5 text-left shadow-sm transition hover:border-orange-300 hover:shadow-lg" onClick={() => setGuideOpen(true)} type="button">
          <div>
            <div className="flex items-center gap-2">
              <AppIcon className="h-5 w-5 text-orange-600" name="help" />
              <h2 className="text-lg font-semibold text-stone-950">Workflow Tips</h2>
            </div>
            <p className="mt-3 text-sm leading-6 text-stone-600">Follow the matchday loop from intake through safe publishing handoff.</p>
          </div>
          <span className="mt-5 text-sm font-bold text-orange-700">
            View workflow guide →
          </span>
        </button>
      </div>

      <AppDialog
        description="One match in. One approved article. Many safe media assets out."
        onOpenChange={setGuideOpen}
        open={guideOpen}
        size="lg"
        title="Workflow Guide"
      >
            <div className="mt-5 grid gap-2 text-sm text-stone-700">
              {workflowSteps.map((item, index) => (
                <div className="rounded-md border border-stone-200 bg-white" key={item.step}>
                  <button className="flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-left font-semibold text-stone-950" onClick={() => setOpenStep(openStep === index ? -1 : index)} type="button">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-700">{index + 1}</span>
                    {item.step}
                  </button>
                  {openStep === index ? (
                    <p className="px-3 pb-3 pl-12 text-sm leading-6 text-stone-600">{item.what}</p>
                  ) : null}
                </div>
              ))}
            </div>
      </AppDialog>
      </div>
    </div>
  );
}
