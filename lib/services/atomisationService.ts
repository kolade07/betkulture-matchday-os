import {
  getMatchById,
  saveSocialAsset,
  sendAssetsToPublishingQueue,
  type ArticleBrief,
  type ArticleSourceObject,
  type MatchRecord,
  type SourceMap,
  type SocialAsset,
  type ShepherdInterpretationRecord,
} from "@/lib/masterWorkflow";
import { contextRetrievalService } from "@/lib/services/contextRetrievalService";
import { qualityGateService } from "@/lib/services/qualityGateService";
import { matchIntelligenceSnapshotService } from "@/lib/services/matchIntelligenceService";
import { outputFingerprintService } from "@/lib/services/outputFingerprintService";
import { outputMemoryService } from "@/lib/services/outputMemoryService";
import { variationGuardService } from "@/lib/services/variationGuardService";

type AtomisationInput = {
  articleBrief?: ArticleBrief;
  articleSourceObject: ArticleSourceObject;
  contentType: SocialAsset["contentType"];
  matchRecord: MatchRecord;
  platform: SocialAsset["platform"];
  shepherdInterpretation?: ShepherdInterpretationRecord;
  tone: string;
  versionCount: number;
};

type AtomiserQualityChecks = NonNullable<SocialAsset["qualityChecks"]>;

const platformProfiles: Record<SocialAsset["platform"], string> = {
  Facebook: "conversational community caption with a fuller article tease",
  Instagram: "visual-first, carousel-ready, punchy and uncluttered",
  LinkedIn: "operator-facing, strategic content intelligence angle",
  Telegram: "briefing style, organised and useful for community updates",
  TikTok: "hook-first short-form script with scenes and visual direction",
  WhatsApp: "compact, community-native, easy to forward and discuss",
  X: "concise, sharp, football-native and built for discussion",
};

function now() {
  return new Date().toISOString();
}

function clampVersionCount(value: number) {
  return Math.max(1, Math.min(8, Number.isFinite(value) ? Math.floor(value) : 3));
}

function sourceSummary(source: ArticleSourceObject, brief?: ArticleBrief) {
  const cleanPoint = (value: string) => value
    .replace(/^(Opening Read|Match Frame|Match Context|Key Battle|Shepherd Match Angles|Betting IQ Angle|What Could Change The Read\\?|Betting IQ Lesson|Responsible Note|Useful Internal Reads):\\s*/i, "")
    .trim();
  const keyPoints = source.extractedKeyPoints?.length
    ? source.extractedKeyPoints.map(cleanPoint)
    : source.extractedSections.map((section) => cleanPoint(`${section.heading}: ${section.body.slice(0, 180)}`));
  return {
    hooks: source.usableHooks?.length ? source.usableHooks : source.extractedHooks?.length ? source.extractedHooks : keyPoints.slice(0, 3),
    keyPoints: keyPoints.slice(0, 8),
    message: source.mainAngle || source.articleMessage || keyPoints[0] || brief?.contentAngle || source.title,
    sections: source.extractedSections.slice(0, 8),
    shepherd: source.shepherdAngle ? [source.shepherdAngle] : source.extractedShepherdInsights?.length ? source.extractedShepherdInsights : brief?.keyDataPoints ?? [],
  };
}

function short(value: string, max = 180) {
  const trimmed = value.replace(/\s+/g, " ").trim();
  return trimmed.length > max ? `${trimmed.slice(0, max - 1).trim()}…` : trimmed;
}

function articleAngle(input: AtomisationInput, version: number) {
  const summary = sourceSummary(input.articleSourceObject, input.articleBrief);
  const hook = summary.hooks[(version - 1) % Math.max(1, summary.hooks.length)] ?? summary.message;
  const shepherd = summary.shepherd[(version - 1) % Math.max(1, summary.shepherd.length)] ?? input.articleBrief?.shepherdSummary ?? input.matchRecord.aiEnrichment.keyBattle;
  return {
    hook,
    keyPoint: summary.keyPoints[(version - 1) % Math.max(1, summary.keyPoints.length)] ?? summary.message,
    message: summary.message,
    shepherd,
  };
}

