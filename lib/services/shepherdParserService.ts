export type ShepherdParsedSheet = {
  cleanedRows: Array<Record<string, string>>;
  rawInput?: string;
  rawRows: Array<Record<string, string>>;
  sourceFileName?: string;
  sourceType: "csv" | "xlsx" | "pasted";
  warnings: string[];
};

export type ShepherdMappedOutcomeRow = {
  baselineProbability?: number;
  certainty?: string;
  chanceRating?: "LOW CHANCE" | "MID CHANCE" | "HIGH CHANCE";
  cp?: number;
  eventOutcomePercentage?: number;
  indicator?: string;
  marketViewPercentage?: number;
  outcome: string;
  rawRow: string;
  rhthScore?: number;
  rowType: "teamA" | "draw" | "teamB";
  totalSignal?: number;
  valueGap?: number;
};

export type ShepherdFixtureGroup = {
  fixture: string;
  rows: Array<Record<string, string>>;
  teamA: string;
  teamB: string;
  warnings: string[];
};

type ZipEntry = {
  compressedSize: number;
  compressionMethod: number;
  dataOffset: number;
  fileName: string;
  uncompressedSize: number;
};

function parseDelimitedLine(line: string, delimiter: string) {
  const cells: string[] = [];
  let current = "";
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    const next = line[index + 1];

    if (character === '"' && quoted && next === '"') {
      current += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === delimiter && !quoted) {
      cells.push(current.trim());
      current = "";
    } else {
      current += character;
    }
  }

  cells.push(current.trim());
  return cells;
}

function rowsFromMatrix(matrix: string[][]) {
  const [headers = [], ...body] = matrix;
  const normalisedHeaders = headers.map((header, index) => header.trim() || `col${index + 1}`);

  return body
    .filter((row) => row.some((cell) => cell.trim()))
    .map((row) =>
      Object.fromEntries(
        normalisedHeaders.map((header, index) => [header, row[index]?.trim() ?? ""]),
      ),
    );
}

function isDateToken(value: string) {
  return /^\d{1,4}[/-]\d{1,2}[/-]\d{1,4}$/.test(value.trim());
}

function isNumericToken(value: string) {
  return /^[+-]?\d+(?:\.\d+)?%?$/.test(value.trim());
}

function tokenizeShepherdLine(line: string) {
  const trimmed = line.trim();
  if (!trimmed) return [];
  if (trimmed.includes("\t")) return trimmed.split("\t").map((token) => token.trim()).filter(Boolean);
  if (trimmed.includes(",")) return parseDelimitedLine(trimmed, ",").filter(Boolean);
  return trimmed.split(/\s+/).map((token) => token.trim()).filter(Boolean);
}

function rowToRawLine(row: Record<string, string>) {
  return row.__rawLine || Object.values(row).filter(Boolean).join(" ");
}

function rowToTokens(row: Record<string, string>) {
  return row.__tokens ? row.__tokens.split("\t").filter(Boolean) : tokenizeShepherdLine(rowToRawLine(row));
}

function normaliseOutcomeName(value: string) {
  const cleaned = value.replace(/_/g, " ").replace(/\s+/g, " ").trim();
  return /^vs$/i.test(cleaned) ? "Draw" : cleaned;
}

function numberFromToken(value: string | undefined) {
  if (!value || !isNumericToken(value)) return undefined;
  const parsed = Number(value.replace("%", ""));
  return Number.isFinite(parsed) ? parsed : undefined;
}

function chanceRatingFromText(text: string): ShepherdMappedOutcomeRow["chanceRating"] | undefined {
  if (/high\s+chance/i.test(text)) return "HIGH CHANCE";
  if (/mid\s+chance|medium\s+chance/i.test(text)) return "MID CHANCE";
  if (/low\s+chance/i.test(text)) return "LOW CHANCE";
  return undefined;
}

function inferOutcomeFromTokens(tokens: string[]) {
  const firstMeaningful = tokens.find((token) => !isDateToken(token));
  if (firstMeaningful && /^vs$/i.test(firstMeaningful)) return "Draw";
  const textTokens: string[] = [];

  for (const token of tokens) {
    if (isDateToken(token)) continue;
    if (isNumericToken(token)) break;
    if (/^(yes|no|low|mid|medium|high|chance|results?|indicator)$/i.test(token)) continue;
    textTokens.push(token);
  }

  return normaliseOutcomeName(textTokens.join(" "));
}

