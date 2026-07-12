"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAutomationAction } from "@/hooks/useAutomationAction";
import { useMatch } from "@/hooks/useMasterWorkflow";
import { updateMatchById, type ArticleBrief, type MatchRecord, type ShepherdInterpretationRecord, type SourceMap } from "@/lib/masterWorkflow";
import { shepherdInterpretationService } from "@/lib/services/shepherdInterpretationService";
import {
  detectShepherdFixtureRows,
  parsePastedShepherdData,
  parseShepherdFile,
  type ShepherdParsedSheet,
} from "@/lib/services/shepherdParserService";

export function useShepherdInterpretation(matchId?: string) {
  const router = useRouter();
  const workflow = useMatch(matchId);
  const [error, setError] = useState<string | null>(null);
  const [interpretation, setInterpretation] = useState<ShepherdInterpretationRecord | undefined>(workflow.match?.shepherdData);
  const [isParsing, setIsParsing] = useState(false);
  const [isInterpreting, setIsInterpreting] = useState(false);
  const [parsedSheet, setParsedSheet] = useState<ShepherdParsedSheet>();
  const [rawInput, setRawInput] = useState(workflow.match?.shepherdData?.rawInput ?? "");
  const [selectedFixture, setSelectedFixture] = useState("");
  const [sourceMap, setSourceMap] = useState<SourceMap | undefined>(workflow.match?.shepherdData?.sourceMap);
  const createBriefAutomation = useAutomationAction<
    { matchRecord: MatchRecord; shepherdInterpretation: ShepherdInterpretationRecord },
    { articleBrief: ArticleBrief }
  >({ endpoint: "/api/automations/create-brief" });

  return useMemo(() => {
    const currentInterpretation = interpretation ?? workflow.match?.shepherdData;
    const parsedRows = parsedSheet?.cleanedRows ?? currentInterpretation?.parsedRows ?? [];
    const detectedFixtures = detectShepherdFixtureRows(parsedRows).map((fixture) => fixture.fixture);

    return {
      detectedFixtures,
      error,
      hasValidInterpretation: Boolean(currentInterpretation?.organisedTableRows?.length),
      interpretation: currentInterpretation,
      isInterpreting,
      isLoading: isParsing || isInterpreting,
      isParsing,
      mappingWarnings: currentInterpretation?.mappingWarnings ?? parsedSheet?.warnings ?? [],
      matchSummary: currentInterpretation?.matchSummary,
      organisedRows: currentInterpretation?.organisedTableRows ?? [],
      parsedRows,
      rawInput,
      selectedFixture,
      sourceMap,
      async uploadCsvOrXlsx(file?: File) {
        if (!file) return undefined;
        setIsParsing(true);
        setError(null);
        try {
          const sheet = await parseShepherdFile(file);
          setParsedSheet(sheet);
          setRawInput(sheet.rawRows.map((row) => Object.values(row).filter(Boolean).join("\t")).join("\n"));
          return sheet;
        } catch (caught) {
          setError(caught instanceof Error ? caught.message : "Could not parse Shepherd file.");
          return undefined;
        } finally {
          setIsParsing(false);
        }
      },
      parseInput() {
        setIsParsing(true);
        setError(null);
        try {
          const sheet = parsePastedShepherdData(rawInput);
          setParsedSheet(sheet);
          return sheet;
        } catch (caught) {
          setError(caught instanceof Error ? caught.message : "Could not parse pasted Shepherd data.");
          return undefined;
        } finally {
          setIsParsing(false);
        }
      },
      resetInterpretation() {
        setError(null);
        setInterpretation(undefined);
        setParsedSheet(undefined);
        setRawInput("");
        setSelectedFixture("");
        setSourceMap(undefined);
      },
      saveInterpretation(nextInterpretation: ShepherdInterpretationRecord = currentInterpretation as ShepherdInterpretationRecord) {
        if (!workflow.match || !nextInterpretation) {
          setError("Interpret Shepherd data before saving.");
          return undefined;
        }
        const saved = shepherdInterpretationService.saveInterpretation(workflow.match.matchId, nextInterpretation);
        workflow.refresh();
        return saved;
      },
      selectFixture(fixture: string) {
        setSelectedFixture(fixture);
      },
      setRawInput,
      interpretMatch(sheetInput?: ShepherdParsedSheet) {
        if (!workflow.match) {
          setError("Match record is required before Shepherd interpretation.");
          return undefined;
        }
        setIsInterpreting(true);
        setError(null);
        try {
          const sheet = sheetInput ?? parsedSheet ?? parsePastedShepherdData(rawInput);
          const next = shepherdInterpretationService.runShepherdInterpretationEngine(
            sheet,
            workflow.match,
            selectedFixture,
          );
          shepherdInterpretationService.saveInterpretation(workflow.match.matchId, next);
          setInterpretation(next);
          setSourceMap(next.sourceMap);
          workflow.refresh();
          return next;
        } catch (caught) {
          setError(caught instanceof Error ? caught.message : "Shepherd interpretation failed.");
          return undefined;
        } finally {
          setIsInterpreting(false);
        }
      },
      async createArticle() {
        if (!workflow.match) {
          setError("Match record is required before creating an article brief.");
          return undefined;
        }
        const shepherdData = currentInterpretation ?? workflow.match.shepherdData;
        if (!shepherdData) {
          setError("Interpret Shepherd data before creating an article.");
          return undefined;
        }
        try {
          const result = await createBriefAutomation.run({
            matchRecord: { ...workflow.match, shepherdData },
            shepherdInterpretation: shepherdData,
          });
          updateMatchById(workflow.match.matchId, {
            articleBrief: result.articleBrief,
            articleDraft: undefined,
            status: "article_generated",
          });
          router.push(`/article-editor/${encodeURIComponent(workflow.match.matchId)}`);
          return result;
        } catch (caught) {
          setError(caught instanceof Error ? caught.message : "Brief creation failed quality checks.");
          return undefined;
        }
      },
    };
  }, [createBriefAutomation, error, interpretation, isInterpreting, isParsing, parsedSheet, rawInput, router, selectedFixture, sourceMap, workflow]);
}