function createThread(input: AtomisationInput, version: number) {
  const angle = articleAngle(input, version);
  const fixture = input.matchRecord.aiEnrichment.fixture;
  const responsible = input.articleSourceObject.responsibleNote || input.matchRecord.aiEnrichment.responsibleNote;
  const posts = [
    `${fixture}: ${short(angle.hook, 190)}`,
    `The article’s main read: ${short(angle.message, 210)}`,
    `Shepherd layer: ${short(angle.shepherd, 210)}`,
    `Key battle: ${short(input.articleBrief?.keyBattle || input.matchRecord.aiEnrichment.keyBattle, 210)}`,
    `What changes the read: ${short(input.articleBrief?.whatCouldChangeTheRead || input.matchRecord.aiEnrichment.whatCouldChangeTheRead, 210)}`,
    `Responsible read: ${short(responsible, 210)}`,
    `Discussion point: which part of ${fixture} feels most fragile once team news and match state enter the picture?`,
  ].slice(0, 7).map((text, index) => ({ number: index + 1, text }));
  return {
    body: posts.map((post) => `${post.number}/ ${post.text}`).join("\n\n"),
    structuredContent: {
      CTA: "Read the full match context and keep the uncertainty visible.",
      posts,
      qualityNotes: ["Built from saved article key points", "Uses Shepherd angle and match-specific debate"],
      title: `${fixture} thread v${version}`,
    },
    title: `${fixture} X thread v${version}`,
  };
}

function createCarousel(input: AtomisationInput, version: number) {
  const angle = articleAngle(input, version);
  const fixture = input.matchRecord.aiEnrichment.fixture;
  const slides = [
    { headline: `${fixture}`, body: short(angle.hook, 120), visualDirection: "Fixture title over clean pitch-line graphic." },
    { headline: "Main Read", body: short(angle.message, 130), visualDirection: "Two-column match context card." },
    { headline: "Shepherd Signal", body: short(angle.shepherd, 130), visualDirection: "Signal bar with outcome labels, no odds styling." },
    { headline: "Key Battle", body: short(input.articleBrief?.keyBattle || input.matchRecord.aiEnrichment.keyBattle, 130), visualDirection: "Tactical zone illustration." },
    { headline: "What Could Change", body: short(input.articleBrief?.whatCouldChangeTheRead || input.matchRecord.aiEnrichment.whatCouldChangeTheRead, 130), visualDirection: "Checklist card with team-news iconography." },
    { headline: "Responsible Read", body: short(input.matchRecord.aiEnrichment.responsibleNote, 120), visualDirection: "Subtle footer note, no betting execution." },
  ].map((slide, index) => ({ ...slide, slideNumber: index + 1 }));
  return {
    body: slides.map((slide) => `Slide ${slide.slideNumber}: ${slide.headline} — ${slide.body}`).join("\n"),
    slides,
    structuredContent: {
      caption: `${fixture}: the match angle is bigger than a simple prediction. Save this for the article read.`,
      qualityNotes: ["Each slide carries one article idea", "Visual direction included"],
      slides,
      title: `${fixture} carousel v${version}`,
    },
    title: `${fixture} IG carousel v${version}`,
  };
}