function rowHasSignal(row: Record<string, string>) {
  const raw = rowToRawLine(row);
  const tokens = rowToTokens(row);
  return tokens.some(isNumericToken) && Boolean(inferOutcomeFromTokens(tokens) || raw.match(/low chance|mid chance|high chance/i));
}

export function parseShepherdInput(rawInput: string): Array<Record<string, string>> {
  const lines = rawInput
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.map((line, rowIndex) => {
    const tokens = tokenizeShepherdLine(line);
    return Object.fromEntries([
      ["__rawLine", line],
      ["__rowIndex", String(rowIndex)],
      ["__tokens", tokens.join("\t")],
      ...tokens.map((token, index) => [`col${index + 1}`, token]),
    ]);
  });
}

export function parseDelimitedText(input: string): Array<Record<string, string>> {
  const lines = input.split(/\r?\n/).filter((line) => line.trim());
  if (lines.length === 0) return [];
  const delimiter = lines[0].includes("\t") ? "\t" : ",";
  return rowsFromMatrix(lines.map((line) => parseDelimitedLine(line, delimiter)));
}

function findZipEntries(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocdOffset = -1;

  for (let index = bytes.length - 22; index >= 0; index -= 1) {
    if (view.getUint32(index, true) === 0x06054b50) {
      eocdOffset = index;
      break;
    }
  }

  if (eocdOffset < 0) throw new Error("Workbook central directory was not found.");

  const entryCount = view.getUint16(eocdOffset + 10, true);
  let cursor = view.getUint32(eocdOffset + 16, true);
  const entries: ZipEntry[] = [];

  for (let entryIndex = 0; entryIndex < entryCount; entryIndex += 1) {
    if (view.getUint32(cursor, true) !== 0x02014b50) break;
    const compressionMethod = view.getUint16(cursor + 10, true);
    const compressedSize = view.getUint32(cursor + 20, true);
    const uncompressedSize = view.getUint32(cursor + 24, true);
    const fileNameLength = view.getUint16(cursor + 28, true);
    const extraLength = view.getUint16(cursor + 30, true);
    const commentLength = view.getUint16(cursor + 32, true);
    const localHeaderOffset = view.getUint32(cursor + 42, true);
    const fileName = new TextDecoder().decode(bytes.slice(cursor + 46, cursor + 46 + fileNameLength));
    const localNameLength = view.getUint16(localHeaderOffset + 26, true);
    const localExtraLength = view.getUint16(localHeaderOffset + 28, true);

    entries.push({
      compressedSize,
      compressionMethod,
      dataOffset: localHeaderOffset + 30 + localNameLength + localExtraLength,
      fileName,
      uncompressedSize,
    });

    cursor += 46 + fileNameLength + extraLength + commentLength;
  }

  return entries;
}

async function inflateRaw(data: Uint8Array) {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("This browser cannot inflate XLSX workbook data.");
  }

  const bytes = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function readZipText(bytes: Uint8Array, entries: ZipEntry[], path: string) {
  const entry = entries.find((item) => item.fileName === path);
  if (!entry) return "";
  const compressed = bytes.slice(entry.dataOffset, entry.dataOffset + entry.compressedSize);
  const content =
    entry.compressionMethod === 0
      ? compressed
      : entry.compressionMethod === 8
        ? await inflateRaw(compressed)
        : new Uint8Array(entry.uncompressedSize);
  return new TextDecoder().decode(content);
}

function parseXml(xml: string) {
  return new DOMParser().parseFromString(xml, "application/xml");
}

function columnIndex(cellRef: string) {
  const letters = cellRef.replace(/[0-9]/g, "");
  return letters.split("").reduce((sum, letter) => sum * 26 + letter.charCodeAt(0) - 64, 0) - 1;
}

