import {
  getMatchById,
  saveEditedArticle,
  updateMatchById,
  type ArticleBrief,
  type ArticleSourceObject,
  type EditedArticle,
  type MatchRecord,
  type SourceMap,
  type ShepherdInterpretationRecord,
} from "@/lib/masterWorkflow";
import { scanContent } from "@/lib/guardrails";
import { contextRetrievalService } from "@/lib/services/contextRetrievalService";

function now() {
  return new Date().toISOString();
}

function extractSections(bodyText: string) {
  const blocks = bodyText.split(/\n{2,}/).map((block) => block.trim()).filter(Boolean);
  const sections: Array<{ body: string; heading: string }> = [];
  let current: { body: string; heading: string } | undefined;

  blocks.forEach((block) => {
    const lines = block.split(/\n/);
    const first = lines[0].replace(/^#{1,3}\s+/, "").trim();
    const looksLikeHeading = lines.length === 1 && first.length <= 86 && /^[A-Z0-9]/.test(first);

    if (looksLikeHeading) {
      current = { body: "", heading: first };
      sections.push(current);
      return;
    }

    if (!current) {
      current = { body: block, heading: "Article Introduction" };
      sections.push(current);
    } else {
      current.body = [current.body, block].filter(Boolean).join("\n\n");
    }
  });

  return sections.length ? sections : [{ body: bodyText, heading: "Article Body" }];
}

function extractHeadings(bodyText: string) {
  return extractSections(bodyText).map((section) => section.heading);
}

function extractAngles(bodyText: string, matchRecord: MatchRecord, shepherdInterpretation?: ShepherdInterpretationRecord) {
  const shepherdAngles = shepherdInterpretation?.summary.editorialTakeaways ?? [];
  return [
    matchRecord.aiEnrichment.contentAngle,
    matchRecord.aiEnrichment.keyBattle,
    ...shepherdAngles,
  ].filter(Boolean).slice(0, 8);
}

function extractStats(bodyText: string) {
  return Array.from(new Set(bodyText.match(/\b\d+(?:\.\d+)?%?|\b[A-Z]{2,}\b/g) ?? [])).slice(0, 12);
}

function extractSentences(bodyText: string) {
  return bodyText
    .replace(/\n+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 32);
}

function extractKeyPoints(bodyText: string, sections: Array<{ body: string; heading: string }>) {
  const sectionPoints = sections
    .filter((section) => !/responsible|internal link/i.test(section.heading))
    .map((section) => {
      const firstSentence = extractSentences(section.body)[0] ?? section.body.slice(0, 180);
      return `${section.heading}: ${firstSentence}`.trim();
    });
  return Array.from(new Set(sectionPoints)).slice(0, 8);
}

function extractQuotes(bodyText: string) {
  const quoted = Array.from(bodyText.matchAll(/["“]([^"”]{24,160})["”]/g)).map((match) => match[1]);
  return quoted.slice(0, 6);
}

function extractHooks(bodyText: string, matchRecord: MatchRecord, articleBrief?: ArticleBrief) {
  const sentences = extractSentences(bodyText);
  return Array.from(new Set([
    articleBrief?.strongestSignal ? `${articleBrief.fixture}: ${articleBrief.strongestSignal} is the signal worth unpacking.` : "",
    articleBrief?.biggestValueGap ? `The useful question is what ${articleBrief.biggestValueGap} really means for the read.` : "",
    sentences.find((sentence) => /signal|market|value gap|key battle|tempo|team news/i.test(sentence)) ?? "",
    `${matchRecord.userInput.teamA} vs ${matchRecord.userInput.teamB} is about context, not certainty.`,
  ].filter(Boolean))).slice(0, 6);
}

function extractShepherdInsights(shepherdInterpretation?: ShepherdInterpretationRecord) {
  return [
    shepherdInterpretation?.matchSummary?.editorialLead,
    shepherdInterpretation?.matchSummary?.mainValueGap ? `Main value gap: ${shepherdInterpretation.matchSummary.mainValueGap}` : "",
    ...(shepherdInterpretation?.organisedTableRows ?? []).map((row) => `${row.outcome}: ${row.eventOutcome} event outcome, ${row.marketView} market view, ${row.valueGap} value gap, ${row.signal}.`),
  ].filter(Boolean).slice(0, 8);
}

export function runSourceObjectEngine(
  articleInput: {
    bodyText: string;
    fileName?: string;
    metaDescription?: string;
    sourceType: ArticleSourceObject["sourceType"];
    title?: string;
  },
  matchRecord: MatchRecord,
  articleBrief?: ArticleBrief,
  shepherdInterpretation?: ShepherdInterpretationRecord,
): ArticleSourceObject {
  const bodyText = articleInput.bodyText.trim();
  if (!bodyText) {
    throw new Error("Article text is required before creating an ArticleSourceObject.");
  }

  const title = articleInput.title?.trim() || bodyText.split(/\n/).find(Boolean)?.replace(/^#{1,3}\s+/, "") || matchRecord.aiEnrichment.fixture;
  const extractedSections = extractSections(bodyText);
  const headings = extractedSections.map((section) => section.heading);
  const extractedKeyPoints = extractKeyPoints(bodyText, extractedSections);
  const extractedShepherdInsights = extractShepherdInsights(shepherdInterpretation).filter((item): item is string => Boolean(item));
  const forbiddenFragments = [
    "Short Introduction Direction",
    "Pre-Match Summary Direction",
    "Writing instruction",
    "Use this section",
    "Visible: ##",
    "Output Schema",
    "The writer should",
    "This section should",
    "Source check needed before publishing",
  ];
  const retrievedContext = contextRetrievalService.loadQualitySamplesForStage("article_source", "article_draft");
  const sourceMap: SourceMap = {
    articleBriefUsed: Boolean(articleBrief),
    articleSourceObjectUsed: true,
    confidence: articleBrief && retrievedContext.length ? "high" : "medium",
    liveSourcesUsed: [],
    matchEnrichmentUsed: true,
    matchRecordUsed: true,
    missingSources: [
      ...(articleBrief ? [] : ["ArticleBrief"]),
      ...(retrievedContext.length ? [] : ["retrieved context"]),
      ...(shepherdInterpretation ? [] : ["ShepherdInterpretation"]),
    ],
    qualitySamplesUsed: retrievedContext
      .filter((document) => document.tags.includes("sample") || document.tags.includes("pattern") || document.tags.includes("notes"))
      .map((document) => document.path),
    retrievedContextFiles: retrievedContext.map((document) => document.path),
    shepherdInterpretationUsed: Boolean(shepherdInterpretation),
  };

  return {
    articleAudience: articleBrief?.audienceAngle ?? matchRecord.userInput.targetGeo,
    articleTitle: title,
    articleMessage: extractedKeyPoints[0] ?? `${matchRecord.aiEnrichment.fixture}: ${matchRecord.aiEnrichment.contentAngle}`,
    articleTone: "football-native, analytical, responsible",
    bodyText,
    bodyHtml: articleInput.bodyText.includes("<") ? articleInput.bodyText : undefined,
    contentMoment: articleBrief?.articleType ?? "BTG",
    createdAt: now(),
    extractedAngles: extractAngles(bodyText, matchRecord, shepherdInterpretation),
    extractedHooks: extractHooks(bodyText, matchRecord, articleBrief),
    extractedKeyPoints,
    extractedMatchAngles: extractAngles(bodyText, matchRecord, shepherdInterpretation),
    extractedQuotes: extractQuotes(bodyText),
    extractedSections,
    extractedShepherdInsights,
    extractedStats: extractStats(bodyText),
    fileName: articleInput.fileName,
    fixture: matchRecord.aiEnrichment.fixture,
    forbiddenFragments,
    headings,
    keyBattle: articleBrief?.keyBattle ?? matchRecord.aiEnrichment.keyBattle,
    linkedBriefId: articleBrief ? `brief-${articleBrief.matchId}` : undefined,
    localisationAngle: articleBrief?.nigerianAfricanRelevance ?? matchRecord.aiEnrichment.africanNigerianRelevance,
    mainAngle: articleBrief?.contentAngle ?? matchRecord.aiEnrichment.contentAngle,
    matchId: matchRecord.matchId,
    metaDescription: articleInput.metaDescription,
    metaSummary: articleInput.metaDescription ?? extractedKeyPoints[0] ?? matchRecord.aiEnrichment.matchNarrative,
    qualityChecks: scanContent(bodyText),
    responsibleNote: articleBrief?.responsibleLanguageGuidance ?? matchRecord.aiEnrichment.responsibleNote,
    riskNotes: [
      articleBrief?.whatCouldChangeTheRead ?? matchRecord.aiEnrichment.whatCouldChangeTheRead,
      matchRecord.aiEnrichment.riskOrUncertaintyAngle,
    ].filter(Boolean),
    shepherdAngle: extractedShepherdInsights[0] ?? articleBrief?.shepherdSummary,
    sourceMap,
    sourceObjectId: `source-${matchRecord.matchId}-${Date.now()}`,
    sourceType: articleInput.sourceType,
    topPicks: articleBrief?.shepherdMatchAngles ?? [],
    title,
    updatedAt: now(),
    usableHooks: extractHooks(bodyText, matchRecord, articleBrief),
  };
}

export async function parseImportedArticleFile(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (!["txt", "md", "docx"].includes(extension ?? "")) {
    throw new Error("Import supports .txt, .md, and simple .docx fallback. Paste the draft manually if parsing fails.");
  }

  if (extension === "docx") {
    throw new Error("DOCX import needs a parser integration. Paste the article text to continue.");
  }

  return file.text();
}

export async function importTxt(file: File) {
  if (!file.name.toLowerCase().endsWith(".txt")) {
    throw new Error("Choose a .txt file or paste the article text.");
  }
  return file.text();
}

export async function importMarkdown(file: File) {
  if (!/\.md|\.markdown$/i.test(file.name)) {
    throw new Error("Choose a Markdown file or paste the article text.");
  }
  return file.text();
}

export async function importDocx() {
  throw new Error("DOCX import needs a parser integration. Paste the article text to continue.");
}

export function parsePastedArticle(bodyText: string) {
  const trimmed = bodyText.trim();
  if (!trimmed) throw new Error("Paste the completed article before creating a source object.");
  return trimmed;
}

export function saveArticleSourceObject(matchId: string, sourceObject: ArticleSourceObject) {
  return updateMatchById(matchId, {
    articleSourceObject: sourceObject,
    status: "article_saved",
  });
}

export function createSourceObjectFromEditedArticle(matchId: string) {
  const record = getMatchById(matchId);
  const article = record?.editedArticle;
  if (!record || !article) return undefined;
  const sourceObject = runSourceObjectEngine(
    {
      bodyText: article.contentText,
      metaDescription: article.metaDescription,
      sourceType: "saved_editor_article",
      title: article.title,
    },
    record,
    record.articleBrief,
    record.shepherdData,
  );
  saveArticleSourceObject(matchId, sourceObject);
  return sourceObject;
}

export const articleSourceService = {
  createSourceObjectFromEditedArticle,
  createArticleSourceObject: runSourceObjectEngine,
  extractHeadings,
  extractKeyAngles: extractAngles,
  extractKeyPoints,
  extractShepherdInsights,
  extractSections,
  importDocx,
  importMarkdown,
  importTxt,
  parsePastedArticle,
  parseImportedArticleFile,
  runSourceObjectEngine,
  saveArticle(matchId: string, article: EditedArticle) {
    saveEditedArticle(matchId, article);
    return createSourceObjectFromEditedArticle(matchId);
  },
  saveArticleSourceObject,
};
