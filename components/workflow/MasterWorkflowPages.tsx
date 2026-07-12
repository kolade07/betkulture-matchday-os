"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { EmptyState } from "@/components/shared/EmptyState";
import { AppDialog } from "@/components/shared/AppDialog";
import { ErrorState, PageSkeleton, TableSkeleton } from "@/components/shared/LoadingStates";
import { AppIcon } from "@/components/icons/AppIcon";
import { LiveResearchPanel } from "@/components/shared/LiveResearchPanel";
import { StatusPill } from "@/components/shared/StatusPill";
import { useActionMenu } from "@/hooks/useActionMenu";
import { useAutomationAction } from "@/hooks/useAutomationAction";
import { hubSpotPublishingService } from "@/lib/hubspotPublishingService";
import { detectShepherdFixtureRows, parsePastedShepherdData, parseShepherdFile, type ShepherdParsedSheet } from "@/lib/services/shepherdParserService";
import { runShepherdInterpretationEngine } from "@/lib/services/shepherdInterpretationService";
import { articleBriefToMarkdown, seoBriefService } from "@/lib/services/seoBriefService";
import { articleGenerationService } from "@/lib/services/articleGenerationService";
import { articleSourceService } from "@/lib/services/articleSourceService";
import { atomisationService } from "@/lib/services/atomisationService";
import { qualityGateService } from "@/lib/services/qualityGateService";
import { onlineResearchService } from "@/lib/services/onlineResearchService";
import { matchIntelligenceSnapshotService } from "@/lib/services/matchIntelligenceService";
import { angleSelectionService } from "@/lib/services/angleSelectionService";
import { outputFingerprintService } from "@/lib/services/outputFingerprintService";
import { outputMemoryService } from "@/lib/services/outputMemoryService";
import { getMatchWorkflowState } from "@/lib/workflowIntelligenceService";
import { getWorkflowRoute } from "@/lib/workflowNavigation";
import { useMatchDeletion } from "@/hooks/useMatchDeletion";
import {
  atomiseArticleForPlatform,
  exportArticleToDocx,
  exportReportSummary,
  extractFixturesFromShepherdRows,
  generateArticleBrief,
  generateArticleDraft,
  generateMatchReport,
  getAssetsByMatchId,
  getMatchById,
  getPublishingItemsByMatchId,
  importArticleForAtomiser,
  interpretShepherdData,
  parseShepherdInput,
  runResponsibleLanguageCheck,
  runSeoArticleChecks,
  saveArticleVersion,
  saveAssetsToLibrary,
  saveEditedArticle,
  saveShepherdInterpretation,
  saveSocialAsset,
  sendAssetsToPublishingQueue,
  updateMatchById,
  updateSocialAsset,
  deleteSocialAsset,
  type MatchRecord,
  type EditedArticle,
  type ArticleBrief,
  type ArticleDraft,
  type SocialAsset,
} from "@/lib/masterWorkflow";
import { internalLinkLibrary } from "@/lib/internalLinks";
import {
  useAssetLibrary,
  useArticleEditor,
  useMatches,
  usePublishingQueue,
  useReports,
  useShepherdInterpretation,
  useSocialAtomiser,
} from "@/hooks/useMasterWorkflow";

const primaryButton =
  "bk-btn bk-btn-md text-sm";
const secondaryButton =
  "bk-btn bk-btn-md text-sm";
const quietButton =
  "bk-btn bk-btn-sm text-xs";