export async function parseXlsx(arrayBuffer: ArrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const entries = findZipEntries(bytes);
  const workbookRels = parseXml(await readZipText(bytes, entries, "xl/_rels/workbook.xml.rels"));
  const firstSheetTarget =
    workbookRels.querySelector('Relationship[Type$="/worksheet"]')?.getAttribute("Target") ??
    "worksheets/sheet1.xml";
  const worksheetPath = `xl/${firstSheetTarget.replace(/^\/?xl\//, "")}`;
  const sharedStringsXml = await readZipText(bytes, entries, "xl/sharedStrings.xml");
  const sharedStrings = sharedStringsXml
    ? Array.from(parseXml(sharedStringsXml).querySelectorAll("si")).map((si) =>
        Array.from(si.querySelectorAll("t")).map((node) => node.textContent ?? "").join(""),
      )
    : [];
  const sheetXml = await readZipText(bytes, entries, worksheetPath);
  if (!sheetXml) throw new Error("No worksheet data was found in this XLSX file.");
  const sheet = parseXml(sheetXml);
  const matrix: string[][] = [];

  Array.from(sheet.querySelectorAll("sheetData row")).forEach((rowNode) => {
    const row: string[] = [];
    Array.from(rowNode.querySelectorAll("c")).forEach((cell) => {
      const ref = cell.getAttribute("r") ?? "";
      const index = Math.max(0, columnIndex(ref));
      const raw = cell.querySelector("v")?.textContent ?? cell.querySelector("is t")?.textContent ?? "";
      row[index] = cell.getAttribute("t") === "s" ? sharedStrings[Number(raw)] ?? "" : raw;
    });
    matrix.push(row.map((cell) => cell ?? ""));
  });

  return rowsFromMatrix(matrix);
}

export async function parseShepherdFile(file: File): Promise<ShepherdParsedSheet> {
  const extension = file.name.split(".").pop()?.toLowerCase();
  const sourceType = extension === "xlsx" ? "xlsx" : "csv";
  const rawText = sourceType === "xlsx" ? "" : await file.text();
  const rawRows = sourceType === "xlsx"
    ? await parseXlsx(await file.arrayBuffer())
    : parseShepherdInput(rawText);
  const cleanedRows = mapShepherdColumns(rawRows);

  return {
    cleanedRows,
    rawInput: rawText || rawRows.map((row) => Object.values(row).filter(Boolean).join("\t")).join("\n"),
    rawRows,
    sourceFileName: file.name,
    sourceType,
    warnings: rawRows.length === 0 ? ["No Shepherd rows were found in the uploaded file."] : validateShepherdRows(cleanedRows),
  };
}

export function parsePastedShepherdData(input: string): ShepherdParsedSheet {
  const rawRows = parseShepherdInput(input);
  const cleanedRows = mapShepherdColumns(rawRows);

  return {
    cleanedRows,
    rawInput: input,
    rawRows,
    sourceType: "pasted",
    warnings: rawRows.length === 0 ? ["Paste CSV, TSV, or copied Shepherd rows before interpreting."] : validateShepherdRows(cleanedRows),
  };
}

export function parseCsv(input: string): ShepherdParsedSheet {
  const rawRows = parseShepherdInput(input);
  return {
    cleanedRows: mapShepherdColumns(rawRows),
    rawInput: input,
    rawRows,
    sourceType: "csv",
    warnings: rawRows.length === 0 ? ["No Shepherd CSV rows were found."] : validateShepherdRows(rawRows),
  };
}

export function parsePastedRows(input: string) {
  const parsed = parsePastedShepherdData(input);
  return {
    ...parsed,
    cleanedRows: mapShepherdColumns(parsed.cleanedRows),
    warnings: [...parsed.warnings, ...validateShepherdRows(parsed.cleanedRows)],
  };
}

export function detectFixtureRows(rows: Array<Record<string, string>>, fixture: string) {
  const groups = detectShepherdFixtureRows(rows);
  const needle = fixture.toLowerCase();
  const matchedGroup = groups.find((group) =>
    group.fixture.toLowerCase().includes(needle) ||
    needle.includes(group.fixture.toLowerCase()) ||
    [group.teamA, group.teamB].every((team) => needle.includes(team.toLowerCase())),
  );
  if (matchedGroup) return matchedGroup.rows;

  return rows.filter((row) => {
    const raw = rowToRawLine(row).toLowerCase();
    return fixture.toLowerCase().split(/\s+vs\s+|\s+/).filter((part) => part.length > 2).some((part) => raw.includes(part));
  });
}