function createVideoScript(input: AtomisationInput, version: number) {
  const angle = articleAngle(input, version);
  const fixture = input.matchRecord.aiEnrichment.fixture;
  const scenes = [
    { voiceover: `${fixture} has one angle worth slowing down for.`, onScreenText: `${fixture}: slow the read down`, visualDirection: "Presenter over fixture card." },
    { voiceover: short(angle.message, 150), onScreenText: "The article’s main read", visualDirection: "Cut to article highlights." },
    { voiceover: short(angle.shepherd, 150), onScreenText: "Shepherd signal", visualDirection: "Simple signal graphic, no odds board." },
    { voiceover: short(input.articleBrief?.whatCouldChangeTheRead || input.matchRecord.aiEnrichment.whatCouldChangeTheRead, 150), onScreenText: "What can change it?", visualDirection: "Team-news and tempo checklist." },
    { voiceover: `${input.matchRecord.aiEnrichment.responsibleNote} Read the full match breakdown before drawing conclusions.`, onScreenText: "18+ only. No guarantees.", visualDirection: "Responsible end card." },
  ].map((scene, index) => ({ ...scene, sceneNumber: index + 1 }));
  return {
    body: scenes.map((scene) => `${scene.sceneNumber}. ${scene.voiceover} [${scene.onScreenText}]`).join("\n"),
    script: {
      CTA: "Read the full match breakdown.",
      hook: scenes[0].voiceover,
      onScreenText: scenes.map((scene) => scene.onScreenText),
      sceneBeats: scenes.map((scene) => scene.visualDirection),
      visualDirection: "Short-form football analysis with article callouts.",
      voiceover: scenes.map((scene) => scene.voiceover).join(" "),
    },
    structuredContent: {
      CTA: "Read the full match breakdown.",
      hook: scenes[0].voiceover,
      qualityNotes: ["Hook appears in first scene", "Scenes use article and Shepherd context"],
      scenes,
      title: `${fixture} video script v${version}`,
    },
    title: `${fixture} TikTok script v${version}`,
  };
}

function createCaption(input: AtomisationInput, version: number) {
  const angle = articleAngle(input, version);
  const fixture = input.matchRecord.aiEnrichment.fixture;
  const platformLead = input.platform === "LinkedIn"
    ? "This is where content intelligence matters: the article turns a match signal into an editorial workflow."
    : input.platform === "Facebook"
    ? "This one is worth a proper match discussion."
    : "The strongest point from the article is not a result call. It is the match context.";
  const body = `${platformLead}\n\n${fixture}: ${short(angle.message, 260)}\n\nShepherd angle: ${short(angle.shepherd, 220)}\n\nWhat to watch: ${short(input.articleBrief?.whatCouldChangeTheRead || input.matchRecord.aiEnrichment.whatCouldChangeTheRead, 220)}\n\n${input.matchRecord.aiEnrichment.responsibleNote}`;
  return {
    body,
    structuredContent: {
      CTA: "Open the full article for the complete match context.",
      hashtags: ["#BetKulture", "#MatchdayOS", `#${fixture.replace(/[^A-Za-z0-9]/g, "")}`],
      qualityNotes: ["Caption uses article message, Shepherd angle, and match-specific watch point"],
      title: `${fixture} caption v${version}`,
    },
    title: `${fixture} ${input.platform} caption v${version}`,
  };
}

function createCommunityPrompt(input: AtomisationInput, version: number) {
  const angle = articleAngle(input, version);
  const fixture = input.matchRecord.aiEnrichment.fixture;
  const prompt = `${fixture}: ${short(angle.hook, 120)}`;
  const context = `${short(angle.message, 180)} Shepherd note: ${short(angle.shepherd, 150)}`;
  const discussionQuestion = `What changes your read more: team news, tempo, or the ${input.articleBrief?.biggestValueGap ?? "main value gap"}?`;
  return {
    body: `${prompt}\n\n${context}\n\n${discussionQuestion}\n\n${input.matchRecord.aiEnrichment.responsibleNote}`,
    structuredContent: {
      context,
      discussionQuestion,
      prompt,
      qualityNotes: ["Community-native and short", "Asks for replies without pressure CTA"],
      title: `${fixture} community prompt v${version}`,
    },
    title: `${fixture} community prompt v${version}`,
  };
}