export function extractHeadingsFromEditorContent(content: string) {
  const markdownHeadings = content
    .split(/\n/)
    .reduce<Array<{ id: string; level: number; lineIndex: number; position: number; text: string }>>((headings, line, lineIndex, lines) => {
      const match = line.trim().match(/^(#{1,4})\s+(.+)$/);
      if (!match) return headings;
      const position = lines.slice(0, lineIndex).join("\n").length + (lineIndex > 0 ? 1 : 0);
      headings.push({
        id: `heading-${lineIndex}-${match[2].toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        level: match[1].length,
        lineIndex,
        position,
        text: match[2].trim().replace(/<[^>]+>/g, ""),
      });
      return headings;
    }, []);

  const htmlHeadings = Array.from(content.matchAll(/<h([1-4])[^>]*>([\s\S]*?)<\/h\1>/gi)).map((match, index) => ({
    id: `html-heading-${index}-${match[2].toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    level: Number(match[1]),
    lineIndex: content.slice(0, match.index ?? 0).split(/\n/).length - 1,
    position: match.index ?? 0,
    text: match[2].replace(/<[^>]+>/g, "").trim(),
  }));

  return [...markdownHeadings, ...htmlHeadings]
    .filter((heading) => heading.text.length > 0)
    .sort((a, b) => a.position - b.position);
}

type ArticleEditorMode = "brief_mode" | "draft_mode" | "imported_article_mode";

function draftToEditorText(draft: ArticleDraft) {
  return draft.editedDraftText?.trim()
    ? draft.editedDraftText
    : [`# ${draft.h1}`, "", ...draft.sections.map((section) => `## ${section.heading}\n${section.body}`)].join("\n\n");
}

function briefToEditorText(brief: ArticleBrief) {
  return brief.editedBriefText?.trim() ? brief.editedBriefText : articleBriefToMarkdown(brief);
}

function stripBlockStyle(line: string) {
  return line
    .replace(/^#{1,4}\s+/, "")
    .replace(/^<h[1-4][^>]*>(.*?)<\/h[1-4]>$/i, "$1")
    .replace(/^<p[^>]*>(.*?)<\/p>$/i, "$1");
}

function editorTextToDraft(article: EditedArticle, existingDraft: ArticleDraft): ArticleDraft {
  const lines = article.contentText.split(/\n/);
  const h1Line = lines.find((line) => /^#\s+/.test(line.trim()));
  const h1 = h1Line?.replace(/^#\s+/, "").trim() || existingDraft.h1 || article.title;
  const sections: ArticleDraft["sections"] = [];
  let currentHeading = "";
  let currentBody: string[] = [];

  function flushSection() {
    if (!currentHeading && currentBody.join("\n").trim().length === 0) return;
    const heading = currentHeading || "Article Body";
    sections.push({
      body: currentBody.join("\n").trim(),
      heading,
      id: heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || `section-${sections.length + 1}`,
    });
  }

  lines.forEach((line) => {
    const heading = line.trim().match(/^#{2,4}\s+(.+)$/);
    if (heading) {
      flushSection();
      currentHeading = heading[1].trim();
      currentBody = [];
      return;
    }
    if (/^#\s+/.test(line.trim())) return;
    currentBody.push(line);
  });
  flushSection();

  const nextDraft = {
    ...existingDraft,
    editedDraftText: article.contentText,
    h1,
    metaDescription: article.metaDescription,
    sections: sections.length ? sections : existingDraft.sections,
    status: "saved" as const,
    title: article.title,
    updatedAt: new Date().toISOString(),
  };

  return {
    ...nextDraft,
    seoChecks: runSeoArticleChecks(nextDraft),
  };
}

function MissingMatch({ label = "match" }: { label?: string }) {
  return (
    <EmptyState
      description={`Create a ${label} through Match Intake first. The new workflow does not rely on hard-coded matches.`}
      primaryAction={{ href: "/match-intake", label: "Start Match Intake" }}
      secondaryAction={{ href: "/", label: "Go to Dashboard" }}
      title="No saved match record"
    />
  );
}

function CompactMatchHeader({
  match,
}: {
  match: NonNullable<ReturnType<typeof useShepherdInterpretation>["match"]>;
}) {
  return (
    <section className="bk-panel bk-lift rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="bk-accent-text text-xs font-semibold uppercase tracking-wide">
            {match.userInput.tournament} · {match.userInput.round}
          </p>
          <h2 className="mt-1 text-xl font-semibold text-stone-950">
            {match.aiEnrichment.fixture}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-stone-600">
            {match.aiEnrichment.contentAngle}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusPill tone="green">{match.aiEnrichment.priorityTier}</StatusPill>
          <StatusPill tone="blue">{match.aiEnrichment.priorityScore}/100</StatusPill>
          <StatusPill tone="stone">{match.status.replaceAll("_", " ")}</StatusPill>
        </div>
      </div>
      <div className="mt-4 grid gap-3 text-sm text-stone-700 md:grid-cols-4">
        <p><span className="block font-semibold text-stone-950">Date</span>{match.userInput.matchDate}</p>
        <p><span className="block font-semibold text-stone-950">Kickoff</span>{match.userInput.kickoffTime}</p>
        <p><span className="block font-semibold text-stone-950">Venue</span>{match.userInput.venue}</p>
        <p><span className="block font-semibold text-stone-950">Betting IQ</span>{match.aiEnrichment.bettingIqConcept}</p>
      </div>
    </section>
  );
}

function MatchIntelligencePanel({
  match,
  onRefresh,
  onGenerateBrief,
}: {
  match: MatchRecord;
  onGenerateBrief: () => void;
  onRefresh: () => void;
}) {
  const research = match.onlineResearchSnapshot;
  const intelligence = match.matchIntelligenceSnapshot;
  const selectedAngle = match.selectedContentAngle;

  function fetchContext() {
    const snapshot = onlineResearchService.fetchOnlineResearchSnapshot(match);
    const intelligenceSnapshot = matchIntelligenceSnapshotService.buildMatchIntelligenceSnapshot({
      ...match,
      onlineResearchSnapshot: snapshot,
      sourceFacts: snapshot.sourceFacts,
    });
    matchIntelligenceSnapshotService.saveMatchIntelligenceSnapshot(match.matchId, intelligenceSnapshot);
    onRefresh();
  }

  function approveSnapshot() {
    if (intelligence) matchIntelligenceSnapshotService.approveMatchIntelligenceSnapshot(intelligence.snapshotId);
    if (selectedAngle) angleSelectionService.approveSelectedContentAngle(match.matchId);
    onRefresh();
  }

  return (
    <section className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="bk-accent-text text-xs font-semibold uppercase tracking-wide">Match Intelligence</p>
          <h2 className="mt-1 text-lg font-semibold text-stone-950">Evidence-led angle layer</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-stone-600">
            Source facts, Shepherd read, local relevance, and selected angle sit here before brief generation.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusPill tone={research ? "green" : "amber"}>{research ? "Source-grounded" : "Missing Facts"}</StatusPill>
          <StatusPill tone={intelligence ? "blue" : "amber"}>{intelligence ? `${Math.round(intelligence.intelligenceScore)} Intelligence` : "Needs Review"}</StatusPill>
          <StatusPill tone={selectedAngle?.approvedByUser ? "green" : selectedAngle ? "blue" : "amber"}>{selectedAngle?.approvedByUser ? "Angle Approved" : selectedAngle ? "Angle Selected" : "Angle Needed"}</StatusPill>
        </div>
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <div className="rounded-md border border-stone-200 bg-stone-50 p-4">
          <h3 className="text-sm font-semibold text-stone-950">Verified Match Facts</h3>
          <ul className="mt-3 space-y-2 text-sm text-stone-700">
            <li>{research?.verifiedFacts.venue?.fact ?? `Venue: ${match.userInput.venue}`}</li>
            <li>{research?.verifiedFacts.kickoff?.fact ?? `Kickoff: ${match.userInput.matchDate} ${match.userInput.kickoffTime}`}</li>
            <li>{research?.verifiedFacts.round?.fact ?? `Round: ${match.userInput.round}`}</li>
          </ul>
        </div>
        <div className="rounded-md border border-stone-200 bg-stone-50 p-4">
          <h3 className="text-sm font-semibold text-stone-950">Shepherd Read</h3>
          <p className="mt-3 text-sm leading-6 text-stone-700">
            {intelligence?.shepherdContext.plainEnglishRead ?? match.shepherdData?.matchSummary?.editorialLead ?? "Interpret Shepherd data before generating the brief."}
          </p>
        </div>
        <div className="rounded-md border border-stone-200 bg-stone-50 p-4">
          <h3 className="text-sm font-semibold text-stone-950">Suggested Angles</h3>
          <p className="mt-3 text-sm leading-6 text-stone-700">{selectedAngle?.primaryAngle.title ?? intelligence?.contentAngles.primaryAngle ?? match.aiEnrichment.contentAngle}</p>
          <p className="mt-2 text-xs text-stone-500">{selectedAngle?.reasonForSelection ?? "Fetch context to select an angle with source and variation checks."}</p>
        </div>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div>
          <h3 className="text-sm font-semibold text-stone-950">Team A Context</h3>
          <p className="mt-2 text-sm leading-6 text-stone-600">{intelligence?.teamContext.teamA.tacticalIdentity ?? `${match.userInput.teamA}: source-backed context pending.`}</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-stone-950">Team B Context</h3>
          <p className="mt-2 text-sm leading-6 text-stone-600">{intelligence?.teamContext.teamB.tacticalIdentity ?? `${match.userInput.teamB}: source-backed context pending.`}</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-stone-950">Nigerian/African Relevance</h3>
          <p className="mt-2 text-sm leading-6 text-stone-600">{intelligence?.localAudienceContext.africanRelevance ?? match.aiEnrichment.africanNigerianRelevance}</p>
        </div>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold text-stone-950">Missing Facts</h3>
          <p className="mt-2 text-sm leading-6 text-stone-600">{(intelligence?.factualGaps ?? research?.missingFacts ?? ["Team news and recent form should be checked before publication."]).join(" ")}</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-stone-950">Sources Used</h3>
          <p className="mt-2 text-sm leading-6 text-stone-600">{research?.sourceFacts.map((fact) => fact.sourceName).filter(Boolean).slice(0, 4).join(", ") || "Internal match record and Shepherd data only."}</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button className={secondaryButton} onClick={fetchContext} type="button">{research ? "Refresh Sources" : "Fetch Match Context"}</button>
        <button className={secondaryButton} onClick={() => { if (intelligence) matchIntelligenceSnapshotService.markSnapshotAsNeedsReview(intelligence.snapshotId); onRefresh(); }} type="button">Edit Snapshot</button>
        <button className={secondaryButton} disabled={!intelligence} onClick={approveSnapshot} type="button">Approve Snapshot</button>
        <button className={primaryButton} disabled={!match.shepherdData} onClick={onGenerateBrief} type="button">Generate Brief</button>
      </div>
    </section>
  );
}

export function ShepherdInterpretationWorkflow({ matchId }: { matchId: string }) {
  const router = useRouter();
  const { error, isHydrated, isLoading, match, refresh } = useShepherdInterpretation(matchId);
  const { isHydrated: recordsHydrated, isLoading: recordsLoading, records } = useMatches();
  const [rawInput, setRawInput] = useState(match?.shepherdData?.rawInput ?? "");
  const [message, setMessage] = useState("");
  const [parsedSheet, setParsedSheet] = useState<ShepherdParsedSheet>();
  const [selectedFixture, setSelectedFixture] = useState("");
  const [showAdvancedShepherd, setShowAdvancedShepherd] = useState(false);
  const createBriefAutomation = useAutomationAction<
    { matchRecord: MatchRecord; shepherdInterpretation: NonNullable<MatchRecord["shepherdData"]> },
    { articleBrief: ArticleBrief }
  >({
    endpoint: "/api/automations/create-brief",
  });

  if (isLoading || !isHydrated || recordsLoading || !recordsHydrated) return <PageSkeleton />;
  if (error) return <ErrorState message={error} onRetry={refresh} />;
  if (!match) return <MissingMatch />;
  const currentMatch = match;

  const pastedSheet = rawInput.trim() ? parsePastedShepherdData(rawInput) : undefined;
  const activeSheet = parsedSheet ?? pastedSheet;
  const parsedRows = activeSheet?.cleanedRows ?? [];
  const fixtureOptions = detectShepherdFixtureRows(parsedRows).map((fixture) => fixture.fixture);
  const interpretedRows = currentMatch.shepherdData?.interpretedRows ?? [];
  const organisedRows = currentMatch.shepherdData?.organisedTableRows ?? [];
  const matchSummary = currentMatch.shepherdData?.matchSummary;
  const mappingWarnings = currentMatch.shepherdData?.mappingWarnings ?? [];
  const recentInterpreted = records.filter((record) => record.shepherdData).slice(0, 4);

  async function handleFile(file?: File) {
    if (!file) return;
    try {
      const sheet = await parseShepherdFile(file);
      setParsedSheet(sheet);
      setRawInput(sheet.rawInput ?? sheet.rawRows.map((row) => Object.values(row).join("\t")).join("\n"));
      setMessage(sheet.warnings[0] ?? `${file.name} loaded. Select the match and interpret.`);
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Could not read that file.");
    }
  }

  function handleParseAndInterpret() {
    try {
      const sheet = activeSheet ?? parsePastedShepherdData(rawInput);
      const interpretation = runShepherdInterpretationEngine(
        { ...sheet, rawRows: sheet.rawRows, sourceType: sheet.sourceType },
        currentMatch,
        selectedFixture,
      );
      saveShepherdInterpretation(matchId, interpretation);
      refresh();
      setMessage("Shepherd data interpreted into an article-ready table. Main warning: check against team news before drafting.");
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Could not interpret this Shepherd data.");
    }
  }

  async function handleCreateArticle() {
    const latest = currentMatch.shepherdData ?? { ...interpretShepherdData(currentMatch, parsedRows), rawInput };
    try {
      const matchWithShepherd = updateMatchById(matchId, { shepherdData: latest }) ?? { ...currentMatch, shepherdData: latest };
      matchIntelligenceSnapshotService.ensureMatchIntelligence(matchWithShepherd);
      const result = await createBriefAutomation.run({
        matchRecord: getMatchById(matchId) ?? { ...currentMatch, shepherdData: latest },
        shepherdInterpretation: latest,
      });
      updateMatchById(matchId, {
        articleBrief: result.articleBrief,
        articleDraft: undefined,
        status: "article_generated",
      });
      outputMemoryService.saveOutputFingerprint(outputFingerprintService.createOutputFingerprint({
        body: articleBriefToMarkdown(result.articleBrief),
        headline: result.articleBrief.seoTitle,
        matchRecord: getMatchById(matchId) ?? currentMatch,
        outputId: result.articleBrief.briefId,
        outputType: "article_brief",
      }));
      router.push(`/article-editor/${encodeURIComponent(matchId)}`);
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Brief creation failed quality checks.");
    }
  }

  return (
    <div className="space-y-5">
      <CompactMatchHeader match={currentMatch} />
      <MatchIntelligencePanel match={currentMatch} onGenerateBrief={() => void handleCreateArticle()} onRefresh={refresh} />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_28rem]">
        <section className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-stone-950">Shepherd Data Input</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem]">
            <select
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
              onChange={(event) => setSelectedFixture(event.target.value)}
              value={selectedFixture}
            >
              <option value="">Select match from sheet...</option>
              {fixtureOptions.map((fixture) => (
                <option key={fixture} value={fixture}>{fixture}</option>
              ))}
              <option value={currentMatch.aiEnrichment.fixture}>{currentMatch.aiEnrichment.fixture}</option>
            </select>
            <label className="flex cursor-pointer items-center justify-center rounded-md border border-stone-200 bg-white px-3 py-2 text-sm font-semibold text-stone-950 transition hover:border-orange-300 hover:bg-orange-50">
              Upload CSV/XLSX
              <input
                accept=".csv,.xlsx,.txt,.tsv"
                className="hidden"
                onChange={(event) => handleFile(event.target.files?.[0])}
                type="file"
              />
            </label>
          </div>
          <label className="mt-5 block text-sm font-semibold text-stone-950">
            Paste Shepherd data or preview sheet
          </label>
          <textarea
            className="mt-2 min-h-44 w-full rounded-md border border-stone-300 px-3 py-2 text-sm leading-6 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            onChange={(event) => setRawInput(event.target.value)}
            placeholder="Paste Shepherd data or CSV/TSV rows here..."
            value={rawInput}
          />
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm leading-6 text-stone-600">
              We will locate the selected match in your uploaded or pasted sheet and interpret the associated Shepherd details.
            </p>
            <button className={primaryButton} onClick={handleParseAndInterpret} type="button">
              Interpret Match
            </button>
          </div>
          {message ? <p className="bk-accent-text mt-3 text-sm font-medium">{message}</p> : null}
        </section>

        <section className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-stone-950">Recent Interpreted Matches</h2>
            <span className="bk-accent-text text-sm font-semibold">View all</span>
          </div>
          <div className="mt-4 divide-y divide-stone-200">
            {recentInterpreted.length === 0 ? (
              <p className="py-8 text-sm text-stone-600">No interpreted matches yet.</p>
            ) : null}
            {recentInterpreted.map((record) => (
              <a
                className="flex items-center justify-between gap-3 py-4 transition hover:text-orange-600"
                href={`/shepherd-interpretation/${encodeURIComponent(record.matchId)}`}
                key={record.matchId}
              >
                <div>
                  <p className="font-semibold text-stone-950">{record.aiEnrichment.fixture}</p>
                  <p className="mt-1 text-sm text-stone-500">
                    {record.userInput.matchDate} · {record.userInput.kickoffTime} · {record.userInput.venue}
                  </p>
                </div>
                <span aria-hidden="true">›</span>
              </a>
            ))}
          </div>
        </section>
      </div>

      {interpretedRows.length > 0 ? (
      <section className="bk-panel overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
        <div className="border-b border-stone-200 px-5 py-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h2 className="text-base font-semibold text-stone-950">Organised Shepherd Interpretation</h2>
              <p className="mt-1 text-sm text-stone-600">Clean match analysis table for article brief and editorial use.</p>
            </div>
            <button
              className="rounded-md border border-stone-200 px-3 py-2 text-sm font-semibold text-stone-700 transition hover:border-orange-300 hover:bg-orange-50"
              onClick={() => setShowAdvancedShepherd((value) => !value)}
              type="button"
            >
              {showAdvancedShepherd ? "Hide Advanced View" : "Show Advanced View"}
            </button>
          </div>
        </div>

        {matchSummary ? (
          <div className="grid gap-3 border-b border-stone-200 bg-orange-50/50 px-5 py-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              ["Fixture", matchSummary.fixture],
              ["Strongest Shepherd Signal", matchSummary.strongestSignal],
              ["Highest Market View", matchSummary.highestMarketView],
              ["Main Value Gap", matchSummary.mainValueGap],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{label}</p>
                <p className="mt-1 font-semibold text-stone-950">{value}</p>
              </div>
            ))}
            <div className="md:col-span-2 xl:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Editorial Lead</p>
              <p className="mt-1 text-sm leading-6 text-stone-700">{matchSummary.editorialLead}</p>
              <p className="mt-2 text-sm leading-6 text-stone-600">{matchSummary.articleUse}</p>
            </div>
          </div>
        ) : null}

        {mappingWarnings.length > 0 ? (
          <div className="border-b border-amber-200 bg-amber-50 px-5 py-3 text-sm leading-6 text-amber-900">
            {Array.from(new Set(mappingWarnings)).map((warning) => (
              <p key={warning}>{warning}</p>
            ))}
          </div>
        ) : null}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-stone-50 text-xs font-semibold uppercase text-stone-500">
              <tr>
                {[
                  "Outcome",
                  "Shepherd Event Outcome",
                  "Market View",
                  "Value Gap",
                  "Signal",
                  "Interpretation",
                  "Editorial Angle",
                  "Risk Note",
                ].map((header) => (
                  <th className="px-4 py-3" key={header}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {(organisedRows.length ? organisedRows : interpretedRows.map((row) => ({
                editorialAngle: row.editorialAngle,
                eventOutcome: row.eventOutcomePercentage === undefined ? "N/A" : `${row.eventOutcomePercentage.toFixed(2)}%`,
                interpretation: row.interpretation,
                marketView: row.marketViewPercentage === undefined ? "N/A" : `${row.marketViewPercentage.toFixed(2)}%`,
                outcome: row.teamOrOutcome,
                riskNote: row.riskNote,
                signal: row.chanceRating.toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()),
                valueGap: row.valueGap === undefined ? "N/A" : `${row.valueGap > 0 ? "+" : ""}${row.valueGap.toFixed(2)}%`,
              }))).map((row) => (
                <tr className="align-top transition hover:bg-orange-50/40" key={row.outcome}>
                  <td className="px-4 py-4 font-semibold text-stone-950">{row.outcome}</td>
                  <td className="px-4 py-4 font-medium">{row.eventOutcome}</td>
                  <td className="px-4 py-4">{row.marketView}</td>
                  <td className="px-4 py-4 font-medium">{row.valueGap}</td>
                  <td className="px-4 py-4">
                    <span className="rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700">
                      {row.signal}
                    </span>
                  </td>
                  <td className="max-w-xs px-4 py-4 leading-6 text-stone-700">{row.interpretation}</td>
                  <td className="max-w-xs px-4 py-4 leading-6 text-stone-700">{row.editorialAngle}</td>
                  <td className="max-w-xs px-4 py-4 leading-6 text-stone-700">{row.riskNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showAdvancedShepherd && organisedRows.length > 0 ? (
          <div className="border-t border-stone-200 bg-stone-50 px-5 py-4">
            <h3 className="text-sm font-semibold text-stone-950">Advanced Values</h3>
            <div className="mt-3 grid gap-3 lg:grid-cols-3">
              {organisedRows.map((row) => (
                <div className="rounded-md border border-stone-200 bg-white p-4 text-sm" key={`${row.outcome}-advanced`}>
                  <p className="font-semibold text-stone-950">{row.outcome}</p>
                  <dl className="mt-3 space-y-2 text-stone-600">
                    {Object.entries(row.advanced).map(([label, value]) => (
                      <div className="grid grid-cols-[9rem_minmax(0,1fr)] gap-2" key={label}>
                        <dt className="capitalize text-stone-500">{label.replace(/([A-Z])/g, " $1")}</dt>
                        <dd className="break-words font-medium text-stone-800">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="flex justify-end border-t border-stone-200 px-5 py-4">
          <button
            className={primaryButton}
            disabled={!currentMatch.shepherdData || createBriefAutomation.isLoading}
            onClick={handleCreateArticle}
            type="button"
          >
            {createBriefAutomation.isLoading ? "Creating Brief..." : "Create Article"}
          </button>
        </div>
      </section>
      ) : (
        <section className="bk-panel rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-stone-950">
            {rawInput.trim() ? selectedFixture ? "Ready to interpret" : "Select a match from uploaded sheet" : "Awaiting Shepherd data"}
          </h2>
        </section>
      )}
    </div>
  );
}

export function ArticleEditorWorkflow({ matchId }: { matchId: string }) {
  const router = useRouter();
  const { error, isHydrated, isLoading, match, refresh } = useArticleEditor(matchId);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [message, setMessage] = useState("");
  const [isDrafting, setIsDrafting] = useState(false);
  const createDraftAutomation = useAutomationAction<
    { articleBrief: ArticleBrief; matchRecord: MatchRecord },
    ArticleDraft
  >({
    endpoint: "/api/automations/create-draft",
  });
  const initialArticle = useMemo(() => {
    if (!match) return undefined;
    if (match.editedArticle) return match.editedArticle;
    const draft = match.articleDraft;
    if (!draft && match.articleBrief) {
      return {
        contentHtml: briefToEditorText(match.articleBrief).replaceAll("\n", "<br />"),
        contentText: briefToEditorText(match.articleBrief),
        matchId,
        metaDescription: match.articleBrief.metaDescription,
        savedVersions: [],
        slug: match.articleBrief.urlSlug,
        title: match.articleBrief.seoTitle,
        updatedAt: new Date().toISOString(),
      } satisfies EditedArticle;
    }
    if (!draft) return undefined;
    return {
      contentHtml: draft.sections.map((section) => `<h2>${section.heading}</h2><p>${section.body}</p>`).join("\n"),
      contentText: draftToEditorText(draft),
      matchId,
      metaDescription: draft.metaDescription,
      savedVersions: [],
      slug: draft.slug,
      title: draft.title,
      updatedAt: new Date().toISOString(),
    } satisfies EditedArticle;
  }, [match, matchId]);
  const initialEditorMode: ArticleEditorMode = match?.editedArticle
    ? "imported_article_mode"
    : match?.articleDraft
      ? "draft_mode"
      : "brief_mode";
  const [article, setArticle] = useState<EditedArticle | undefined>(match?.editedArticle ?? initialArticle);
  const [editorMode, setEditorMode] = useState<ArticleEditorMode>(initialEditorMode);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const [undoStack, setUndoStack] = useState<string[]>([]);

  useEffect(() => {
    if (!article && (match?.editedArticle || initialArticle)) {
      setArticle(match?.editedArticle ?? initialArticle);
    }
    if (match?.editedArticle) setEditorMode("imported_article_mode");
    else if (match?.articleDraft) setEditorMode("draft_mode");
    else if (match?.articleBrief) setEditorMode("brief_mode");
  }, [article, initialArticle, match?.articleBrief, match?.articleDraft, match?.editedArticle]);

  if (isLoading || !isHydrated) return <PageSkeleton />;
  if (error) return <ErrorState message={error} onRetry={refresh} />;
  if (!match) return <MissingMatch label="article" />;
  const currentMatch = match;
  const currentBrief = currentMatch.articleBrief;
  const currentArticle = article ?? {
    contentHtml: "",
    contentText: "",
    matchId,
    metaDescription: currentBrief?.metaDescription ?? "",
    savedVersions: [],
    slug: currentBrief?.urlSlug ?? currentMatch.matchId,
    title: currentBrief?.seoTitle ?? currentMatch.aiEnrichment.fixture,
    updatedAt: new Date().toISOString(),
  };

  function applyArticleText(nextText: string) {
    setUndoStack((current) => [...current.slice(-19), currentArticle.contentText]);
    setRedoStack([]);
    setArticle({ ...currentArticle, contentHtml: nextText.replaceAll("\n", "<br />"), contentText: nextText });
  }

  function replaceSelection(transform: (selected: string) => string) {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = currentArticle.contentText.slice(start, end) || "selected copy";
    const nextText = `${currentArticle.contentText.slice(0, start)}${transform(selected)}${currentArticle.contentText.slice(end)}`;
    applyArticleText(nextText);
  }

  function applyBlockStyle(style: "p" | "h1" | "h2" | "h3" | "h4") {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const lineStart = currentArticle.contentText.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
    const nextBreak = currentArticle.contentText.indexOf("\n", end);
    const lineEnd = nextBreak === -1 ? currentArticle.contentText.length : nextBreak;
    const selectedBlock = currentArticle.contentText.slice(lineStart, lineEnd);
    const marker = style === "p" ? "" : `${"#".repeat(Number(style.slice(1)))} `;
    const replacement = selectedBlock
      .split("\n")
      .map((line) => {
        const clean = stripBlockStyle(line);
        return clean.trim() ? `${marker}${clean}` : clean;
      })
      .join("\n");
    const nextText = `${currentArticle.contentText.slice(0, lineStart)}${replacement}${currentArticle.contentText.slice(lineEnd)}`;
    applyArticleText(nextText);
  }

  const headings = extractHeadingsFromEditorContent(currentArticle.contentText);
  const formatters = [
    { action: () => replaceSelection((selected) => `<strong>${selected}</strong>`), label: "B", title: "Bold" },
    { action: () => replaceSelection((selected) => `<em>${selected}</em>`), label: "I", title: "Italic" },
    { action: () => replaceSelection((selected) => `<u>${selected}</u>`), label: "U", title: "Underline" },
    { action: () => replaceSelection((selected) => selected.split("\n").map((line) => `- ${line}`).join("\n")), label: "•", title: "Bullet list" },
    { action: () => replaceSelection((selected) => selected.split("\n").map((line, index) => `${index + 1}. ${line}`).join("\n")), label: "1.", title: "Numbered list" },
    { action: () => replaceSelection((selected) => `> ${selected}`), label: "❝", title: "Quote" },
    { action: () => replaceSelection((selected) => {
      const url = window.prompt("Paste the URL for this link", "https://");
      return url ? `<a href="${url}">${selected}</a>` : selected;
    }), label: "↗", title: "External link" },
    { action: () => replaceSelection(() => "| Field | Detail |\n| --- | --- |\n| Match | Context |\n"), label: "▦", title: "Table" },
    { action: () => replaceSelection(() => "[Image/media note: add an approved match visual]\n"), label: "▧", title: "Image/media" },
    { action: () => replaceSelection(() => "\n---\n"), label: "—", title: "Divider" },
  ];
  const responsible = runResponsibleLanguageCheck(currentArticle.contentText);

  function handleSave() {
    if (!currentArticle.contentText.trim()) {
      setMessage("Create or import an article before saving.");
      return;
    }
    if (editorMode === "brief_mode" && currentBrief) {
      updateMatchById(matchId, {
        articleBrief: {
          ...currentBrief,
          editedBriefText: currentArticle.contentText,
          metaDescription: currentArticle.metaDescription,
          seoTitle: currentArticle.title,
          updatedAt: new Date().toISOString(),
        },
      });
      refresh();
      setMessage("Brief edits saved.");
      return;
    }
    if (editorMode === "draft_mode" && currentMatch.articleDraft) {
      updateMatchById(matchId, {
        articleDraft: editorTextToDraft(currentArticle, currentMatch.articleDraft),
        status: "article_saved",
      });
      refresh();
      setMessage("Draft edits saved.");
      return;
    }
    articleSourceService.saveArticle(matchId, currentArticle);
    refresh();
    setMessage("Article saved.");
  }

  function handleDownloadBrief() {
    if (!currentMatch.articleBrief) {
      setMessage("Create the SEO brief from Shepherd before downloading.");
      return;
    }
    seoBriefService.downloadArticleBrief(currentMatch.articleBrief, "md");
    setMessage("Brief downloaded.");
  }

  async function handleArticleImport(file?: File) {
    if (!file) return;
    try {
      const bodyText = await articleSourceService.parseImportedArticleFile(file);
      const sourceObject = articleSourceService.runSourceObjectEngine(
        { bodyText, fileName: file.name, sourceType: "imported_file" },
        currentMatch,
        currentMatch.articleBrief,
        currentMatch.shepherdData,
      );
      articleSourceService.saveArticleSourceObject(matchId, sourceObject);
      setArticle({
        contentHtml: sourceObject.bodyHtml ?? sourceObject.bodyText.replaceAll("\n", "<br />"),
        contentText: sourceObject.bodyText,
        matchId,
        metaDescription: sourceObject.metaDescription ?? currentArticle.metaDescription,
        savedVersions: currentArticle.savedVersions,
        slug: sourceObject.sourceObjectId,
        title: sourceObject.title,
        updatedAt: new Date().toISOString(),
      });
      setEditorMode("imported_article_mode");
      refresh();
      setMessage("Article imported and converted into a source object.");
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Article import failed. Paste the draft manually.");
    }
  }

  function handleCreateDraft() {
    if (!currentBrief) {
      setMessage("Create the detailed brief from Shepherd before drafting.");
      return;
    }
    setIsDrafting(true);
    setMessage("Creating a detailed article draft from your brief...");
    const briefForDraft = {
      ...currentBrief,
      editedBriefText: currentArticle.contentText,
      metaDescription: currentArticle.metaDescription || currentBrief.metaDescription,
      seoTitle: currentArticle.title || currentBrief.seoTitle,
      updatedAt: new Date().toISOString(),
    };
    updateMatchById(matchId, { articleBrief: briefForDraft });
    window.setTimeout(() => {
      void (async () => {
      try {
        const draft = await createDraftAutomation.run({
          articleBrief: briefForDraft,
          matchRecord: currentMatch,
        });
        updateMatchById(matchId, {
          articleDraft: draft,
          status: "article_generated",
        });
        outputMemoryService.saveOutputFingerprint(outputFingerprintService.createOutputFingerprint({
          body: draft.sections.map((section) => `${section.heading}\n${section.body}`).join("\n\n"),
          headline: draft.title,
          matchRecord: getMatchById(matchId) ?? currentMatch,
          outputId: draft.slug,
          outputType: "article_draft",
        }));
        setArticle({
          contentHtml: draft.sections.map((section) => `<h2>${section.heading}</h2><p>${section.body}</p>`).join("\n"),
          contentText: draftToEditorText(draft),
          matchId,
          metaDescription: draft.metaDescription,
          savedVersions: currentArticle.savedVersions,
          slug: draft.slug,
          title: draft.title,
          updatedAt: new Date().toISOString(),
        });
        setEditorMode("draft_mode");
        refresh();
        setMessage("Draft created. You can edit it now.");
      } catch (caught) {
        setMessage(caught instanceof Error ? caught.message : "Draft generation failed quality checks.");
      } finally {
        setIsDrafting(false);
      }
      })();
    }, 650);
  }

  return (
    <div className="space-y-5">
      <section className="bk-panel rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap gap-2">
          <select
            className="h-9 rounded-md border border-stone-300 bg-white px-3 text-sm"
            onChange={(event) => applyBlockStyle(event.target.value as "p" | "h1" | "h2" | "h3" | "h4")}
            defaultValue="p"
          >
            <option value="p">Paragraph</option>
            <option value="h1">Heading 1</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
            <option value="h4">Heading 4</option>
          </select>
          {formatters.map((item) => (
            <button aria-label={item.title} className={quietButton} key={item.title} onClick={item.action} title={item.title} type="button">{item.label}</button>
          ))}
          <button
            aria-label="Undo"
            className={quietButton}
            onClick={() => {
              const previous = undoStack.at(-1);
              if (!previous) return;
              setUndoStack((current) => current.slice(0, -1));
              setRedoStack((current) => [...current, currentArticle.contentText]);
              setArticle({ ...currentArticle, contentHtml: previous.replaceAll("\n", "<br />"), contentText: previous });
            }}
            title="Undo"
            type="button"
          >
            ↶
          </button>
          <button
            aria-label="Redo"
            className={quietButton}
            onClick={() => {
              const next = redoStack.at(-1);
              if (!next) return;
              setRedoStack((current) => current.slice(0, -1));
              setUndoStack((current) => [...current, currentArticle.contentText]);
              setArticle({ ...currentArticle, contentHtml: next.replaceAll("\n", "<br />"), contentText: next });
            }}
            title="Redo"
            type="button"
          >
            ↷
          </button>
          <select
            className="h-9 rounded-md border border-stone-300 bg-white px-3 text-sm"
            onChange={(event) => {
              const link = internalLinkLibrary.find((item) => item.url === event.target.value);
              if (link) replaceSelection((selected) => `<a href="${link.url}">${selected || link.label}</a>`);
            }}
            defaultValue=""
          >
            <option value="">Internal link</option>
            {internalLinkLibrary.map((link) => (
              <option key={link.url} value={link.url}>{link.label}</option>
            ))}
          </select>
        </div>
      </section>
      <section className="grid gap-5 xl:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Outline</p>
          <div className="mt-4 space-y-2">
            {headings.length === 0 ? (
              <p className="rounded-md border border-dashed border-stone-200 p-3 text-sm text-stone-500">No headings yet.</p>
            ) : null}
            {headings.map((heading) => (
              <button
                className={`block w-full rounded-md px-3 py-2 text-left text-sm font-medium text-stone-700 transition hover:bg-orange-50 hover:text-orange-600 ${heading.level > 1 ? "pl-5" : ""} ${heading.level > 2 ? "text-xs" : ""}`}
                key={heading.id}
                onClick={() => {
                  const textarea = textareaRef.current;
                  const position = heading.position;
                  if (textarea && position >= 0) {
                    textarea.focus();
                    textarea.setSelectionRange(position, position + heading.text.length);
                  }
                }}
                type="button"
              >
                {heading.text}
              </button>
            ))}
          </div>
        </aside>
        <div className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-3">
            <StatusPill tone={editorMode === "brief_mode" ? "amber" : "green"}>
              {editorMode === "brief_mode" ? "Brief" : editorMode === "draft_mode" ? "Draft" : "Imported Article"}
            </StatusPill>
            <span className="text-xs text-stone-500">One editable CMS surface</span>
          </div>
          <input
            className="w-full border-b border-stone-200 pb-3 text-xl font-semibold text-stone-950 outline-none"
            onChange={(event) => setArticle({ ...currentArticle, title: event.target.value })}
            value={currentArticle.title}
          />
          <textarea
            className="mt-3 min-h-20 w-full rounded-md border border-stone-300 px-3 py-2 text-sm"
            onChange={(event) => setArticle({ ...currentArticle, metaDescription: event.target.value })}
            value={currentArticle.metaDescription}
          />
          {isDrafting ? (
            <div className="mt-4 flex min-h-[34rem] items-center justify-center rounded-md border border-dashed border-orange-200 bg-orange-50/50 px-4 py-3">
              <div className="text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-orange-200 border-t-orange-500" />
                <p className="mt-4 text-sm font-semibold text-stone-800">Creating a detailed article draft from your brief...</p>
              </div>
            </div>
          ) : currentArticle.contentText.trim() ? (
            <textarea
              ref={textareaRef}
              className="mt-4 min-h-[34rem] w-full rounded-md border border-stone-300 px-4 py-3 text-sm leading-6 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              onChange={(event) => {
                setUndoStack((current) => current.length === 0 || current.at(-1) !== currentArticle.contentText ? [...current.slice(-19), currentArticle.contentText] : current);
                setArticle({ ...currentArticle, contentHtml: event.target.value.replaceAll("\n", "<br />"), contentText: event.target.value });
              }}
              value={currentArticle.contentText}
            />
          ) : (
            <div className="mt-4 rounded-md border border-dashed border-stone-300 p-6 text-sm text-stone-600">
              Create an article brief from Shepherd Interpretation before drafting.
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
          <button className={primaryButton} onClick={handleSave} type="button">Save</button>
            <button className={secondaryButton} onClick={handleDownloadBrief} type="button">Download Brief</button>
            <label className={`${secondaryButton} cursor-pointer`}>
              Import Article
              <input accept=".txt,.md,.docx" className="hidden" onChange={(event) => handleArticleImport(event.target.files?.[0])} type="file" />
            </label>
          <button className={secondaryButton} disabled={!currentBrief || isDrafting} onClick={handleCreateDraft} type="button">Create Draft</button>
          <button
            className={primaryButton}
            onClick={() => {
                if (editorMode === "brief_mode") {
                  setMessage("Create a draft from the brief before sending to Atomiser.");
                  return;
                }
                if (!article?.contentText.trim()) {
                  setMessage("Create, import, or save an article before sending to Atomiser.");
                  return;
                }
                articleSourceService.saveArticle(matchId, currentArticle);
                router.push(`/social-atomiser/${encodeURIComponent(matchId)}`);
              }}
              type="button"
            >
              Send to Atomiser
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-stone-500">
            <span>{currentArticle.contentText.split(/\s+/).filter(Boolean).length} words</span>
            <span>{Math.max(1, Math.ceil(currentArticle.contentText.split(/\s+/).filter(Boolean).length / 220))} min read</span>
            <span className={responsible.blockedForPublishing ? "text-red-700" : "text-emerald-700"}>
              {responsible.blockedForPublishing ? "Responsible language needs review" : "Responsible language clear"}
            </span>
          </div>
          {message ? <p className="bk-accent-text mt-3 text-sm font-medium">{message}</p> : null}
        </div>
      </section>
    </div>
  );
}

export function SocialAtomiserWorkflow({ matchId }: { matchId: string }) {
  const router = useRouter();
  const { error, isHydrated, isLoading, match, refresh, socialAssets } = useSocialAtomiser(matchId);
  const [platform, setPlatform] = useState<SocialAsset["platform"]>("X");
  const [contentType, setContentType] = useState<SocialAsset["contentType"]>("thread");
  const [versionCount, setVersionCount] = useState(3);
  const [tone, setTone] = useState("clear, football-native, responsible");
  const [activeAssetId, setActiveAssetId] = useState<string>();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState("");
  const [hasUnsavedAssetChanges, setHasUnsavedAssetChanges] = useState(false);
  const [isSavingAssetChanges, setIsSavingAssetChanges] = useState(false);
  const [saveAssetError, setSaveAssetError] = useState("");
  const [selectedAssetDraftText, setSelectedAssetDraftText] = useState("");
  const atomiseAutomation = useAutomationAction<
    {
      articleBrief?: ArticleBrief;
      articleSourceObject: NonNullable<MatchRecord["articleSourceObject"]>;
      contentType: SocialAsset["contentType"];
      matchRecord: MatchRecord;
      platform: SocialAsset["platform"];
      shepherdInterpretation?: MatchRecord["shepherdData"];
      tone: string;
      versionCount: number;
    },
    SocialAsset[]
  >({
    endpoint: "/api/automations/atomise-article",
  });
  const article = match ? importArticleForAtomiser(matchId) : undefined;
  const sourceObject = match?.articleSourceObject;
  const activeAsset = socialAssets.find((asset) => asset.assetId === activeAssetId) ?? socialAssets[0];

  useEffect(() => {
    setSelectedAssetDraftText(activeAsset?.body ?? "");
    setHasUnsavedAssetChanges(false);
    setSaveAssetError("");
  }, [activeAsset?.assetId, activeAsset?.body]);

  if (isLoading || !isHydrated) return <PageSkeleton />;
  if (error) return <ErrorState message={error} onRetry={refresh} />;
  if (!match) return <MissingMatch label="atomiser source" />;
  const currentMatch = match;

  function handleGenerate() {
    setGenerationError("");
    let source = currentMatch.articleSourceObject;
    const savedArticle = currentMatch.editedArticle;

    if (!source && savedArticle?.contentText.trim()) {
      source = articleSourceService.runSourceObjectEngine(
        {
          bodyText: savedArticle.contentText,
          metaDescription: savedArticle.metaDescription,
          sourceType: "saved_editor_article",
          title: savedArticle.title,
        },
        currentMatch,
        currentMatch.articleBrief,
        currentMatch.shepherdData,
      );
      articleSourceService.saveArticleSourceObject(matchId, source);
    }

    if (!source) {
      setGenerationError("No saved article found. Save or import an article in the Article Editor before generating social assets.");
      return;
    }

    setIsGenerating(true);
    const sourceObjectForRun = source;
    window.setTimeout(() => {
      void (async () => {
      try {
        const generated = await atomiseAutomation.run({
          articleBrief: currentMatch.articleBrief,
          articleSourceObject: sourceObjectForRun,
          contentType,
          matchRecord: currentMatch,
          platform,
          shepherdInterpretation: currentMatch.shepherdData,
          tone,
          versionCount,
        });
        if (!generated.length) {
          setGenerationError("Generated assets failed quality checks because they were too generic. Review the saved article source or generate again.");
          return;
        }
        atomisationService.saveAssets(matchId, generated);
        setActiveAssetId(generated[0]?.assetId);
        setSelectedIds([]);
        refresh();
      } catch (caught) {
        setGenerationError(caught instanceof Error ? caught.message : "Asset generation failed.");
      } finally {
        setIsGenerating(false);
      }
      })();
    }, 480);
  }

  function toggleSelected(assetId: string) {
    setSelectedIds((current) =>
      current.includes(assetId) ? current.filter((id) => id !== assetId) : [...current, assetId],
    );
  }

  function handleSelectAsset(assetId: string) {
    if (hasUnsavedAssetChanges && !window.confirm("Discard unsaved changes for this asset?")) {
      return;
    }
    setActiveAssetId(assetId);
  }

  function handleSelectedAssetTextChange(text: string) {
    setSelectedAssetDraftText(text);
    setHasUnsavedAssetChanges(text !== (activeAsset?.body ?? ""));
    setSaveAssetError("");
  }

  function handleSaveSelectedAssetChanges() {
    if (!activeAsset) return;
    const body = selectedAssetDraftText.trim();
    if (!body) {
      setSaveAssetError("Asset body cannot be empty.");
      return;
    }
    const previewAsset = { ...activeAsset, body };
    const dummy = qualityGateService.checkNoDummyText(body, currentMatch);
    const responsible = qualityGateService.checkResponsibleLanguage(body);
    const platform = qualityGateService.checkPlatformFit(previewAsset);
    const issues = [
      ...dummy.issues,
      ...responsible.blockedPhrases.map((phrase) => `Blocked phrase: ${phrase}`),
      ...responsible.pressureCtas.map((phrase) => `Pressure CTA: ${phrase}`),
      ...(platform.expected ? [] : ["Platform structure needs review."]),
    ];
    if (dummy.issues.length) {
      setSaveAssetError(dummy.issues[0]);
      return;
    }
    setIsSavingAssetChanges(true);
    updateSocialAsset(activeAsset.assetId, {
      body,
      qualityChecks: {
        ...(activeAsset.qualityChecks ?? {
          articleConsistency: "pass",
          formatFit: "pass",
          issues: [],
          noDummyText: "pass",
          originality: "pass",
          platformFit: "pass",
          responsibleLanguage: "pass",
          sourceGrounding: "pass",
          suggestedFixes: [],
        }),
        issues,
        noDummyText: dummy.passed ? "pass" : "fail",
        platformFit: platform.expected ? "pass" : "warning",
        responsibleLanguage: responsible.status,
        suggestedFixes: issues.map((issue) => `Fix: ${issue}`),
      },
      qualityWarnings: issues,
      summary: body.slice(0, 160),
    });
    refresh();
    setHasUnsavedAssetChanges(false);
    setIsSavingAssetChanges(false);
    setSaveAssetError("Changes saved.");
  }

  function handleSendSelectedToPublishing() {
    if (selectedIds.length === 0) {
      setGenerationError("Select at least one generated asset before sending to publishing.");
      return;
    }
    atomisationService.sendSelectedToPublishing(selectedIds);
    selectedIds.forEach((assetId) => updateSocialAsset(assetId, { publishingStatus: "queued" }));
    refresh();
    router.push(`/publishing/${encodeURIComponent(matchId)}`);
  }

  function renderStructuredPreview(asset: SocialAsset) {
    if (asset.structuredContent?.posts?.length) {
      return (
        <div className="space-y-2">
          {asset.structuredContent.posts.map((post) => (
            <div className="rounded-md border border-stone-200 bg-stone-50 p-3" key={post.number}>
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Post {post.number}</p>
              <p className="mt-1 text-sm leading-6 text-stone-800">{post.text}</p>
            </div>
          ))}
        </div>
      );
    }

    if (asset.structuredContent?.slides?.length) {
      return (
        <div className="space-y-2">
          {asset.structuredContent.slides.map((slide) => (
            <div className="rounded-md border border-stone-200 bg-stone-50 p-3" key={slide.slideNumber}>
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Slide {slide.slideNumber}</p>
              <h3 className="mt-1 font-semibold text-stone-950">{slide.headline}</h3>
              <p className="mt-1 text-sm leading-6 text-stone-700">{slide.body}</p>
              <p className="mt-2 text-xs text-stone-500">{slide.visualDirection}</p>
            </div>
          ))}
        </div>
      );
    }

    if (asset.structuredContent?.scenes?.length) {
      return (
        <div className="space-y-2">
          {asset.structuredContent.scenes.map((scene) => (
            <div className="rounded-md border border-stone-200 bg-stone-50 p-3" key={scene.sceneNumber}>
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Scene {scene.sceneNumber}</p>
              <p className="mt-1 text-sm leading-6 text-stone-800">{scene.voiceover}</p>
              <p className="mt-2 text-xs font-semibold text-stone-600">{scene.onScreenText}</p>
              <p className="mt-1 text-xs text-stone-500">{scene.visualDirection}</p>
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="rounded-md border border-stone-200 bg-stone-50 p-4 text-sm leading-6 text-stone-700">
        {asset.structuredContent?.cardHeadline ? <h3 className="mb-2 font-semibold text-stone-950">{asset.structuredContent.cardHeadline}</h3> : null}
        {asset.structuredContent?.prompt ? <p>{asset.structuredContent.prompt}</p> : null}
        {asset.structuredContent?.context ? <p className="mt-2">{asset.structuredContent.context}</p> : null}
        {asset.structuredContent?.discussionQuestion ? <p className="mt-2 font-semibold">{asset.structuredContent.discussionQuestion}</p> : null}
        {asset.structuredContent?.supportingText ? <p>{asset.structuredContent.supportingText}</p> : null}
        {asset.structuredContent?.layoutDirection ? <p className="mt-2 text-xs text-stone-500">{asset.structuredContent.layoutDirection}</p> : null}
        {asset.structuredContent?.CTA ? <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-orange-700">{asset.structuredContent.CTA}</p> : null}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section className="bk-panel flex flex-col gap-4 rounded-lg border border-stone-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Imported article</p>
          <h2 className="mt-1 text-lg font-semibold text-stone-950">{sourceObject?.title ?? article?.title ?? currentMatch.aiEnrichment.fixture}</h2>
          <p className="mt-1 text-sm text-stone-600">
            Source: {currentMatch.aiEnrichment.fixture} · {sourceObject || currentMatch.editedArticle ? "saved article ready" : "save an article first"}
          </p>
        </div>
        <a className="rounded-md border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-950 transition hover:border-orange-300 hover:bg-orange-50" href={`/article-editor/${encodeURIComponent(matchId)}`}>
          View Article
        </a>
      </section>
      <div className="grid gap-5 xl:grid-cols-[18rem_minmax(0,1fr)_24rem]">
      <aside className="bk-panel space-y-4 rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-stone-950">Controls</h2>
        <label className="block text-sm font-semibold text-stone-700">Platform</label>
        <select className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm" onChange={(e) => setPlatform(e.target.value as SocialAsset["platform"])} value={platform}>
          {["X", "Instagram", "TikTok", "Facebook", "WhatsApp", "Telegram", "LinkedIn"].map((item) => <option key={item}>{item}</option>)}
        </select>
        <label className="block text-sm font-semibold text-stone-700">Content type</label>
        <select className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm" onChange={(e) => setContentType(e.target.value as SocialAsset["contentType"])} value={contentType}>
          {["caption", "thread", "carousel", "video_script", "graphics_guide", "flyer_copy", "infographic_brief", "community_prompt"].map((item) => <option key={item}>{item}</option>)}
        </select>
        <label className="block text-sm font-semibold text-stone-700">Number of versions</label>
        <input className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm" min={1} max={8} onChange={(e) => setVersionCount(Number(e.target.value))} type="number" value={versionCount} />
        <label className="block text-sm font-semibold text-stone-700">Tone</label>
        <textarea className="min-h-20 w-full rounded-md border border-stone-300 px-3 py-2 text-sm" onChange={(e) => setTone(e.target.value)} value={tone} />
        <button className={primaryButton} disabled={isGenerating} onClick={handleGenerate} type="button">
          {isGenerating ? "Generating..." : "Generate Versions"}
        </button>
        <button className={secondaryButton} disabled={isGenerating || selectedIds.length === 0} onClick={handleSendSelectedToPublishing} type="button">
          Send Selected to Publishing
        </button>
      </aside>
      <section className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-stone-950">Generated Assets</h2>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-stone-500">{selectedIds.length} selected</span>
            <button className="bk-accent-text font-semibold" onClick={() => setSelectedIds([])} type="button">Clear</button>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          {["X Thread", "Carousel", "Caption", "Video Script"].map((tab) => (
            <button
              className={[
                "rounded-full border px-4 py-2 text-sm font-semibold transition",
                tab.toLowerCase().replace(" ", "_").includes(contentType) || (tab === "X Thread" && contentType === "thread")
                  ? "border-[var(--bk-orange)] bg-white text-[var(--bk-orange)]"
                  : "border-stone-200 bg-white text-stone-500 hover:border-orange-300",
              ].join(" ")}
              key={tab}
              type="button"
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="mt-4 space-y-3">
          {generationError ? (
            <p className="rounded-md border border-orange-200 bg-orange-50 p-4 text-sm font-medium text-orange-900">
              {generationError}
            </p>
          ) : null}
          {isGenerating ? (
            <div className="space-y-3">
              {[0, 1, 2].slice(0, Math.min(3, versionCount)).map((item) => (
                <div className="animate-pulse rounded-md border border-orange-100 bg-orange-50/60 p-4" key={item}>
                  <div className="h-4 w-2/3 rounded bg-orange-100" />
                  <div className="mt-3 h-3 w-full rounded bg-orange-100/80" />
                  <div className="mt-2 h-3 w-3/4 rounded bg-orange-100/70" />
                </div>
              ))}
            </div>
          ) : null}
          {!isGenerating && socialAssets.length === 0 ? (
            <p className="rounded-md border border-dashed border-orange-200 bg-orange-50/50 p-6 text-sm text-stone-600">
              Generate versions from the saved article to build platform-ready assets.
            </p>
          ) : null}
          {!isGenerating && socialAssets.map((asset) => (
            <button
              className={`bk-lift w-full rounded-md border p-4 text-left transition ${activeAsset?.assetId === asset.assetId ? "border-orange-400 bg-orange-50" : "border-stone-200 hover:bg-orange-50/60"}`}
              key={asset.assetId}
              onClick={() => handleSelectAsset(asset.assetId)}
              type="button"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-stone-950">{asset.title}</p>
                  <p className="mt-1 text-sm text-stone-600">{asset.platform} · {asset.contentType} · v{asset.versionNumber}</p>
                  <p className="mt-2 text-sm leading-5 text-stone-600">
                    {asset.summary ?? asset.structuredContent?.qualityNotes?.[0] ?? asset.articleSectionsUsed?.slice(0, 2).join(", ") ?? asset.body.slice(0, 120)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <StatusPill tone={asset.qualityChecks?.issues.length ? "amber" : "green"}>
                      {asset.qualityScore ?? asset.qualityGate?.score ?? 0}/100
                    </StatusPill>
                    <StatusPill tone="stone">{asset.publishingStatus ?? "draft"}</StatusPill>
                  </div>
                </div>
                <input checked={selectedIds.includes(asset.assetId)} onChange={() => toggleSelected(asset.assetId)} onClick={(event) => event.stopPropagation()} type="checkbox" />
              </div>
            </button>
          ))}
        </div>
      </section>
      <aside className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-stone-950">Interactive Live Preview</h2>
        {activeAsset ? (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              <StatusPill tone="blue">{activeAsset.platform}</StatusPill>
              <StatusPill tone={activeAsset.qualityChecks?.issues.length ? "amber" : "green"}>
                {activeAsset.qualityChecks?.issues.length ? "Warnings" : "Quality clear"}
              </StatusPill>
            </div>
            {renderStructuredPreview(activeAsset)}
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Editable body</p>
            <textarea
              className="min-h-48 w-full rounded-md border border-stone-300 px-3 py-2 text-sm leading-6"
              onChange={(event) => handleSelectedAssetTextChange(event.target.value)}
              value={selectedAssetDraftText}
            />
            {hasUnsavedAssetChanges ? <p className="text-xs font-semibold text-orange-700">Unsaved changes</p> : null}
            {saveAssetError ? (
              <p className={`text-xs font-semibold ${saveAssetError === "Changes saved." ? "text-emerald-700" : "text-red-700"}`}>{saveAssetError}</p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <button className={primaryButton} disabled={!hasUnsavedAssetChanges || isSavingAssetChanges} onClick={handleSaveSelectedAssetChanges} type="button">
                {isSavingAssetChanges ? "Saving..." : "Save Changes"}
              </button>
              <button className={quietButton} onClick={() => { deleteSocialAsset(activeAsset.assetId); setActiveAssetId(undefined); setSelectedIds((current) => current.filter((id) => id !== activeAsset.assetId)); refresh(); }} type="button">Delete</button>
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm text-stone-600">Generated assets appear here for editing and QA handoff.</p>
        )}
      </aside>
      </div>
    </div>
  );
}

export function PublishingQueueWorkflow({ matchId }: { matchId?: string }) {
  const { error, isHydrated, isLoading, records, refresh } = useMatches();
  const { calculateMenuPosition, closeMenu, openMenuId, toggleMenu } = useActionMenu();
  const [search, setSearch] = useState("");
  const [channel, setChannel] = useState("All Channels");
  const [status, setStatus] = useState("All Statuses");
  const [contentTypeFilter, setContentTypeFilter] = useState("All Types");
  const [matchFilter, setMatchFilter] = useState("All Matches");
  const [dateFilter, setDateFilter] = useState("All Dates");
  const [actionDialog, setActionDialog] = useState<{
    asset: SocialAsset;
    record: MatchRecord;
    type: "preview" | "edit" | "delete";
  } | null>(null);
  const [editText, setEditText] = useState("");
  const rows = records
    .filter((record) => !matchId || record.matchId === matchId)
    .flatMap((record) => (record.socialAssets ?? []).map((asset) => {
      const item = (record.publishingItems ?? []).find((queue) => queue.assetId === asset.assetId);
      return { asset, item, record };
    }))
    .filter(({ asset, item, record }) => {
      const effectiveStatus = item?.status ?? (asset.qaStatus === "passed" ? "ready" : asset.qaStatus);
      const haystack = `${record.matchId} ${record.aiEnrichment.fixture} ${asset.title} ${asset.platform} ${asset.contentType} ${effectiveStatus}`.toLowerCase();
      const matchesSearch = !search || haystack.includes(search.toLowerCase());
      const matchesChannel = channel === "All Channels" || asset.platform === channel;
      const matchesStatus = status === "All Statuses" || effectiveStatus === status || asset.qaStatus === status;
      const matchesType = contentTypeFilter === "All Types" || asset.contentType === contentTypeFilter;
      const matchesMatch = matchFilter === "All Matches" || record.matchId === matchFilter;
      const matchesDate = dateFilter === "All Dates" || item?.scheduledDate === dateFilter;
      return matchesSearch && matchesChannel && matchesStatus && matchesType && matchesMatch && matchesDate;
    });
  const activeMenuRow = openMenuId
    ? rows.find(({ asset, record }) => `${record.matchId}:${asset.assetId}` === openMenuId)
    : undefined;

  function ensureQueueItem(record: MatchRecord, asset: SocialAsset) {
    const existing = (record.publishingItems ?? []).find((item) => item.assetId === asset.assetId);
    if (existing) return existing;
    sendAssetsToPublishingQueue([asset.assetId]);
    return getPublishingItemsByMatchId(record.matchId).find((item) => item.assetId === asset.assetId);
  }

  function updateQueue(recordId: string, queueId: string, updates: Partial<ReturnType<typeof getPublishingItemsByMatchId>[number]>) {
    const record = records.find((item) => item.matchId === recordId);
    if (!record) return;
    updateMatchById(recordId, {
      publishingItems: (record.publishingItems ?? []).map((item) => item.queueId === queueId ? { ...item, ...updates, updatedAt: new Date().toISOString() } : item),
      status: updates.status === "published" ? "published" : updates.status === "scheduled" ? "scheduled" : record.status,
    });
    refresh();
  }

  if (isLoading || !isHydrated) return <TableSkeleton rows={6} />;
  if (error) return <ErrorState message={error} onRetry={refresh} />;

  return (
    <section className="bk-panel rounded-lg border border-stone-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-stone-200 px-5 py-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h2 className="text-base font-semibold text-stone-950">Publishing</h2>
        </div>
        <button className={primaryButton} onClick={() => rows.forEach(({ asset, record }) => { const item = ensureQueueItem(record, asset); if (item) updateQueue(record.matchId, item.queueId, { status: "scheduled" }); })} type="button">Schedule Assets</button>
      </div>
      <div className="grid gap-3 border-b border-stone-200 px-5 py-4 lg:grid-cols-[minmax(0,1fr)_10rem_10rem_10rem_10rem_10rem]">
        <input
          className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search assets or matches..."
          value={search}
        />
        <select className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm" onChange={(event) => setChannel(event.target.value)} value={channel}>
          {["All Channels", "X", "Instagram", "TikTok", "Facebook", "WhatsApp", "Telegram", "LinkedIn"].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm" onChange={(event) => setStatus(event.target.value)} value={status}>
          {["All Statuses", "unchecked", "needs_revision", "passed", "draft", "ready", "scheduled", "published"].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm" onChange={(event) => setContentTypeFilter(event.target.value)} value={contentTypeFilter}>
          <option>All Types</option>
          {Array.from(new Set(records.flatMap((record) => (record.socialAssets ?? []).map((asset) => asset.contentType)))).map((item) => <option key={item}>{item}</option>)}
        </select>
        <select className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm" onChange={(event) => setMatchFilter(event.target.value)} value={matchFilter}>
          <option>All Matches</option>
          {records.map((record) => <option key={record.matchId} value={record.matchId}>{record.aiEnrichment.fixture}</option>)}
        </select>
        <select className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm" onChange={(event) => setDateFilter(event.target.value)} value={dateFilter}>
          <option>All Dates</option>
          {Array.from(new Set(rows.map(({ item }) => item?.scheduledDate).filter(Boolean))).map((date) => <option key={date}>{date}</option>)}
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-stone-50 text-xs font-semibold uppercase text-stone-500">
            <tr>
              <th className="px-4 py-3"><input aria-label="Select all queue items" type="checkbox" /></th>
              <th className="px-4 py-3">Asset / Match</th>
              <th className="px-4 py-3">Platform</th>
              <th className="px-4 py-3">Content Type</th>
              <th className="px-4 py-3">Schedule</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Assigned To</th>
              <th className="px-4 py-3">Last Updated</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {rows.length === 0 ? <tr><td className="px-4 py-8 text-center text-stone-500" colSpan={9}>No approved assets in queue yet.</td></tr> : null}
            {rows.map(({ asset, item, record }) => (
              <tr key={asset.assetId}>
                <td className="px-4 py-4"><input aria-label={`Select ${record.aiEnrichment.fixture}`} type="checkbox" /></td>
                <td className="px-4 py-4">
                  <p className="font-semibold text-stone-950">{asset.title}</p>
                  <p className="text-xs text-stone-500">{record.aiEnrichment.fixture} · {asset.assetId}</p>
                </td>
                <td className="px-4 py-4">{asset.platform}</td>
                <td className="px-4 py-4">{asset.contentType}</td>
                <td className="px-4 py-4">
                  <input className="rounded border border-stone-300 px-2 py-1" onChange={(e) => { const queue = ensureQueueItem(record, asset); if (queue) updateQueue(record.matchId, queue.queueId, { hubSpotStatus: hubSpotPublishingService.getConnectionStatus() === "connected" ? "synced" : "ready_for_sync", scheduledDate: e.target.value, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone }); }} type="date" value={item?.scheduledDate ?? ""} />
                  <input className="ml-2 rounded border border-stone-300 px-2 py-1" onChange={(e) => { const queue = ensureQueueItem(record, asset); if (queue) updateQueue(record.matchId, queue.queueId, { hubSpotStatus: hubSpotPublishingService.getConnectionStatus() === "connected" ? "synced" : "ready_for_sync", scheduledTime: e.target.value, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone }); }} type="time" value={item?.scheduledTime ?? ""} />
                  <p className="mt-1 text-xs text-stone-500">{item?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone}</p>
                </td>
                <td className="px-4 py-4">
                  <select className="rounded border border-stone-300 px-2 py-1" onChange={(e) => { const queue = ensureQueueItem(record, asset); if (queue) updateQueue(record.matchId, queue.queueId, { status: e.target.value as NonNullable<typeof item>["status"] }); }} value={item?.status ?? (asset.qaStatus === "passed" ? "ready" : "draft")}>
                    {["draft", "ready", "scheduled", "published"].map((status) => <option key={status}>{status}</option>)}
                  </select>
                  <p className="mt-1 text-xs text-stone-500">QA: {asset.qaStatus} · {item?.hubSpotStatus ?? "ready_for_sync"}</p>
                </td>
                <td className="px-4 py-4">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-orange-50 text-xs font-bold text-orange-700">AD</span>
                </td>
                <td className="px-4 py-4">{new Date(asset.updatedAt).toLocaleString()}</td>
                <td className="px-4 py-4">
                  <button
                    aria-label={`Open actions for ${asset.title}`}
                    className="rounded-full border border-stone-200 p-2 transition hover:border-orange-300 hover:bg-orange-50"
                    onClick={(event) => {
                      toggleMenu(`${record.matchId}:${asset.assetId}`, event.currentTarget);
                    }}
                    type="button"
                  >
                    <AppIcon className="h-4 w-4" name="more" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {openMenuId && activeMenuRow && typeof document !== "undefined" ? createPortal(
        <>
          <button aria-label="Close actions menu" className="fixed inset-0 z-40 cursor-default bg-transparent" onClick={closeMenu} type="button" />
          <div className="fixed z-[9999] w-52 origin-top-right animate-[bk-menu-in_140ms_ease-out] rounded-md border border-stone-200 bg-white p-2 shadow-2xl" style={calculateMenuPosition()}>
            <button className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-orange-50" onClick={() => { setActionDialog({ asset: activeMenuRow.asset, record: activeMenuRow.record, type: "preview" }); closeMenu(); }} type="button">Preview Asset</button>
            <button className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-orange-50" onClick={() => { setEditText(activeMenuRow.asset.body); setActionDialog({ asset: activeMenuRow.asset, record: activeMenuRow.record, type: "edit" }); closeMenu(); }} type="button">Edit Asset</button>
            <button className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-orange-50" onClick={() => { const queue = ensureQueueItem(activeMenuRow.record, activeMenuRow.asset); if (queue) updateQueue(activeMenuRow.record.matchId, queue.queueId, { hubSpotStatus: hubSpotPublishingService.getConnectionStatus() === "connected" ? "synced" : "ready_for_sync", status: "scheduled", timezone: Intl.DateTimeFormat().resolvedOptions().timeZone }); closeMenu(); }} type="button">Schedule</button>
            <button className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-orange-50" onClick={() => { navigator.clipboard?.writeText(activeMenuRow.asset.body); closeMenu(); }} type="button">Copy Text</button>
            <button className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-orange-50" onClick={() => { const queue = ensureQueueItem(activeMenuRow.record, activeMenuRow.asset); if (queue) updateQueue(activeMenuRow.record.matchId, queue.queueId, { status: "published" }); closeMenu(); }} type="button">Mark as Published</button>
            <button className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-orange-50" onClick={() => { updateSocialAsset(activeMenuRow.asset.assetId, { qaStatus: "needs_revision" }); refresh(); window.location.href = `/qa-review/${encodeURIComponent(activeMenuRow.record.matchId)}?contentType=asset&assetId=${encodeURIComponent(activeMenuRow.asset.assetId)}`; }} type="button">Send Back to QA</button>
            <a className="block rounded px-3 py-2 text-sm hover:bg-orange-50" href={`data:text/plain;charset=utf-8,${encodeURIComponent(activeMenuRow.asset.body)}`}>Export</a>
            <button className="block w-full rounded px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50" onClick={() => { setActionDialog({ asset: activeMenuRow.asset, record: activeMenuRow.record, type: "delete" }); closeMenu(); }} type="button">Delete</button>
          </div>
        </>,
        document.body,
      ) : null}
      <AppDialog
        footer={
          <div className="flex justify-end gap-2">
            <button className="min-h-10 rounded-md border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-800" onClick={() => setActionDialog(null)} type="button">Close</button>
          </div>
        }
        onOpenChange={(open) => {
          if (!open) setActionDialog(null);
        }}
        open={actionDialog?.type === "preview"}
        size="md"
        title={actionDialog?.asset.title ?? "Preview Asset"}
      >
        <p className="whitespace-pre-wrap rounded-md border border-stone-200 bg-stone-50 p-4 text-sm leading-7 text-stone-800">{actionDialog?.asset.body}</p>
      </AppDialog>
      <AppDialog
        footer={
          <div className="flex justify-end gap-2">
            <button className="min-h-10 rounded-md border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-800" onClick={() => setActionDialog(null)} type="button">Cancel</button>
            <button
              className="bk-btn bk-btn-md text-sm"
              onClick={() => {
                if (!actionDialog) return;
                updateSocialAsset(actionDialog.asset.assetId, { body: editText });
                refresh();
                setActionDialog(null);
              }}
              type="button"
            >
              Save Asset
            </button>
          </div>
        }
        onOpenChange={(open) => {
          if (!open) setActionDialog(null);
        }}
        open={actionDialog?.type === "edit"}
        size="md"
        title="Edit Asset"
      >
        <textarea
          className="min-h-48 w-full rounded-md border border-stone-300 p-3 text-sm leading-7 outline-none"
          onChange={(event) => setEditText(event.target.value)}
          value={editText}
        />
      </AppDialog>
      <AppDialog
        footer={
          <div className="flex justify-end gap-2">
            <button className="min-h-10 rounded-md border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-800" onClick={() => setActionDialog(null)} type="button">Cancel</button>
            <button
              className="bk-btn bk-btn-md text-sm"
              onClick={() => {
                if (!actionDialog) return;
                deleteSocialAsset(actionDialog.asset.assetId);
                refresh();
                setActionDialog(null);
              }}
              type="button"
            >
              Delete
            </button>
          </div>
        }
        onOpenChange={(open) => {
          if (!open) setActionDialog(null);
        }}
        open={actionDialog?.type === "delete"}
        size="sm"
        title="Delete this asset?"
      >
        <p className="text-sm leading-6 text-stone-600">This removes the generated asset from the local workflow record.</p>
      </AppDialog>
    </section>
  );
}

export function AssetLibraryWorkflow({ matchId }: { matchId?: string }) {
  const { error, isHydrated, isLoading, records, refresh } = useMatches();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [selectedAssetId, setSelectedAssetId] = useState<string>();
  const visibleRecords = records.filter((record) => !matchId || record.matchId === matchId);
  const rows = visibleRecords.flatMap((record) =>
    getAssetsByMatchId(record.matchId).map((asset) => ({ asset, record })),
  );
  const filteredRows = rows.filter(({ asset, record }) => {
    const haystack = `${asset.title} ${record.aiEnrichment.fixture} ${asset.platform} ${asset.contentType} ${asset.qaStatus}`.toLowerCase();
    const matchesSearch = !search || haystack.includes(search.toLowerCase());
    const matchesType = typeFilter === "All Types" || asset.contentType === typeFilter;
    const matchesStatus = statusFilter === "All Statuses" || asset.qaStatus === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });
  const selected = filteredRows.find(({ asset }) => asset.assetId === selectedAssetId) ?? filteredRows[0];

  if (isLoading || !isHydrated) return <PageSkeleton />;
  if (error) return <ErrorState message={error} onRetry={refresh} />;
  if (matchId && visibleRecords.length === 0) return <MissingMatch label="report" />;

  if (matchId && visibleRecords[0]) {
    const record = visibleRecords[0];
    const workflowState = getMatchWorkflowState(record);
    const assets = record.socialAssets ?? [];
    const publishingItems = record.publishingItems ?? [];
    const report = record.report ?? {
      articleStatus: record.editedArticle ? "edited" : record.articleDraft?.status ?? "not_started",
      assetCount: assets.length,
      exportedFiles: (record.assetFolder?.articleExports.length ?? 0) + (record.assetFolder?.xlsxExports.length ?? 0),
      matchId: record.matchId,
      notes: [
        record.aiEnrichment.operatorProofNote,
        "Production metrics only. No engagement, ROI, profit, or conversion tracking.",
      ],
      publishingStatus: publishingItems[0]?.status ?? "not_queued",
      qaStatus: assets.some((asset) => asset.qaStatus === "needs_revision") ? "needs_revision" : "production_review",
      totalAssetsCreated: assets.length,
    };
    const latestActivity = [
      record.editedArticle ? `Article saved ${new Date(record.editedArticle.updatedAt).toLocaleString()}` : "",
      assets[0] ? `Latest asset updated ${new Date(assets[0].updatedAt).toLocaleString()}` : "",
      publishingItems[0] ? `Publishing item updated ${new Date(publishingItems[0].updatedAt).toLocaleString()}` : "",
      `Match record updated ${new Date(record.updatedAt).toLocaleString()}`,
    ].filter(Boolean);

    return (
      <div className="space-y-5">
        <section className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="bk-accent-text text-xs font-semibold uppercase tracking-wide">Individual Match Report</p>
              <h2 className="mt-1 text-2xl font-bold text-stone-950">{record.aiEnrichment.fixture}</h2>
              <p className="mt-2 break-all text-xs text-stone-500">{record.matchId}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusPill tone="blue">{workflowState?.currentStage.replaceAll("_", " ") ?? record.status}</StatusPill>
              <StatusPill tone="stone">{workflowState?.readinessScore ?? 0}/100 ready</StatusPill>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <a className={primaryButton} href={getWorkflowRoute(record.matchId, "matchRecord")}>View Record</a>
            <a className={secondaryButton} href={getWorkflowRoute(record.matchId, "article")}>Open Article</a>
            <a className={secondaryButton} href={getWorkflowRoute(record.matchId, "qa")}>Open QA</a>
            <a className={secondaryButton} href={getWorkflowRoute(record.matchId, "publishing")}>Open Publishing</a>
            <a className={secondaryButton} href={exportReportSummary(record.matchId)}>Export Report</a>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            ["Article Brief", record.articleBrief ? "Generated" : "Missing"],
            ["Article", record.editedArticle ? "Saved" : record.articleDraft ? "Draft ready" : "Missing"],
            ["Social Assets", assets.length],
            ["Scheduled Items", publishingItems.filter((item) => item.status === "scheduled").length],
          ].map(([label, value]) => (
            <div className="bk-panel bk-lift rounded-lg border border-stone-200 bg-white p-5 shadow-sm" key={label}>
              <p className="text-sm text-stone-500">{label}</p>
              <p className="mt-2 text-2xl font-semibold text-stone-950">{value}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
            <h3 className="text-base font-semibold text-stone-950">Production Status</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                ["QA status", report?.qaStatus ?? (assets.some((asset) => asset.qaStatus === "needs_revision") ? "needs_revision" : "production_review")],
                ["Publishing status", report?.publishingStatus ?? publishingItems[0]?.status ?? "not_queued"],
                ["Exports created", report?.exportedFiles ?? (record.assetFolder?.articleExports.length ?? 0) + (record.assetFolder?.xlsxExports.length ?? 0)],
                ["Total assets created", report?.totalAssetsCreated ?? assets.length],
              ].map(([label, value]) => (
                <div className="rounded-md border border-stone-200 bg-stone-50 p-4" key={label}>
                  <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{label}</p>
                  <p className="mt-1 text-sm font-semibold text-stone-950">{value}</p>
                </div>
              ))}
            </div>
            <div className="mt-5">
              <h4 className="text-sm font-semibold text-stone-950">Production notes</h4>
              <ul className="mt-2 space-y-2 text-sm leading-6 text-stone-700">
                {(report?.notes ?? [record.aiEnrichment.operatorProofNote, "Production metrics only. No engagement, ROI, profit, or conversion tracking."]).map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="space-y-5">
            <LiveResearchPanel
              autoRun
              matchRecord={record}
              purpose="report"
              title="Live Sources Used"
            />
            <section className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
              <h3 className="text-base font-semibold text-stone-950">Next Recommended Action</h3>
              <a className="mt-3 inline-flex text-sm font-bold text-orange-700" href={workflowState?.nextBestRoute ?? getWorkflowRoute(record.matchId, "matchRecord")}>
                {workflowState?.nextBestAction ?? "View Record"}
              </a>
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Missing workflow steps</p>
                <p className="mt-2 text-sm leading-6 text-stone-700">{workflowState?.missingSteps.join(", ") || "No major missing steps."}</p>
              </div>
            </section>
            <section className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
              <h3 className="text-base font-semibold text-stone-950">Latest Activity</h3>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-stone-700">
                {latestActivity.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
          </aside>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {visibleRecords.length === 0 ? <MissingMatch label="asset folder" /> : null}
      <section className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-semibold text-stone-950">
              {visibleRecords[0]?.assetFolder?.folderName ?? "Publishing"}
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              {rows.length} assets · {visibleRecords.reduce((sum, record) => sum + (record.assetFolder?.articleExports.length ?? 0), 0)} document exports · {visibleRecords.reduce((sum, record) => sum + (record.assetFolder?.xlsxExports.length ?? 0), 0)} XLSX exports
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search assets..."
              value={search}
            />
            <select className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm" onChange={(event) => setTypeFilter(event.target.value)} value={typeFilter}>
              <option>All Types</option>
              {Array.from(new Set(rows.map(({ asset }) => asset.contentType))).map((item) => <option key={item}>{item}</option>)}
            </select>
            <select className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm" onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
              <option>All Statuses</option>
              {["unchecked", "passed", "needs_revision"].map((item) => <option key={item}>{item}</option>)}
            </select>
            <a className={secondaryButton} href={selected ? `/social-atomiser/${encodeURIComponent(selected.record.matchId)}` : "/social-atomiser"}>Open Atomiser</a>
          </div>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_28rem]">
        <section className="bk-panel overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-stone-50 text-xs font-semibold uppercase text-stone-500">
                <tr>
                  <th className="px-4 py-3">Asset</th>
                  <th className="px-4 py-3">Platform</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last Updated</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {filteredRows.length === 0 ? (
                  <tr><td className="px-4 py-8 text-center text-stone-500" colSpan={6}>No assets found.</td></tr>
                ) : null}
                {filteredRows.map(({ asset, record }) => (
                  <tr
                    className={`cursor-pointer transition hover:bg-orange-50/70 ${selected?.asset.assetId === asset.assetId ? "bg-orange-50" : ""}`}
                    key={asset.assetId}
                    onClick={() => setSelectedAssetId(asset.assetId)}
                  >
                    <td className="px-4 py-4">
                      <p className="font-semibold text-stone-950">{asset.title}</p>
                      <p className="text-xs text-stone-500">{record.aiEnrichment.fixture} · {asset.assetId}</p>
                    </td>
                    <td className="px-4 py-4">{asset.platform}</td>
                    <td className="px-4 py-4">{asset.contentType}</td>
                    <td className="px-4 py-4"><StatusPill tone={asset.qaStatus === "passed" ? "green" : "amber"}>{asset.qaStatus}</StatusPill></td>
                    <td className="px-4 py-4">{new Date(asset.updatedAt).toLocaleString()}</td>
                    <td className="px-4 py-4"><AppIcon className="h-4 w-4 text-stone-600" name="more" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          {selected ? (
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-stone-950">{selected.asset.title}</h2>
                  <p className="mt-1 text-sm text-stone-500">Asset · ID: {selected.asset.assetId}</p>
                </div>
                <StatusPill tone={selected.asset.qaStatus === "passed" ? "green" : "amber"}>{selected.asset.qaStatus}</StatusPill>
              </div>
              <p className="mt-5 rounded-md border border-stone-200 bg-white p-4 text-sm leading-6 text-stone-700">{selected.asset.body}</p>
              <dl className="mt-5 grid gap-3 text-sm">
                <div className="flex justify-between gap-4"><dt className="font-semibold text-stone-950">Platform</dt><dd>{selected.asset.platform}</dd></div>
                <div className="flex justify-between gap-4"><dt className="font-semibold text-stone-950">Type</dt><dd>{selected.asset.contentType}</dd></div>
                <div className="flex justify-between gap-4"><dt className="font-semibold text-stone-950">Linked Source</dt><dd>{selected.record.editedArticle?.title ?? selected.record.articleDraft?.title ?? selected.record.aiEnrichment.fixture}</dd></div>
              </dl>
              <div className="mt-6 grid gap-2">
                <a className={primaryButton} href={`/social-atomiser/${encodeURIComponent(selected.record.matchId)}`}>Edit</a>
                <button className={secondaryButton} onClick={() => { saveSocialAsset(selected.record.matchId, { ...selected.asset, assetId: `${selected.asset.assetId}-copy`, title: `${selected.asset.title} copy`, qaStatus: "unchecked" }); refresh(); }} type="button">Duplicate</button>
                <button className={secondaryButton} onClick={() => { sendAssetsToPublishingQueue([selected.asset.assetId]); refresh(); }} type="button">Send to Queue</button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-stone-600">Select an asset to preview details.</p>
          )}
        </aside>
      </div>
    </div>
  );
}

export function ReportsWorkflow({ matchId }: { matchId?: string }) {
  const { error, isHydrated, isLoading, records, refresh } = useMatches();
  const deleteMatch = useMatchDeletion(matchId ?? "", "/reports");
  const [dateRange, setDateRange] = useState("current-session");
  const [toast, setToast] = useState("");
  const visibleRecords = records.filter((record) => !matchId || record.matchId === matchId);
  const reports = visibleRecords.map((record) => record.report).filter(Boolean);
  const totalAssets = visibleRecords.reduce((sum, record) => sum + (record.socialAssets?.length ?? 0), 0);
  const assetsPublished = visibleRecords.reduce((sum, record) => sum + (record.publishingItems ?? []).filter((item) => item.status === "published").length, 0);
  const articlesGenerated = visibleRecords.filter((record) => record.articleDraft || record.editedArticle).length;
  const metrics = [
    ["Matches Created", visibleRecords.length],
    ["Articles Generated", articlesGenerated],
    ["Assets Created", totalAssets],
    ["Published Assets", assetsPublished],
  ] as const;

  useEffect(() => {
    const storedToast = window.sessionStorage?.getItem("betkulture.matchday-os.toast");
    if (!storedToast) return;
    setToast(storedToast);
    window.sessionStorage?.removeItem("betkulture.matchday-os.toast");
  }, []);

  if (isLoading || !isHydrated) return <PageSkeleton />;
  if (error) return <ErrorState message={error} onRetry={refresh} />;

  return (
    <div className="space-y-5">
      {toast ? (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          {toast}
        </div>
      ) : null}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map(([label, value]) => (
          <div className="bk-panel bk-lift rounded-lg border border-stone-200 bg-white p-5 shadow-sm" key={label}>
            <p className="text-sm text-stone-500">{label}</p>
            <p className="mt-2 text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </section>
      <section className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="text-base font-semibold text-stone-950">{matchId ? "Individual Match Report" : "Recent Match Reports"}</h2>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm" onChange={(event) => setDateRange(event.target.value)} value={dateRange}>
              <option value="current-session">Current session</option>
              <option value="last-7-days">Last 7 days</option>
              <option value="last-30-days">Last 30 days</option>
            </select>
            <a className={secondaryButton} href={exportReportSummary(dateRange)}>Export Summary</a>
            <button className={primaryButton} onClick={() => { visibleRecords.forEach((record) => generateMatchReport(record.matchId)); refresh(); }} type="button">Refresh Reports</button>
            {matchId && visibleRecords[0] ? (
              <button
                className="inline-flex min-h-10 items-center gap-2 rounded-md border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
                onClick={deleteMatch.openDeleteDialog}
                type="button"
              >
                <AppIcon className="h-4 w-4" name="delete" />
                Delete Match
              </button>
            ) : null}
          </div>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="text-xs font-semibold uppercase text-stone-500">
              <tr className="border-b border-stone-200">
                <th className="px-3 py-3">Match</th>
                <th className="px-3 py-3">Article Status</th>
                <th className="px-3 py-3">Assets</th>
                <th className="px-3 py-3">QA Status</th>
                <th className="px-3 py-3">Publishing Status</th>
                <th className="px-3 py-3">Last Updated</th>
                <th className="px-3 py-3"> </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {visibleRecords.length === 0 ? (
                <tr><td className="px-3 py-8 text-center text-stone-500" colSpan={7}>No reports available for this period.</td></tr>
              ) : null}
              {visibleRecords.map((record) => {
                const report = reports.find((item) => item?.matchId === record.matchId);
                return (
                  <tr className="transition hover:bg-orange-50/50" key={record.matchId}>
                    <td className="px-3 py-4 font-semibold text-stone-950">{record.aiEnrichment.fixture}</td>
                    <td className="px-3 py-4"><StatusPill tone="green">{report?.articleStatus ?? record.articleDraft?.status ?? "Not started"}</StatusPill></td>
                    <td className="px-3 py-4">{report?.assetCount ?? record.socialAssets?.length ?? 0}</td>
                    <td className="px-3 py-4"><StatusPill tone="amber">{report?.qaStatus ?? "In QA"}</StatusPill></td>
                    <td className="px-3 py-4"><StatusPill tone="blue">{report?.publishingStatus ?? "Draft"}</StatusPill></td>
                    <td className="px-3 py-4">{new Date(record.updatedAt).toLocaleString()}</td>
                    <td className="px-3 py-4"><a aria-label={`Open report for ${record.aiEnrichment.fixture}`} href={`/reports/${encodeURIComponent(record.matchId)}`}>›</a></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <AppDialog
        footer={
          <div className="flex justify-end gap-2">
            <button className="min-h-10 rounded-md border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-800" onClick={deleteMatch.closeDeleteDialog} type="button">
              Cancel
            </button>
            <button
              className="min-h-10 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={deleteMatch.isDeleting}
              onClick={() => void deleteMatch.confirmDeleteMatch()}
              type="button"
            >
              {deleteMatch.isDeleting ? "Deleting..." : "Delete Match"}
            </button>
          </div>
        }
        onOpenChange={(open) => {
          if (!open) deleteMatch.closeDeleteDialog();
        }}
        open={deleteMatch.isOpen}
        size="sm"
        title="Delete this match?"
      >
        <div className="space-y-4 text-sm leading-6 text-stone-600">
          <p>This will remove the match record and its connected workflow data from the product. This action cannot be undone.</p>
          {deleteMatch.impact ? (
            <div className="rounded-md border border-stone-200 bg-stone-50 p-3 text-xs text-stone-600">
              Removes {deleteMatch.impact.assets} assets, {deleteMatch.impact.publishingItems} publishing items, {deleteMatch.impact.comments} comments, and related brief/draft/report data.
            </div>
          ) : null}
          {deleteMatch.error ? <p className="font-semibold text-red-700">{deleteMatch.error}</p> : null}
        </div>
      </AppDialog>
    </div>
  );
}

export function PublicHubWorkflow({ matchId }: { matchId?: string }) {
  const { isHydrated, isLoading, records } = useMatches();
  const publicRecords = records.filter((record) => ["published", "reported"].includes(record.status));
  const visibleRecords = matchId ? publicRecords.filter((record) => record.matchId === matchId) : publicRecords;

  if (isLoading || !isHydrated) return <PageSkeleton />;

  return (
    <div className="space-y-5">
      <section className="bk-panel rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-stone-950">Match context with uncertainty left visible.</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-stone-600">
          Public Hub shows only approved or published match content. Internal notes, raw Shepherd data, QA warnings, and unpublished drafts stay private.
        </p>
      </section>
      {visibleRecords.length === 0 ? (
        <EmptyState
          description="No approved or published match content is available yet."
          primaryAction={{ href: "/scorecard", label: "Open Scorecard" }}
          title="No public matches"
        />
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        {visibleRecords.map((record) => (
          <a className="bk-panel bk-lift rounded-lg border border-stone-200 bg-white p-5 shadow-sm transition" href={`/public-hub/${encodeURIComponent(record.matchId)}`} key={record.matchId}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="bk-accent-text text-xs font-semibold uppercase tracking-wide">{record.userInput.tournament}</p>
                <h2 className="mt-1 text-lg font-semibold text-stone-950">{record.aiEnrichment.fixture}</h2>
              </div>
              <StatusPill tone="green">Open match</StatusPill>
            </div>
            <p className="mt-3 text-sm leading-6 text-stone-600">{record.aiEnrichment.contentAngle}</p>
            <div className="mt-4 grid gap-2 text-sm text-stone-700 sm:grid-cols-2">
              <p><span className="font-semibold">BTG</span> {record.articleDraft ? "available" : "pending"}</p>
              <p><span className="font-semibold">ATG</span> {record.report ? "reviewed" : "pending"}</p>
            </div>
            <p className="mt-4 text-xs font-semibold text-stone-500">{record.aiEnrichment.responsibleNote}</p>
          </a>
        ))}
      </div>
      {matchId && visibleRecords[0] ? (
        <section className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-stone-950">Match Detail</h2>
          <div className="mt-4 grid gap-5 lg:grid-cols-2">
            <div>
              <h3 className="font-semibold text-stone-950">Pre-match summary</h3>
              <p className="mt-2 text-sm leading-6 text-stone-600">{visibleRecords[0].articleDraft?.sections.find((section) => section.id === "summary")?.body ?? visibleRecords[0].aiEnrichment.audienceDemand}</p>
              <h3 className="mt-4 font-semibold text-stone-950">Key battle</h3>
              <p className="mt-2 text-sm leading-6 text-stone-600">{visibleRecords[0].articleDraft?.sections.find((section) => section.id === "key-battle")?.body ?? visibleRecords[0].aiEnrichment.contentAngle}</p>
            </div>
            <div>
              <h3 className="font-semibold text-stone-950">Shepherd Match Angles</h3>
              <p className="mt-2 text-sm leading-6 text-stone-600">{visibleRecords[0].shepherdData?.summary.editorialTakeaways.join(" ") ?? visibleRecords[0].aiEnrichment.socialAngle}</p>
              <h3 className="mt-4 font-semibold text-stone-950">Betting IQ lesson</h3>
              <p className="mt-2 text-sm leading-6 text-stone-600">{visibleRecords[0].aiEnrichment.bettingIqConcept} is presented as education, not certainty.</p>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