export function mapShepherdColumns(rows: Array<Record<string, string>>) {
  const aliases: Record<string, string[]> = {
    baselineProbability: ["CP", "cp", "baseline probability", "Baseline Probability"],
    chanceRating: ["Chance Rating", "chance rating", "rating"],
    certainty: ["Certainty", "certainty", "PS", "ps"],
    cp: ["CP", "cp", "Form", "FORM", "model position"],
    eventOutcomePercentage: ["Event Outcome", "event outcome", "Outcome %"],
    fixture: ["Fixture", "fixture", "Match", "match", "Game"],
    line: ["Line", "line"],
    marketScore: ["Market Score", "market score"],
    marketViewPercentage: ["Market View", "market view", "Market View %"],
    modelScore: ["Model Score", "model score"],
    outcomeTag: ["Outcome Tag", "outcome tag"],
    teamOrOutcome: ["Team", "team", "Outcome", "outcome", "Team/Outcome"],
    totalSignal: ["Total Signal", "total signal"],
    valueGap: ["Value Gap", "value gap"],
  };

  return rows.map((row) => {
    const mapped: Record<string, string> = { ...row };
    Object.entries(aliases).forEach(([target, candidates]) => {
      const match = candidates.find((candidate) => row[candidate] !== undefined && row[candidate] !== "");
      if (match) mapped[target] = row[match];
    });
    const tokens = rowToTokens(row);
    const outcome = inferOutcomeFromTokens(tokens);
    const chanceRating = chanceRatingFromText(rowToRawLine(row));
    if (outcome && !mapped.teamOrOutcome) mapped.teamOrOutcome = outcome;
    if (outcome && !mapped.outcome) mapped.outcome = outcome;
    if (chanceRating && !mapped.chanceRating) mapped.chanceRating = chanceRating;
    if (!mapped.fixture && row.fixture) mapped.fixture = row.fixture;
    return mapped;
  });
}

export function validateShepherdRows(rows: Array<Record<string, string>>) {
  const warnings: string[] = [];
  if (rows.length === 0) return ["No Shepherd rows were found."];
  const mapped = mapShepherdColumns(rows);
  if (!detectShepherdFixtureRows(mapped).length) warnings.push("Could not detect a complete Team A, Draw, Team B fixture group.");
  if (!mapped.some((row) => row.teamOrOutcome)) warnings.push("Team/outcome column could not be detected.");
  if (!mapped.some(rowHasSignal)) warnings.push("No Shepherd signal rows were detected.");
  return warnings;
}

export function extractSelectedMatchRows(rows: Array<Record<string, string>>, fixture: string) {
  return mapShepherdColumns(detectFixtureRows(rows, fixture));
}

export function detectShepherdFixtureRows(cleanedRows: Array<Record<string, string>>): ShepherdFixtureGroup[] {
  const signalRows = cleanedRows.filter(rowHasSignal);
  const groups: ShepherdFixtureGroup[] = [];

  for (let index = 0; index < signalRows.length; index += 1) {
    const teamARow = signalRows[index];
    const drawRow = signalRows[index + 1];
    const teamBRow = signalRows[index + 2];
    if (!teamARow || !drawRow || !teamBRow) continue;

    const teamA = normaliseOutcomeName(teamARow.teamOrOutcome ?? inferOutcomeFromTokens(rowToTokens(teamARow)));
    const draw = normaliseOutcomeName(drawRow.teamOrOutcome ?? inferOutcomeFromTokens(rowToTokens(drawRow)));
    const teamB = normaliseOutcomeName(teamBRow.teamOrOutcome ?? inferOutcomeFromTokens(rowToTokens(teamBRow)));

    if (!teamA || !teamB || !/^draw$/i.test(draw)) continue;

    groups.push({
      fixture: `${teamA} vs ${teamB}`,
      rows: [teamARow, drawRow, teamBRow],
      teamA,
      teamB,
      warnings: [],
    });
    index += 2;
  }

  return groups;
}

