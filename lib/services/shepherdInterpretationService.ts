import {
  interpretShepherdRows,
  saveShepherdInterpretation,
  type MatchRecord,
  type SourceMap,
  type ShepherdInterpretationRecord,
} from "@/lib/masterWorkflow";
import { contextRetrievalService, type ContextDocument } from "@/lib/services/contextRetrievalService";
import { qualityGateService } from "@/lib/services/qualityGateService";
import {
  detectShepherdFixtureRows,
  extractSelectedMatchRows,
  formatShepherdNumber,
  mapShepherdColumns,
  mapShepherdOutcomeRows,
  type ShepherdMappedOutcomeRow,
  type ShepherdParsedSheet,
} from "@/lib/services/shepherdParserService";

function chanceFromSignal(row: ShepherdMappedOutcomeRow): ShepherdInterpretationRecord["interpretedRows"][number]["chanceRating"] {
  if (row.chanceRating) return row.chanceRating;
  const signal = row.totalSignal ?? row.eventOutcomePercentage;
  if (signal === undefined) return "MID CHANCE";
  if (signal >= 75) return "HIGH CHANCE";
  if (signal >= 50) return "MID CHANCE";
  return "LOW CHANCE";
}

function signalLabel(row: ShepherdMappedOutcomeRow) {
  return chanceFromSignal(row)
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function selectFixtureRows(
  cleanedRows: Array<Record<string, string>>,
  matchRecord: MatchRecord,
  selectedFixture?: string,
) {
  const groups = detectShepherdFixtureRows(cleanedRows);
  const fixtureNeedle = (selectedFixture || matchRecord.aiEnrichment.fixture).toLowerCase();
  const teamA = matchRecord.userInput.teamA.toLowerCase();
  const teamB = matchRecord.userInput.teamB.toLowerCase();
  const group = groups.find((candidate) => {
    const candidateFixture = candidate.fixture.toLowerCase();
    return candidateFixture === fixtureNeedle ||
      fixtureNeedle.includes(candidateFixture) ||
      (candidateFixture.includes(teamA) && candidateFixture.includes(teamB));
  }) ?? groups[0];

  return {
    detectedFixtures: groups.map((candidate) => candidate.fixture),
    fixture: group?.fixture ?? matchRecord.aiEnrichment.fixture,
    rows: group?.rows ?? (selectedFixture ? extractSelectedMatchRows(cleanedRows, selectedFixture) : cleanedRows),
    teamA: group?.teamA ?? matchRecord.userInput.teamA,
    teamB: group?.teamB ?? matchRecord.userInput.teamB,
    warnings: [
      ...(groups.length ? [] : ["Could not detect a fixture from this Shepherd data. Please check the pasted rows or upload the spreadsheet again."]),
      ...(group && group.rows.length < 3 ? ["Only part of this match was detected. Add Team A, Draw, and Team B rows for a complete interpretation."] : []),
    ],
  };
}

export function generateShepherdInterpretation(mappedRows: ShepherdMappedOutcomeRow[], matchRecord: MatchRecord) {
  const strongest = [...mappedRows].sort((a, b) =>
    (b.totalSignal ?? b.eventOutcomePercentage ?? -Infinity) -
    (a.totalSignal ?? a.eventOutcomePercentage ?? -Infinity),
  )[0];
  const highestMarket = [...mappedRows].sort((a, b) =>
    (b.marketViewPercentage ?? -Infinity) - (a.marketViewPercentage ?? -Infinity),
  )[0];

  return mappedRows.map((row) => {
    const outcome = row.outcome;
    const eventText = formatShepherdNumber(row.eventOutcomePercentage, "percent");
    const marketText = formatShepherdNumber(row.marketViewPercentage, "percent");
    const valueGapText = formatShepherdNumber(row.valueGap, "valueGap");
    const isStrongest = strongest?.outcome === outcome;
    const isHighestMarket = highestMarket?.outcome === outcome;

    let interpretation = `${outcome} sits at ${eventText} in the Shepherd event outcome read against ${marketText} market view, with a ${valueGapText} value gap.`;
    if (row.rowType === "draw" && isStrongest) {
      interpretation = "The draw row carries the strongest Shepherd signal, so the article should focus on match-state risk, possible tempo control, and why a reputation-led read may miss the middle outcome.";
    } else if ((row.valueGap ?? 0) > 2 && isStrongest) {
      interpretation = `${outcome} carries the stronger Shepherd-side signal, with the model reading higher than the market view. The article should explain why ${outcome} may deserve more attention than the public read suggests.`;
    } else if ((row.valueGap ?? 0) < -2 && isHighestMarket) {
      interpretation = `${outcome} may be receiving stronger market attention than the Shepherd read supports. The article should handle this as a public perception warning, not a certainty claim.`;
    } else if (Math.abs(row.valueGap ?? 999) <= 1) {
      interpretation = "Shepherd and market view are closely aligned here, which means this row is less about hidden value and more about confirming the expected match shape.";
    }

    const editorialAngle = row.rowType === "draw"
      ? `Frame ${matchRecord.aiEnrichment.fixture} around draw pressure, slow tempo risk, and why market perception may be underrating the middle outcome.`
      : `${matchRecord.aiEnrichment.fixture}: explain ${outcome} through the Shepherd signal, market perception gap, and the football context that still needs confirmation.`;

    return {
      editorialAngle,
      interpretation,
      riskNote: "This is football intelligence, not certainty. Confirm team news, tactical setup, and match context before drafting.",
    };
  });
}

export function createOrganisedShepherdTableRows(mappedRows: ShepherdMappedOutcomeRow[], matchRecord: MatchRecord) {
  const notes = generateShepherdInterpretation(mappedRows, matchRecord);
  return mappedRows.map((row, index) => ({
    advanced: {
      baselineProbability: formatShepherdNumber(row.baselineProbability, "percent"),
      certainty: row.certainty ?? "N/A",
      cp: formatShepherdNumber(row.cp, "percent"),
      indicator: row.indicator ?? "N/A",
      rawRow: row.rawRow,
      rhthScore: formatShepherdNumber(row.rhthScore),
      totalSignal: formatShepherdNumber(row.totalSignal),
    },
    editorialAngle: notes[index]?.editorialAngle ?? "",
    eventOutcome: formatShepherdNumber(row.eventOutcomePercentage, "percent"),
    interpretation: notes[index]?.interpretation ?? "",
    marketView: formatShepherdNumber(row.marketViewPercentage, "percent"),
    outcome: row.outcome,
    riskNote: notes[index]?.riskNote ?? "",
    rowType: row.rowType,
    signal: signalLabel(row),
    valueGap: formatShepherdNumber(row.valueGap, "valueGap"),
  }));
}

export function createShepherdMatchSummary(
  tableRows: ReturnType<typeof createOrganisedShepherdTableRows>,
  mappedRows: ShepherdMappedOutcomeRow[],
  fixture: string,
  teamA: string,
  teamB: string,
) {
  const strongest = [...mappedRows].sort((a, b) =>
    (b.totalSignal ?? b.eventOutcomePercentage ?? -Infinity) -
    (a.totalSignal ?? a.eventOutcomePercentage ?? -Infinity),
  )[0];
  const highestMarket = [...mappedRows].sort((a, b) =>
    (b.marketViewPercentage ?? -Infinity) - (a.marketViewPercentage ?? -Infinity),
  )[0];
  const positiveGap = [...mappedRows].filter((row) => (row.valueGap ?? -Infinity) > 0).sort((a, b) => (b.valueGap ?? 0) - (a.valueGap ?? 0))[0];
  const negativeGap = [...mappedRows].filter((row) => (row.valueGap ?? Infinity) < 0).sort((a, b) => (a.valueGap ?? 0) - (b.valueGap ?? 0))[0];
  const mainGap = positiveGap ?? negativeGap;
  const strongestRow = tableRows.find((row) => row.outcome === strongest?.outcome);

  return {
    articleUse: "Use this data to guide the Shepherd Match Angles section and the What Could Change The Read section.",
    biggestNegativeValueGap: negativeGap ? `${negativeGap.outcome} ${formatShepherdNumber(negativeGap.valueGap, "valueGap")}` : undefined,
    biggestPositiveValueGap: positiveGap ? `${positiveGap.outcome} ${formatShepherdNumber(positiveGap.valueGap, "valueGap")}` : undefined,
    editorialLead: strongest?.rowType === "draw"
      ? "Draw pressure and market perception gap should shape the match preview."
      : `${strongest?.outcome ?? "The leading signal"} should shape the preview, with uncertainty and team-news checks visible.`,
    fixture,
    highestMarketView: highestMarket ? highestMarket.outcome : "N/A",
    mainValueGap: mainGap ? `${mainGap.outcome} ${formatShepherdNumber(mainGap.valueGap, "valueGap")}` : "N/A",
    strongestSignal: strongestRow?.outcome ?? strongest?.outcome ?? "N/A",
    teamA,
    teamB,
  };
}

export function runShepherdInterpretationEngine(
  parsedSheet: ShepherdParsedSheet,
  matchRecord: MatchRecord,
  selectedFixture?: string,
  retrievedContext: ContextDocument[] = contextRetrievalService.loadQualitySamplesForStage("shepherd_interpretation", "shepherd_interpretation"),
): ShepherdInterpretationRecord {
  const cleanedRows = mapShepherdColumns(parsedSheet.cleanedRows);
  const selected = selectFixtureRows(cleanedRows, matchRecord, selectedFixture);
  const mappedRows = mapShepherdOutcomeRows(selected.rows, { teamA: selected.teamA, teamB: selected.teamB });

  if (mappedRows.length === 0) {
    throw new Error("Could not detect a fixture from this Shepherd data. Please check the pasted rows or upload the spreadsheet again.");
  }

  if (mappedRows.length < 3) {
    throw new Error("Only part of this match was detected. Add Team A, Draw, and Team B rows for a complete interpretation.");
  }

  const organisedTableRows = createOrganisedShepherdTableRows(mappedRows, matchRecord);
  const matchSummary = createShepherdMatchSummary(
    organisedTableRows,
    mappedRows,
    selected.fixture,
    selected.teamA,
    selected.teamB,
  );
  const generatedNotes = generateShepherdInterpretation(mappedRows, matchRecord);
  const interpretation = interpretShepherdRows(selected.rows, matchRecord);
  const interpretedRows: ShepherdInterpretationRecord["interpretedRows"] = mappedRows.map((row, index) => ({
    baselineProbability: row.baselineProbability,
    chanceRating: chanceFromSignal(row),
    editorialAngle: generatedNotes[index]?.editorialAngle ?? "",
    eventOutcomePercentage: row.eventOutcomePercentage,
    interpretation: generatedNotes[index]?.interpretation ?? "",
    line: row.indicator,
    marketScore: row.marketViewPercentage,
    marketViewPercentage: row.marketViewPercentage,
    modelScore: row.cp,
    outcomeTag: row.chanceRating ?? chanceFromSignal(row),
    riskNote: generatedNotes[index]?.riskNote ?? "",
    rowType: row.rowType,
    teamOrOutcome: row.outcome,
    totalSignal: row.totalSignal,
    valueGap: row.valueGap,
  }));
  const mappingWarnings = [
    ...parsedSheet.warnings,
    ...selected.warnings,
    ...(mappedRows.some((row) => row.eventOutcomePercentage === undefined || row.marketViewPercentage === undefined || row.valueGap === undefined)
      ? ["We found the match rows, but some Shepherd columns could not be mapped confidently. Please review the highlighted values before creating the article."]
      : []),
  ];
  const sourceMap: SourceMap = {
    articleBriefUsed: false,
    articleSourceObjectUsed: false,
    confidence: retrievedContext.length && mappedRows.length >= 3 ? "high" : "medium",
    liveSourcesUsed: [],
    matchEnrichmentUsed: true,
    matchRecordUsed: true,
    missingSources: [
      ...(retrievedContext.length ? [] : ["retrieved context"]),
      ...(mappedRows.length >= 3 ? [] : ["complete Team A/Draw/Team B Shepherd rows"]),
    ],
    qualitySamplesUsed: retrievedContext
      .filter((document) => document.tags.includes("sample") || document.tags.includes("pattern") || document.tags.includes("notes"))
      .map((document) => document.path),
    retrievedContextFiles: retrievedContext.map((document) => document.path),
    shepherdInterpretationUsed: true,
  };
  const qualityGate = qualityGateService.gradeOutputWithRubric(
    [
      matchSummary.strongestSignal,
      matchSummary.editorialLead,
      ...organisedTableRows.map((row) => `${row.outcome}: ${row.interpretation} ${row.riskNote}`),
    ].join("\n"),
    sourceMap,
    matchRecord,
  );

  return {
    ...interpretation,
    interpretedRows,
    mappingWarnings,
    matchSummary,
    organisedTableRows,
    parsedRows: cleanedRows,
    qualityGate,
    rawInput: parsedSheet.rawInput ?? parsedSheet.rawRows.map((row) => Object.values(row).filter(Boolean).join("\t")).join("\n"),
    sourceMap,
    summary: {
      ...interpretation.summary,
      articleUseNotes: [
        matchSummary.articleUse,
        `Strongest Shepherd signal: ${matchSummary.strongestSignal}.`,
        `Highest market view: ${matchSummary.highestMarketView}.`,
      ],
      drawRisk: interpretedRows.find((row) => row.rowType === "draw")?.riskNote ?? interpretation.summary.drawRisk,
      editorialTakeaways: organisedTableRows.map((row) => row.editorialAngle),
      publicMarketWarning: `${matchSummary.highestMarketView} has the highest market view. Treat that as perception context, not certainty.`,
      strongestSignal: matchSummary.strongestSignal,
      weakestSignal: [...interpretedRows].sort((a, b) =>
        (a.totalSignal ?? a.eventOutcomePercentage ?? Infinity) -
        (b.totalSignal ?? b.eventOutcomePercentage ?? Infinity),
      )[0]?.teamOrOutcome ?? "N/A",
    },
    xlsxExportUrl: parsedSheet.sourceFileName,
  };
}

export function interpretRows(rows: Array<Record<string, string>>, matchRecord: MatchRecord) {
  return runShepherdInterpretationEngine(
    { cleanedRows: rows, rawRows: rows, sourceType: "pasted", warnings: [] },
    matchRecord,
    matchRecord.aiEnrichment.fixture,
  );
}

export function generateEditorialAngles(interpretation: ShepherdInterpretationRecord) {
  return interpretation.summary.editorialTakeaways;
}

export function generateRiskNotes(interpretation: ShepherdInterpretationRecord) {
  return interpretation.interpretedRows.map((row) => row.riskNote);
}

export function generateArticleUseNotes(interpretation: ShepherdInterpretationRecord) {
  return interpretation.summary.articleUseNotes;
}

export const shepherdInterpretationService = {
  createOrganisedShepherdTableRows,
  createShepherdMatchSummary,
  generateArticleUseNotes,
  generateEditorialAngles,
  generateRiskNotes,
  generateShepherdInterpretation,
  interpretRows,
  runShepherdInterpretationEngine,
  save(matchId: string, interpretation: ShepherdInterpretationRecord) {
    return saveShepherdInterpretation(matchId, interpretation);
  },
  saveInterpretation: saveShepherdInterpretation,
};