function createGraphicsBrief(input: AtomisationInput, version: number) {
  const angle = articleAngle(input, version);
  const fixture = input.matchRecord.aiEnrichment.fixture;
  const cardHeadline = version % 2 === 0 ? `What changes ${fixture}?` : `${input.articleBrief?.strongestSignal ?? "Signal"} is the angle`;
  const supportingText = short(`${angle.message} ${angle.shepherd}`, 180);
  return {
    body: `${cardHeadline}\n${supportingText}\nLayout: split fixture header, Shepherd insight, what-could-change footer.\nResponsible footer: ${input.matchRecord.aiEnrichment.responsibleNote}`,
    graphicsGuide: {
      altText: `${fixture} article graphic summarising ${cardHeadline}`,
      assetType: "social graphic",
      canvaFigmaPrompt: `Create a BetKulture match-context graphic for ${fixture}. Use ${cardHeadline} as the headline and avoid betting slip visuals.`,
      canvasSize: input.platform === "Instagram" ? "1080x1350" : "1200x675",
      colourMode: "BetKulture orange, cream, black",
      headline: cardHeadline,
      iconDirection: "Use football pitch, signal, and checklist icons only.",
      imageDirection: "No odds boards, no money, no sportsbook styling.",
      layoutDirection: "Hero fixture title, central signal card, lower source-check strip.",
      supportingText,
      visualHierarchy: "Headline first, Shepherd angle second, responsible note small but visible.",
    },
    structuredContent: {
      cardHeadline,
      layoutDirection: "Hero fixture title, central signal card, lower source-check strip.",
      qualityNotes: ["Designer-ready and based on article message"],
      supportingText,
      title: `${fixture} graphics brief v${version}`,
      visualHierarchy: "Headline first, Shepherd angle second, responsible note small but visible.",
    },
    title: `${fixture} graphics brief v${version}`,
  };
}

function createAssetContent(input: AtomisationInput, version: number) {
  if (input.contentType === "thread") return createThread(input, version);
  if (input.contentType === "carousel") return createCarousel(input, version);
  if (input.contentType === "video_script") return createVideoScript(input, version);
  if (input.contentType === "community_prompt") return createCommunityPrompt(input, version);
  if (input.contentType === "graphics_guide" || input.contentType === "infographic_brief" || input.contentType === "flyer_copy") return createGraphicsBrief(input, version);
  return createCaption(input, version);
}

function formatFit(asset: Pick<SocialAsset, "contentType" | "structuredContent" | "body" | "slides" | "script">): "pass" | "warning" | "fail" {
  if (asset.contentType === "thread") return (asset.structuredContent?.posts?.length ?? 0) >= 4 ? "pass" : "fail";
  if (asset.contentType === "carousel") return (asset.slides?.length ?? asset.structuredContent?.slides?.length ?? 0) >= 5 ? "pass" : "fail";
  if (asset.contentType === "video_script") return asset.script || asset.structuredContent?.scenes?.length ? "pass" : "fail";
  return asset.body.length > 80 ? "pass" : "warning";
}

function articleConsistency(body: string, input: AtomisationInput): { issues: string[]; status: "pass" | "warning" | "fail" } {
  const fixture = input.matchRecord.aiEnrichment.fixture.toLowerCase();
  const teamA = input.matchRecord.userInput.teamA.toLowerCase();
  const teamB = input.matchRecord.userInput.teamB.toLowerCase();
  const lower = body.toLowerCase();
  const articleAngles = input.articleSourceObject.extractedAngles ?? [];
  const usesAngle = articleAngles.some((angle) => lower.includes(angle.toLowerCase().split(/\s+/).slice(0, 3).join(" "))) ||
    input.articleSourceObject.extractedKeyPoints?.some((point) => lower.includes(point.toLowerCase().split(/\s+/).slice(0, 4).join(" ")));
  const issues = [
    lower.includes(teamA) || lower.includes(teamB) || lower.includes(fixture) ? "" : "Asset does not mention the correct fixture or teams.",
    usesAngle ? "" : "Asset does not clearly use an extracted article angle.",
  ].filter(Boolean);
  return { issues, status: issues.length ? "warning" : "pass" };
}

