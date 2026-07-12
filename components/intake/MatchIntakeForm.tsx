"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { StatusPill } from "@/components/shared/StatusPill";
import { CardActionFooter, PrimaryWorkflowButton } from "@/components/shared/WorkflowActions";
import { useMatchEnrichment } from "@/hooks/useMatchEnrichment";
import {
  bettingIqConceptTaxonomy,
  createInitialMatchRecord,
  createPreviewMatchId,
  getMatchById,
  internalLinkLibrary,
  saveMatchRecord,
  updateMatchById,
  type MatchRecord,
  type MatchUserInput,
} from "@/lib/masterWorkflow";

const tournamentOptions = [
  "World Cup",
  "Premier League",
  "Champions League",
  "La Liga",
  "Serie A",
];

type MatchIntakeFormProps = {
  initialMatchId?: string;
};

export type SourceCheckKey =
  | "fixture"
  | "kickoff"
  | "venue"
  | "teamNews"
  | "responsible";

export type MatchIntakeState = {
  audienceRelevance: string;
  contentAngle: string;
  fixture: string;
  internalLinks: string;
  keyNarrative: string;
  kickoff: string;
  operatorProofNote: string;
  priorityScore: number;
  priorityTier: "S-tier" | "A-tier" | "B-tier" | "C-tier";
  responsibleNote: string;
  round: string;
  sourceChecks: Record<SourceCheckKey, boolean>;
  targetGeo: string;
  tournament: string;
  venue: string;
};

const emptyInput: MatchUserInput = {
  kickoffTime: "",
  matchDate: "",
  optionalNotes: "",
  round: "",
  sourceLinks: [],
  targetGeo: "",
  teamA: "",
  teamB: "",
  tournament: "",
  venue: "",
};

function freshEmptyInput(): MatchUserInput {
  return {
    ...emptyInput,
    sourceLinks: [],
  };
}

function cloneInput(input: MatchUserInput): MatchUserInput {
  return {
    ...input,
    sourceLinks: [...(input.sourceLinks ?? [])],
  };
}

function isEmptyInput(input: MatchUserInput) {
  return (
    input.kickoffTime.trim().length === 0 &&
    input.matchDate.trim().length === 0 &&
    (input.optionalNotes ?? "").trim().length === 0 &&
    input.round.trim().length === 0 &&
    (input.sourceLinks ?? []).length === 0 &&
    input.targetGeo.trim().length === 0 &&
    input.teamA.trim().length === 0 &&
    input.teamB.trim().length === 0 &&
    input.tournament.trim().length === 0 &&
    input.venue.trim().length === 0
  );
}

function getDraftKey(initialMatchId?: string) {
  return `betkulture.matchday-os.match-intake.${initialMatchId ?? "new"}`;
}

const requiredFields: Array<keyof MatchUserInput> = [
  "tournament",
  "round",
  "matchDate",
  "kickoffTime",
  "venue",
  "teamA",
  "teamB",
  "targetGeo",
];

function FieldLabel({ children, required }: {
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <label className="flex items-center gap-1 text-xs font-bold text-stone-700">
      <span>{children}</span>
      {required ? <span className="text-red-500">*</span> : null}
    </label>
  );
}

function inputClasses(hasError = false) {
  return [
    "h-12 w-full rounded-md border bg-white/95 px-4 text-sm text-stone-950 outline-none transition focus:ring-2",
    hasError
      ? "border-red-300 focus:border-red-700 focus:ring-red-100"
      : "border-stone-300 focus:border-orange-400 focus:ring-orange-100",
  ].join(" ");
}

function textareaClasses(hasError = false) {
  return [
    "min-h-16 w-full rounded-md border bg-white/95 px-4 py-3 text-sm leading-6 text-stone-950 outline-none transition focus:ring-2",
    hasError
      ? "border-red-300 focus:border-red-700 focus:ring-red-100"
      : "border-stone-300 focus:border-orange-400 focus:ring-orange-100",
  ].join(" ");
}