function rowTypeForOutcome(outcome: string, teamA: string, teamB: string): ShepherdMappedOutcomeRow["rowType"] {
  if (/^draw$/i.test(outcome)) return "draw";
  if (outcome.toLowerCase() === teamB.toLowerCase()) return "teamB";
  if (outcome.toLowerCase() === teamA.toLowerCase()) return "teamA";
  return "teamA";
}

export function mapShepherdOutcomeRows(
  fixtureRows: Array<Record<string, string>>,
  fixtureHint?: { teamA?: string; teamB?: string },
): ShepherdMappedOutcomeRow[] {
  const mappedRows = mapShepherdColumns(fixtureRows).filter(rowHasSignal);
  const inferredGroup = detectShepherdFixtureRows(mappedRows)[0];
  const teamA = fixtureHint?.teamA || inferredGroup?.teamA || normaliseOutcomeName(mappedRows[0]?.teamOrOutcome ?? inferOutcomeFromTokens(rowToTokens(mappedRows[0] ?? {})));
  const teamB = fixtureHint?.teamB || inferredGroup?.teamB || normaliseOutcomeName(mappedRows[2]?.teamOrOutcome ?? inferOutcomeFromTokens(rowToTokens(mappedRows[2] ?? {})));

  return mappedRows.slice(0, 3).map((row, index) => {
    const rawRow = rowToRawLine(row);
    const tokens = rowToTokens(row);
    const numericTokens = tokens.filter(isNumericToken);
    const inferredOutcome = row.teamOrOutcome ?? inferOutcomeFromTokens(tokens) ?? "";
    const outcome = index === 1 ? "Draw" : normaliseOutcomeName(inferredOutcome || (index === 0 ? teamA : teamB));
    const chanceRating = chanceRatingFromText(rawRow);
    const certainty = tokens.find((token) => /^(yes|no)$/i.test(token));
    const chanceIndex = tokens.findIndex((token, tokenIndex) =>
      /^(low|mid|medium|high)$/i.test(token) && /^chance$/i.test(tokens[tokenIndex + 1] ?? ""),
    );
    const indicator = chanceIndex >= 0 ? tokens[chanceIndex + 2] : tokens.at(-1);

    return {
      baselineProbability: numberFromToken(row.baselineProbability) ?? numberFromToken(numericTokens[2]),
      certainty: row.certainty ?? certainty,
      chanceRating,
      cp: numberFromToken(row.cp) ?? numberFromToken(row.modelScore) ?? numberFromToken(numericTokens[3]),
      eventOutcomePercentage: numberFromToken(row.eventOutcomePercentage) ?? numberFromToken(numericTokens[0]),
      indicator: indicator && !/chance/i.test(indicator) ? indicator : undefined,
      marketViewPercentage: numberFromToken(row.marketViewPercentage) ?? numberFromToken(numericTokens[4]),
      outcome,
      rawRow,
      rhthScore: numberFromToken(numericTokens[1]),
      rowType: rowTypeForOutcome(outcome, teamA, teamB),
      totalSignal: numberFromToken(row.totalSignal) ?? numberFromToken(numericTokens[6]),
      valueGap: numberFromToken(row.valueGap) ?? numberFromToken(numericTokens[5]),
    };
  });
}

export function formatShepherdNumber(value: number | undefined, type: "percent" | "valueGap" | "number" = "number") {
  if (value === undefined || !Number.isFinite(value)) return "N/A";
  if (type === "valueGap") return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
  if (type === "percent") return `${value.toFixed(2)}%`;
  return value.toFixed(2);
}

export const shepherdParserService = {
  detectFixtureRows,
  detectShepherdFixtureRows,
  extractSelectedMatchRows,
  formatShepherdNumber,
  mapShepherdColumns,
  mapShepherdOutcomeRows,
  parseShepherdInput,
  parseCsv,
  parseDelimitedText,
  parsePastedRows,
  parsePastedShepherdData,
  parseShepherdFile,
  parseXlsx,
  validateShepherdRows,
};