function runAssetQuality(asset: SocialAsset, input: AtomisationInput, sourceMap: SourceMap): AtomiserQualityChecks {
  const grounding = qualityGateService.checkSourceGrounding(sourceMap);
  const dummy = qualityGateService.checkNoDummyText(asset.body, input.matchRecord);
  const responsible = qualityGateService.checkResponsibleLanguage(asset.body);
  const consistency = articleConsistency(asset.body, input);
  const platform = qualityGateService.checkPlatformFit(asset);
  const format = formatFit(asset);
  const originality = qualityGateService.checkOriginality(asset.body);
  const issues = [
    ...grounding.issues,
    ...dummy.issues,
    ...responsible.issues.map((issue) => issue.message),
    ...consistency.issues,
    ...(platform.expected ? [] : ["Platform structure needs review."]),
    ...(format === "fail" ? ["Content type format is incomplete."] : []),
    ...originality.issues,
  ];
  return {
    articleConsistency: consistency.status,
    formatFit: format,
    issues,
    noDummyText: dummy.passed ? "pass" : "fail",
    originality: originality.passed ? "pass" : "warning",
    platformFit: platform.expected ? "pass" : "warning",
    responsibleLanguage: responsible.status,
    sourceGrounding: grounding.passed ? "pass" : "warning",
    suggestedFixes: issues.map((issue) => `Fix: ${issue}`),
  };
}