export function MatchIntakeForm({ initialMatchId }: MatchIntakeFormProps) {
  const router = useRouter();
  const enrichment = useMatchEnrichment();
  const draftKey = useMemo(() => getDraftKey(initialMatchId), [initialMatchId]);
  const [userInput, setUserInput] = useState<MatchUserInput>(() => freshEmptyInput());
  const [generatedInput, setGeneratedInput] = useState<MatchUserInput>();
  const [aiEnrichment, setAiEnrichment] = useState<MatchRecord["aiEnrichment"]>();
  const [attemptedGenerate, setAttemptedGenerate] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [saveNotice, setSaveNotice] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [savedId, setSavedId] = useState<string>();
  const generationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (initialMatchId) {
      const existing = getMatchById(initialMatchId);
      if (!existing) return;
      setUserInput(cloneInput(existing.userInput));
      setGeneratedInput(cloneInput(existing.userInput));
      setAiEnrichment(existing.aiEnrichment);
      setSavedId(existing.matchId);
      return;
    }

    try {
      const stored = window.localStorage.getItem(draftKey);
      if (stored) {
        setUserInput(JSON.parse(stored) as MatchUserInput);
      }
    } catch {
      setUserInput(freshEmptyInput());
    }
  }, [draftKey, initialMatchId]);

  useEffect(() => {
    if (initialMatchId || typeof window === "undefined") return;

    if (isEmptyInput(userInput)) {
      window.localStorage.removeItem(draftKey);
      return;
    }

    window.localStorage.setItem(draftKey, JSON.stringify(userInput));
  }, [draftKey, initialMatchId, userInput]);

  useEffect(() => {
    return () => {
      if (generationTimer.current) {
        clearTimeout(generationTimer.current);
      }
    };
  }, []);

  const missingFields = useMemo(
    () =>
      requiredFields.filter((field) => {
        const value = userInput[field];
        return typeof value === "string" && value.trim().length === 0;
      }),
    [userInput],
  );
  const previewMatchId = useMemo(() => createPreviewMatchId(userInput), [userInput]);

  function updateInput(field: keyof MatchUserInput, value: string) {
    setSaveNotice("");
    setUserInput((current) => ({
      ...current,
      [field]: field === "sourceLinks" ? value.split("\n").map((link) => link.trim()).filter(Boolean) : value,
    }));
  }

  function updateAi<Field extends keyof MatchRecord["aiEnrichment"]>(
    field: Field,
    value: MatchRecord["aiEnrichment"][Field],
  ) {
    setAiEnrichment((current) =>
      current
        ? {
            ...current,
            [field]: value,
          }
        : current,
    );
  }

  function updateGeneratedInput(field: keyof MatchUserInput, value: string) {
    setGeneratedInput((current) => current ? { ...current, [field]: value } : current);
  }

  function showError(field: keyof MatchUserInput) {
    return attemptedGenerate && missingFields.includes(field);
  }

  function handleGenerate() {
    setAttemptedGenerate(true);
    setSaveNotice("");
    if (generationTimer.current) {
      clearTimeout(generationTimer.current);
    }

    if (missingFields.length > 0) return;
    const snapshot = cloneInput(userInput);
    setIsGenerating(true);
    setGeneratedInput(undefined);
    setAiEnrichment(undefined);
    setSavedId(undefined);

    generationTimer.current = setTimeout(() => {
      const generated = enrichment.generateMatchRecord(snapshot);
      const nextEnrichment = generated?.enrichment;
      if (!nextEnrichment) {
        setIsGenerating(false);
        generationTimer.current = null;
        return;
      }
      setGeneratedInput(snapshot);
      setAiEnrichment(nextEnrichment);
      setAttemptedGenerate(false);
      setIsGenerating(false);
      window.localStorage.removeItem(draftKey);
      generationTimer.current = null;
    }, 650);
  }

  async function attachLiveResearch(record: MatchRecord) {
    try {
      const response = await fetch("/api/research/match", {
        body: JSON.stringify({
          forceRefresh: true,
          matchRecord: record,
          researchPurpose: "match_intake",
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      const body = await response.json();
      if (!response.ok) return record;
      return {
        ...record,
        aiIntelligenceBriefs: body.aiIntelligenceBrief ? [
          body.aiIntelligenceBrief,
          ...(record.aiIntelligenceBriefs ?? []),
        ].slice(0, 12) : record.aiIntelligenceBriefs,
        aiEnrichment: {
          ...record.aiEnrichment,
          sourceMap: body.sourceMap ?? record.aiEnrichment.sourceMap,
        },
        liveDataBundles: body.liveDataBundle ? [
          body.liveDataBundle,
          ...(record.liveDataBundles ?? []),
        ].slice(0, 12) : record.liveDataBundles,
      } satisfies MatchRecord;
    } catch {
      return record;
    }
  }

  async function handleSaveAndContinue() {
    if (isGenerating) {
      setSaveNotice("Generation is still running. The review details will unlock in a moment.");
      return;
    }

    if (!generatedInput || !aiEnrichment) {
      setSaveNotice("Generate the match record before saving so the review details are locked.");
      return;
    }

    setIsSaving(true);
    setSaveNotice("Running source checks before opening Shepherd...");

    if (initialMatchId) {
      const existing = getMatchById(initialMatchId);
      const draftRecord = existing ? {
        ...existing,
        aiEnrichment,
        status: "intake_saved",
        userInput: generatedInput,
        updatedAt: new Date().toISOString(),
      } satisfies MatchRecord : undefined;
      const nextRecord = draftRecord ? await attachLiveResearch(draftRecord) : undefined;
      const updated = updateMatchById(initialMatchId, nextRecord ?? {
        aiEnrichment,
        status: "intake_saved",
        userInput: generatedInput,
      });
      const nextId = updated?.matchId ?? initialMatchId;
      setSavedId(nextId);
      setIsSaving(false);
      router.push(`/shepherd-interpretation/${encodeURIComponent(nextId)}`);
      return;
    }

    const record = await attachLiveResearch(createInitialMatchRecord(generatedInput, aiEnrichment));
    saveMatchRecord(record);
    setSavedId(record.matchId);
    setIsSaving(false);
    router.push(`/shepherd-interpretation/${encodeURIComponent(record.matchId)}`);
  }

  return (
    <div className="space-y-5">
      <section className="bk-panel rounded-lg border border-stone-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--bk-orange-soft)] text-lg font-bold text-[var(--bk-orange)]">1</span>
              <h2 className="text-xl font-bold text-stone-950">Match Details</h2>
            </div>
            <p className="mt-3 text-sm text-stone-600">All required fields are marked <span className="text-red-500">*</span></p>
          </div>
        </div>

        <div className="mt-6 grid gap-x-7 gap-y-5 md:grid-cols-2 xl:grid-cols-4">
          <div className="space-y-2">
            <FieldLabel required>Tournament</FieldLabel>
            <select
              className={inputClasses(showError("tournament"))}
              onChange={(event) => updateInput("tournament", event.target.value)}
              value={userInput.tournament}
            >
              <option value="">Select tournament</option>
              {tournamentOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <FieldLabel required>Round</FieldLabel>
            <input
              className={inputClasses(showError("round"))}
              onChange={(event) => updateInput("round", event.target.value)}
              value={userInput.round}
            />
          </div>
          <div className="space-y-2">
            <FieldLabel required>Match date</FieldLabel>
            <input
              className={inputClasses(showError("matchDate"))}
              onChange={(event) => updateInput("matchDate", event.target.value)}
              type="date"
              value={userInput.matchDate}
            />
          </div>
          <div className="space-y-2">
            <FieldLabel required>Kickoff time</FieldLabel>
            <input
              className={inputClasses(showError("kickoffTime"))}
              onChange={(event) => updateInput("kickoffTime", event.target.value)}
              type="time"
              value={userInput.kickoffTime}
            />
          </div>
          <div className="space-y-2">
            <FieldLabel required>Team A</FieldLabel>
            <input
              className={inputClasses(showError("teamA"))}
              onChange={(event) => updateInput("teamA", event.target.value)}
              value={userInput.teamA}
            />
          </div>
          <div className="space-y-2">
            <FieldLabel required>Team B</FieldLabel>
            <input
              className={inputClasses(showError("teamB"))}
              onChange={(event) => updateInput("teamB", event.target.value)}
              value={userInput.teamB}
            />
          </div>
          <div className="space-y-2">
            <FieldLabel required>Venue</FieldLabel>
            <input
              className={inputClasses(showError("venue"))}
              onChange={(event) => updateInput("venue", event.target.value)}
              value={userInput.venue}
            />
          </div>
          <div className="space-y-2">
            <FieldLabel required>Target geo</FieldLabel>
            <input
              className={inputClasses(showError("targetGeo"))}
              onChange={(event) => updateInput("targetGeo", event.target.value)}
              value={userInput.targetGeo}
            />
          </div>
          <div className="space-y-2 xl:col-span-2">
            <FieldLabel>Optional notes</FieldLabel>
            <textarea
              className={textareaClasses()}
              onChange={(event) => updateInput("optionalNotes", event.target.value)}
              value={userInput.optionalNotes}
            />
          </div>
        </div>

        {attemptedGenerate && missingFields.length > 0 ? (
          <p className="mt-4 text-sm font-semibold text-red-700">
            Complete the required factual fields before generating a match record.
          </p>
        ) : null}

        <CardActionFooter align="right">
          <PrimaryWorkflowButton
            disabled={isGenerating}
            isLoading={isGenerating}
            label={isGenerating ? "Generating..." : "Generate Match Record"}
            onClick={handleGenerate}
          />
        </CardActionFooter>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_25rem]">
      <section className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm xl:col-span-2">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--bk-orange-soft)] text-lg font-bold text-[var(--bk-orange)]">2</span>
              <h2 className="text-xl font-bold text-stone-950">Match Records</h2>
            </div>
          </div>
          <StatusPill tone={aiEnrichment ? "green" : isGenerating ? "amber" : "stone"}>
            {aiEnrichment ? "Generated" : isGenerating ? "Running" : "Waiting"}
          </StatusPill>
        </div>

        {isGenerating ? (
          <div className="mt-6 flex items-center gap-3 rounded-md border border-orange-200 bg-orange-50/70 p-6 text-sm font-semibold text-orange-800">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-orange-200 border-t-orange-600" />
            Building AI match record suggestions from the intake data.
          </div>
        ) : aiEnrichment ? (
          <div className="mt-6 space-y-7">
            <div>
              <h3 className="text-sm font-bold text-stone-950">Match Identity</h3>
              <div className="mt-3 grid gap-4 lg:grid-cols-2">
                <div className="space-y-2">
                  <FieldLabel>Fixture</FieldLabel>
                  <input className={inputClasses()} onChange={(event) => updateAi("fixture", event.target.value)} value={aiEnrichment.fixture} />
                </div>
                <div className="space-y-2">
                  <FieldLabel>Match ID preview</FieldLabel>
                  <input className={inputClasses()} onChange={(event) => updateAi("previewMatchId", event.target.value)} value={aiEnrichment.previewMatchId} />
                </div>
                {generatedInput ? (
                  <>
                    <div className="space-y-2">
                      <FieldLabel>Tournament</FieldLabel>
                      <input className={inputClasses()} onChange={(event) => updateGeneratedInput("tournament", event.target.value)} value={generatedInput.tournament} />
                    </div>
                    <div className="space-y-2">
                      <FieldLabel>Round</FieldLabel>
                      <input className={inputClasses()} onChange={(event) => updateGeneratedInput("round", event.target.value)} value={generatedInput.round} />
                    </div>
                    <div className="space-y-2">
                      <FieldLabel>Date</FieldLabel>
                      <input className={inputClasses()} onChange={(event) => updateGeneratedInput("matchDate", event.target.value)} type="date" value={generatedInput.matchDate} />
                    </div>
                    <div className="space-y-2">
                      <FieldLabel>Kickoff time</FieldLabel>
                      <input className={inputClasses()} onChange={(event) => updateGeneratedInput("kickoffTime", event.target.value)} type="time" value={generatedInput.kickoffTime} />
                    </div>
                    <div className="space-y-2">
                      <FieldLabel>Venue</FieldLabel>
                      <input className={inputClasses()} onChange={(event) => updateGeneratedInput("venue", event.target.value)} value={generatedInput.venue} />
                    </div>
                    <div className="space-y-2">
                      <FieldLabel>Target geo</FieldLabel>
                      <input className={inputClasses()} onChange={(event) => updateGeneratedInput("targetGeo", event.target.value)} value={generatedInput.targetGeo} />
                    </div>
                  </>
                ) : null}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold text-stone-950">Editorial Strategy</h3>
              <div className="mt-3 grid gap-4 lg:grid-cols-2">
                <div className="space-y-2 lg:col-span-2">
                  <FieldLabel>Content angle</FieldLabel>
                  <textarea className={textareaClasses()} onChange={(event) => updateAi("contentAngle", event.target.value)} value={aiEnrichment.contentAngle} />
                </div>
                <div className="space-y-2">
                  <FieldLabel>Audience demand</FieldLabel>
                  <textarea className={textareaClasses()} onChange={(event) => updateAi("audienceDemand", event.target.value)} value={aiEnrichment.audienceDemand} />
                </div>
                <div className="space-y-2">
                  <FieldLabel>African/Nigerian relevance</FieldLabel>
                  <textarea className={textareaClasses()} onChange={(event) => updateAi("africanNigerianRelevance", event.target.value)} value={aiEnrichment.africanNigerianRelevance} />
                </div>
                <div className="space-y-2">
                  <FieldLabel>Betting IQ concept</FieldLabel>
                  <select className={inputClasses()} onChange={(event) => updateAi("bettingIqConcept", event.target.value)} value={aiEnrichment.bettingIqConcept}>
                    {bettingIqConceptTaxonomy.map((concept) => <option key={concept}>{concept}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <FieldLabel>Key battle</FieldLabel>
                  <textarea className={textareaClasses()} onChange={(event) => updateAi("keyBattle", event.target.value)} value={aiEnrichment.keyBattle ?? ""} />
                </div>
                <div className="space-y-2 lg:col-span-2">
                  <FieldLabel>Match narrative</FieldLabel>
                  <textarea className={textareaClasses()} onChange={(event) => updateAi("matchNarrative", event.target.value)} value={aiEnrichment.matchNarrative ?? ""} />
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold text-stone-950">SEO and Article Guidance</h3>
              <div className="mt-3 grid gap-4 lg:grid-cols-2">
                <div className="space-y-2">
                  <FieldLabel>Primary keyword</FieldLabel>
                  <input className={inputClasses()} onChange={(event) => updateAi("primaryKeyword", event.target.value)} value={aiEnrichment.primaryKeyword ?? ""} />
                </div>
                <div className="space-y-2">
                  <FieldLabel>Secondary keywords</FieldLabel>
                  <textarea className={textareaClasses()} onChange={(event) => updateAi("secondaryKeywords", event.target.value.split("\n").filter(Boolean))} value={(aiEnrichment.secondaryKeywords ?? []).join("\n")} />
                </div>
                <div className="space-y-2">
                  <FieldLabel>Search intent</FieldLabel>
                  <textarea className={textareaClasses()} onChange={(event) => updateAi("seoOpportunity", event.target.value)} value={aiEnrichment.seoOpportunity ?? ""} />
                </div>
                <div className="space-y-2">
                  <FieldLabel>Suggested SEO title</FieldLabel>
                  <input className={inputClasses()} onChange={(event) => updateAi("suggestedSeoTitle", event.target.value)} value={aiEnrichment.suggestedSeoTitle ?? ""} />
                </div>
                <div className="space-y-2 lg:col-span-2">
                  <FieldLabel>Suggested meta description</FieldLabel>
                  <textarea className={textareaClasses()} onChange={(event) => updateAi("suggestedMetaDescription", event.target.value)} value={aiEnrichment.suggestedMetaDescription ?? ""} />
                </div>
                <div className="space-y-2 lg:col-span-2">
                  <FieldLabel>Internal link targets</FieldLabel>
                  <div className="grid gap-2 md:grid-cols-2">
                    {internalLinkLibrary.map((link) => {
                      const selected = aiEnrichment.internalLinkTargets.some((item) => item.url === link.url);
                      return (
                        <label className="flex items-start gap-3 rounded-md border border-stone-200 bg-stone-50 p-3 text-sm" key={link.url}>
                          <input
                            checked={selected}
                            className="mt-1 h-4 w-4 accent-emerald-800"
                            onChange={(event) => {
                              const nextTargets = event.target.checked
                                ? [...aiEnrichment.internalLinkTargets, { ...link, reason: `${link.label} supports the article's Betting IQ lesson.` }]
                                : aiEnrichment.internalLinkTargets.filter((item) => item.url !== link.url);
                              updateAi("internalLinkTargets", nextTargets);
                            }}
                            type="checkbox"
                          />
                          <span>
                            <span className="block font-semibold text-stone-950">{link.label}</span>
                            <span className="text-stone-500">{link.url}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
                <div className="space-y-2 lg:col-span-2">
                  <FieldLabel>Source checks</FieldLabel>
                  <textarea className={textareaClasses()} onChange={(event) => updateAi("requiredSourceChecks", event.target.value.split("\n").filter(Boolean))} value={aiEnrichment.requiredSourceChecks.join("\n")} />
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold text-stone-950">Shepherd/content preparation</h3>
              <div className="mt-3 grid gap-4 lg:grid-cols-2">
                <div className="space-y-2">
                  <FieldLabel>Shepherd data needed</FieldLabel>
                  <textarea className={textareaClasses()} onChange={(event) => updateAi("shepherdDataNeeded", event.target.value)} value={aiEnrichment.shepherdDataNeeded ?? ""} />
                </div>
                <div className="space-y-2">
                  <FieldLabel>Model question to answer</FieldLabel>
                  <textarea className={textareaClasses()} onChange={(event) => updateAi("modelQuestionToAnswer", event.target.value)} value={aiEnrichment.modelQuestionToAnswer ?? ""} />
                </div>
                <div className="space-y-2">
                  <FieldLabel>Risk or uncertainty angle</FieldLabel>
                  <textarea className={textareaClasses()} onChange={(event) => updateAi("riskOrUncertaintyAngle", event.target.value)} value={aiEnrichment.riskOrUncertaintyAngle ?? ""} />
                </div>
                <div className="space-y-2">
                  <FieldLabel>What could change the read</FieldLabel>
                  <textarea className={textareaClasses()} onChange={(event) => updateAi("whatCouldChangeTheRead", event.target.value)} value={aiEnrichment.whatCouldChangeTheRead ?? ""} />
                </div>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold text-stone-950">Social &amp; Design</h3>
              <div className="mt-3 grid gap-4 lg:grid-cols-2">
                <div className="space-y-2">
                  <FieldLabel>Social angle</FieldLabel>
                  <textarea
                    className={textareaClasses()}
                    onChange={(event) => updateAi("socialAngle", event.target.value)}
                    value={aiEnrichment.socialAngle}
                  />
                </div>
                <div className="space-y-2">
                  <FieldLabel>Community angle</FieldLabel>
                  <textarea
                    className={textareaClasses()}
                    onChange={(event) => updateAi("communityAngle", event.target.value)}
                    value={aiEnrichment.communityAngle}
                  />
                </div>
                <div className="space-y-2 lg:col-span-2">
                  <FieldLabel>Design brief direction</FieldLabel>
                  <textarea
                    className={textareaClasses()}
                    onChange={(event) => updateAi("designBriefDirection", event.target.value)}
                    value={aiEnrichment.designBriefDirection}
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-md border border-dashed border-orange-200 bg-orange-50/50 p-6 text-sm text-stone-600">
            Generate a match record to unlock concise editable production suggestions.
          </div>
        )}
        {saveNotice ? <p className="mt-4 text-right text-sm font-semibold text-orange-700">{saveNotice}</p> : null}
        <CardActionFooter align="right">
          <PrimaryWorkflowButton
            disabled={isGenerating || isSaving || !generatedInput || !aiEnrichment}
            isLoading={isGenerating || isSaving}
            label={isSaving ? "Checking sources..." : isGenerating ? "Preparing..." : "Save & Continue"}
            onClick={handleSaveAndContinue}
          />
        </CardActionFooter>
      </section>
      </div>
    </div>
  );
}