export function runPlatformAtomisationEngine(input: AtomisationInput) {
  const versionCount = clampVersionCount(input.versionCount);
  if (!input.articleSourceObject.bodyText.trim()) {
    throw new Error("No saved article found. Save or import an article in the Article Editor before generating social assets.");
  }
  if (!input.platform || !input.contentType || !input.tone.trim()) {
    throw new Error("Choose platform, content type, version count, and tone before generating assets.");
  }

  const { snapshot, angle } = matchIntelligenceSnapshotService.ensureMatchIntelligence(input.matchRecord);
  const previousFingerprints = outputMemoryService.getRecentOutputFingerprints(8);
  const context = contextRetrievalService.loadQualitySamplesForStage("social_atomiser", "social_atomiser", input.platform);
  const sourceMap: SourceMap = {
    articleBriefUsed: Boolean(input.articleBrief),
    articleSourceObjectUsed: true,
    contextFilesUsed: context.map((document) => document.path),
    confidence: input.articleBrief && context.length ? "high" : "medium",
    confidenceScore: snapshot.sourceMap.confidenceScore,
    generatedAt: now(),
    internalLinksUsed: input.articleBrief?.internalLinkTargets.map((link) => link.url) ?? [],
    liveSourcesUsed: snapshot.sourceMap.sourceUrlsUsed ?? [],
    matchEnrichmentUsed: true,
    matchId: input.matchRecord.matchId,
    matchIntelligenceSnapshotUsed: true,
    matchRecordUsed: true,
    missingContextFiles: [],
    missingSources: [
      ...(input.articleBrief ? [] : ["ArticleBrief"]),
      ...(context.length ? [] : ["platform context"]),
      ...snapshot.factualGaps,
    ],
    negativeExamplesUsed: context.filter((document) => document.tags.includes("negative")).map((document) => document.path),
    onlineResearchSnapshotUsed: true,
    outputId: `asset-${input.matchRecord.matchId}-${input.platform}-${input.contentType}`,
    outputType: "social_asset",
    platform: input.platform,
    previousOutputFingerprintsChecked: previousFingerprints.map((fingerprint) => fingerprint.fingerprintId),
    qualitySamplesUsed: context
      .filter((document) => document.tags.includes("sample") || document.tags.includes("pattern") || document.tags.includes("notes"))
      .map((document) => document.path),
    retrievedContextFiles: context.map((document) => document.path),
    selectedContentAngleUsed: Boolean(angle),
    shepherdInterpretationUsed: Boolean(input.shepherdInterpretation),
    sourceFactIdsUsed: snapshot.sourceMap.sourceFactIdsUsed ?? [],
    sourceUrlsUsed: snapshot.sourceMap.sourceUrlsUsed ?? [],
    variationGuardStatus: "pass",
    workflowStage: "social_atomiser",
  };

  return Array.from({ length: versionCount }, (_, index): SocialAsset | undefined => {
    const versionNumber = index + 1;
    const content = createAssetContent({
      ...input,
      tone: `${input.tone}; editorial spine: ${angle?.primaryAngle.title ?? snapshot.contentAngles.primaryAngle}; platform purpose must differ from other assets`,
    }, versionNumber);
    const assetBase = {
      assetId: `asset-${input.matchRecord.matchId}-${input.platform.toLowerCase()}-${input.contentType}-${Date.now()}-${versionNumber}`,
      body: content.body,
      contentType: input.contentType,
      createdAt: now(),
      folderId: input.matchRecord.assetFolder?.folderId ?? `folder-${input.matchRecord.matchId}`,
      graphicsGuide: "graphicsGuide" in content ? content.graphicsGuide : undefined,
      matchId: input.matchRecord.matchId,
      platform: input.platform,
      publishingStatus: "draft" as const,
      qaStatus: "unchecked" as const,
      script: "script" in content ? content.script : undefined,
      selectedForQueue: false,
      shepherdInsightsUsed: input.articleSourceObject.extractedShepherdInsights ?? [],
      slides: "slides" in content ? content.slides : undefined,
      sourceObjectId: input.articleSourceObject.sourceObjectId,
      sourceMap,
      structuredContent: content.structuredContent,
      summary: content.body.slice(0, 160),
      title: content.title,
      toneProfile: `${platformProfiles[input.platform]}; requested tone: ${input.tone}`,
      updatedAt: now(),
      versionNumber,
      articleSectionsUsed: input.articleSourceObject.extractedSections.slice(0, 4).map((section) => section.heading),
    } satisfies SocialAsset;
    const qualityChecks = runAssetQuality(assetBase, input, sourceMap);
    const qualityGate = qualityGateService.gradeOutputWithRubric(assetBase.body, sourceMap, input.matchRecord);
    const structuredHook = assetBase.structuredContent && "hook" in assetBase.structuredContent
      ? assetBase.structuredContent.hook
      : undefined;
    const variation = variationGuardService.runVariationGuard({
      body: assetBase.body,
      headline: assetBase.title,
      hook: structuredHook ?? assetBase.body.split(/[.!?]\s+/)[0],
      matchRecord: input.matchRecord,
      platform: input.platform,
      previousFingerprints,
      primaryAngle: angle?.primaryAngle.title,
    });
    const finalAsset: SocialAsset = {
      ...assetBase,
      qualityChecks,
      qualityGate: {
        ...qualityGate,
        issues: [...qualityGate.issues, ...variation.recommendedVariationFixes],
        passed: qualityGate.passed && variation.status !== "block",
        shouldRegenerate: qualityGate.shouldRegenerate || variation.status === "block",
      },
      qualityScore: Math.max(0, qualityGate.score - qualityChecks.issues.length * 4),
      qualityWarnings: qualityChecks.issues,
      sourceMap: { ...sourceMap, outputId: assetBase.assetId, variationGuardStatus: variation.status },
    };

    if (qualityChecks.noDummyText === "fail" || qualityGate.shouldRegenerate || qualityChecks.articleConsistency === "fail") {
      const regenerated = createAssetContent({ ...input, tone: `${input.tone}; vary hook and use article detail` }, versionNumber + versionCount);
      const retryAsset = { ...finalAsset, ...regenerated, updatedAt: now() };
      const retryChecks = runAssetQuality(retryAsset, input, sourceMap);
      if (retryChecks.noDummyText === "fail" || retryChecks.articleConsistency === "fail") return undefined;
      return {
        ...retryAsset,
        qualityChecks: retryChecks,
        qualityGate: qualityGateService.gradeOutputWithRubric(retryAsset.body, sourceMap, input.matchRecord),
        qualityWarnings: retryChecks.issues,
      };
    }

    return finalAsset;
  }).filter((asset): asset is SocialAsset => Boolean(asset));
}

export const atomisationService = {
  generatePlatformAssets(
    sourceObject: ArticleSourceObject,
    matchRecord: MatchRecord,
    shepherdInterpretation: ShepherdInterpretationRecord | undefined,
    articleBrief: ArticleBrief | undefined,
    _trendContext: unknown,
    platform: SocialAsset["platform"],
    contentType: SocialAsset["contentType"],
    versionCount = 3,
    tone = "BetKulture platform-native, responsible, match-specific",
  ) {
    return runPlatformAtomisationEngine({
      articleBrief,
      articleSourceObject: sourceObject,
      contentType,
      matchRecord,
      platform,
      shepherdInterpretation,
      tone,
      versionCount,
    });
  },
  createInstagramCarousel(matchRecord: MatchRecord, shepherdInterpretation: ShepherdInterpretationRecord | undefined, sourceObject: ArticleSourceObject, versionCount = 3) {
    return atomisationService.generatePlatformAssets(sourceObject, matchRecord, shepherdInterpretation, matchRecord.articleBrief, undefined, "Instagram", "carousel", versionCount);
  },
  createLinkedInB2BPost(matchRecord: MatchRecord, shepherdInterpretation: ShepherdInterpretationRecord | undefined, sourceObject: ArticleSourceObject, versionCount = 2) {
    return atomisationService.generatePlatformAssets(sourceObject, matchRecord, shepherdInterpretation, matchRecord.articleBrief, undefined, "LinkedIn", "caption", versionCount);
  },
  createTelegramBriefing(matchRecord: MatchRecord, shepherdInterpretation: ShepherdInterpretationRecord | undefined, sourceObject: ArticleSourceObject, versionCount = 2) {
    return atomisationService.generatePlatformAssets(sourceObject, matchRecord, shepherdInterpretation, matchRecord.articleBrief, undefined, "Telegram", "community_prompt", versionCount);
  },
  createTikTokScript(matchRecord: MatchRecord, shepherdInterpretation: ShepherdInterpretationRecord | undefined, sourceObject: ArticleSourceObject, versionCount = 3) {
    return atomisationService.generatePlatformAssets(sourceObject, matchRecord, shepherdInterpretation, matchRecord.articleBrief, undefined, "TikTok", "video_script", versionCount);
  },
  createWhatsAppCommunityPost(matchRecord: MatchRecord, shepherdInterpretation: ShepherdInterpretationRecord | undefined, sourceObject: ArticleSourceObject, versionCount = 2) {
    return atomisationService.generatePlatformAssets(sourceObject, matchRecord, shepherdInterpretation, matchRecord.articleBrief, undefined, "WhatsApp", "community_prompt", versionCount);
  },
  createXThread(matchRecord: MatchRecord, shepherdInterpretation: ShepherdInterpretationRecord | undefined, sourceObject: ArticleSourceObject, versionCount = 3) {
    return atomisationService.generatePlatformAssets(sourceObject, matchRecord, shepherdInterpretation, matchRecord.articleBrief, undefined, "X", "thread", versionCount);
  },
  runPlatformAtomisationEngine,
  saveAssets(matchId: string, assets: SocialAsset[]) {
    return assets.map((asset) => {
      const saved = saveSocialAsset(matchId, asset);
      const record = getMatchById(matchId);
      if (record) {
        outputMemoryService.saveOutputFingerprint(outputFingerprintService.createOutputFingerprint({
          body: asset.body,
          headline: asset.title,
          matchRecord: record,
          outputId: asset.assetId,
          outputType: "social_asset",
          platform: asset.platform,
        }));
      }
      return saved;
    });
  },
  validatePlatformFit: qualityGateService.runPlatformFormatCheck,
  sendSelectedToPublishing(assetIds: string[]) {
    return sendAssetsToPublishingQueue(assetIds);
  },
};
