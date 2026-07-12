import type { SourceMap } from "@/lib/masterWorkflow";

export type ContextDocument = {
  content: string;
  id: string;
  missing?: boolean;
  path: string;
  tags: string[];
  title: string;
  usedFor?: string[];
};

export type ContextManifestItem = {
  id: string;
  path: string;
  used_for: string[];
};

export type ContextManifest = {
  brand: ContextManifestItem[];
  internal_links: ContextManifestItem[];
  negative_examples: ContextManifestItem[];
  output_samples: ContextManifestItem[];
  rubrics: ContextManifestItem[];
};

export type ContextBundle = {
  approvedPatterns: ContextDocument[];
  bannedPhrases: ContextDocument[];
  brandRules: ContextDocument[];
  contentType: string;
  internalLinks: ContextDocument[];
  missingContextFiles: string[];
  negativeExamples: ContextDocument[];
  platform: string;
  qualityRubrics: ContextDocument[];
  responsibleLanguageRules: ContextDocument[];
  retrievedAt: string;
  sampleNotes: ContextDocument[];
  stage: string;
  toneRules: ContextDocument[];
  voiceRules: ContextDocument[];
};

export const contextManifest: ContextManifest = {
  brand: [
    { id: "banned_phrases", path: "/context/brand/banned-phrases.md", used_for: ["all_generation", "qa_review", "publishing", "social_atomiser"] },
    { id: "brand_voice", path: "/context/brand/brand-voice.md", used_for: ["all_generation", "article_draft", "social_atomiser", "qa_review"] },
    { id: "responsible_language", path: "/context/brand/responsible-language.md", used_for: ["all_generation", "qa_review", "publishing"] },
    { id: "tone_rules", path: "/context/brand/tone-rules.md", used_for: ["all_generation", "platform_output", "qa_review"] },
    { id: "voice", path: "/context/brand/voice.md", used_for: ["all_generation", "article_draft", "social_atomiser"] },
  ],
  internal_links: [
    { id: "internal_links", path: "/context/internal-links/internal-links.md", used_for: ["article_brief", "article_draft", "qa_review"] },
  ],
  negative_examples: [
    { id: "bad_btg_article_draft", path: "/context/negative-examples/bad-btg-article-draft.md", used_for: ["article_draft", "qa_review"] },
    { id: "bad_btg_brief_draft", path: "/context/negative-examples/bad-btg-brief-draft.md", used_for: ["article_brief", "qa_review"] },
    { id: "bad_social_copy", path: "/context/negative-examples/bad-social-copy-example.md", used_for: ["social_atomiser", "qa_review"] },
    { id: "generic_output", path: "/context/negative-examples/generic-output.md", used_for: ["all_generation", "qa_review", "quality_gate"] },
    { id: "platform_mismatch", path: "/context/negative-examples/platform-mismatch.md", used_for: ["social_atomiser", "qa_review", "publishing"] },
  ],
  output_samples: [
    { id: "instagram_carousel_notes", path: "/context/output-samples/instagram-carousel-sample-notes.md", used_for: ["social_atomiser", "design_brief"] },
    { id: "linkedin_notes", path: "/context/output-samples/linkedin-sample-notes.md", used_for: ["social_atomiser", "b2b_insight"] },
    { id: "qa_notes", path: "/context/output-samples/qa-sample-notes.md", used_for: ["qa_review"] },
    { id: "x_thread_notes", path: "/context/output-samples/x-thread-sample-notes.md", used_for: ["social_atomiser"] },
    { id: "tiktok_script_notes", path: "/context/output-samples/tiktok-script-sample-notes.md", used_for: ["social_atomiser"] },
    { id: "whatsapp_notes", path: "/context/output-samples/whatsapp-sample-notes.md", used_for: ["social_atomiser", "community_manager"] },
    { id: "approved_btg_brief_pattern", path: "/context/output-samples/approved-btg-brief-sample-pattern.md", used_for: ["article_brief"] },
    { id: "approved_instagram_carousel_pattern", path: "/context/output-samples/approved-instagram-carousel-pattern.md", used_for: ["social_atomiser"] },
    { id: "approved_x_thread_pattern", path: "/context/output-samples/approved-x-thread-pattern.md", used_for: ["social_atomiser"] },
  ],
  rubrics: [
    { id: "match_intelligence_variation_rules", path: "/context/rubrics/match-intelligence-and-variation-rules.md", used_for: ["match_intelligence", "article_brief", "article_draft", "social_atomiser", "qa_review", "quality_gate"] },
  ],
};

const contextDocuments: ContextDocument[] = [
  {
    content: "Football-native, measured, sharp, useful. Explain uncertainty clearly. Treat Shepherd signals as context, never certainty.",
    id: "voice",
    path: "/context/brand/voice.md",
    tags: ["brand", "voice", "all_generation", "article_draft", "social_atomiser", "match_enrichment"],
    title: "Voice rules",
  },
  {
    content: "BetKulture copy should feel compact, editorial, and accountable. Avoid casino energy, outcome guarantees, and empty hype.",
    id: "brand_voice",
    path: "/context/brand/brand-voice.md",
    tags: ["brand", "brand_voice", "all_generation", "article_brief", "article_draft", "social_atomiser", "qa_review"],
    title: "Brand voice",
  },
  {
    content: "Use signal suggests, could point to, main warning, check against team news, not a guarantee. Keep 18+ and no-guarantees language visible where relevant.",
    id: "responsible_language",
    path: "/context/brand/responsible-language.md",
    tags: ["brand", "responsible", "all_generation", "qa_review", "publishing", "social_atomiser"],
    title: "Responsible language rules",
  },
  {
    content: "Avoid sure win, banker, guaranteed profit, lock, all in, risk-free, cannot lose, and urgency-driven pressure CTAs.",
    id: "banned_phrases",
    path: "/context/brand/banned-phrases.md",
    tags: ["brand", "banned", "all_generation", "qa_review", "publishing", "social_atomiser"],
    title: "Banned phrases",
  },
  {
    content: "Tone should be football-native, reader-facing, specific, and calm. Explain probability as context, not a prediction.",
    id: "tone_rules",
    path: "/context/brand/tone-rules.md",
    tags: ["brand", "tone", "all_generation", "platform_output", "qa_review"],
    title: "Tone rules",
  },
  {
    content: "Internal link targets should move readers from match context to public hub, scorecard memory, related match slate, and Betting IQ education without execution links.",
    id: "internal_links",
    path: "/context/internal-links/internal-links.md",
    tags: ["internal_links", "article_brief", "article_draft", "qa_review"],
    title: "Internal links",
  },
  {
    content: "BTG brief pattern: SEO title, slug, meta, H1, keywords, intent, target audience, match info, Shepherd summary, key battle, what could change, Betting IQ lesson, responsible note, links, source checks, writer notes, what to avoid.",
    id: "approved_btg_brief_pattern",
    path: "/context/output-samples/approved-btg-brief-sample-pattern.md",
    tags: ["sample", "pattern", "article_brief", "brief", "BTG"],
    title: "Approved BTG brief pattern",
  },
  {
    content: "BTG article sample pattern: clear introduction, match info, pre-match summary, key battle, Shepherd angles, what could change, Betting IQ lesson, responsible note.",
    id: "btg_article_sample",
    path: "/context/output-samples/btg-articles/sample.md",
    tags: ["sample", "pattern", "article_draft", "article", "BTG"],
    title: "Approved BTG article sample",
  },
  {
    content: "X thread pattern: hook, match context, Shepherd signal, market/read gap, key battle, what could change, responsible note, discussion prompt.",
    id: "approved_x_thread_pattern",
    path: "/context/output-samples/approved-x-thread-pattern.md",
    tags: ["sample", "pattern", "social_atomiser", "X", "thread"],
    title: "Approved X thread pattern",
  },
  {
    content: "X notes: short posts, one thought at a time, grounded in the fixture, with responsible framing near the end.",
    id: "x_thread_notes",
    path: "/context/output-samples/x-thread-sample-notes.md",
    tags: ["sample", "notes", "social_atomiser", "X", "thread"],
    title: "X thread sample notes",
  },
  {
    content: "Instagram carousel pattern: fixture context, signal to watch, key battle, what could change, reader prompt, responsible note. One idea per slide.",
    id: "approved_instagram_carousel_pattern",
    path: "/context/output-samples/approved-instagram-carousel-pattern.md",
    tags: ["sample", "pattern", "social_atomiser", "Instagram", "carousel"],
    title: "Approved Instagram carousel pattern",
  },
  {
    content: "Instagram notes: short slide headlines, visual direction, natural captions, and no blog-paragraph mismatch.",
    id: "instagram_carousel_notes",
    path: "/context/output-samples/instagram-carousel-sample-notes.md",
    tags: ["sample", "notes", "social_atomiser", "Instagram", "carousel"],
    title: "Instagram carousel notes",
  },
  {
    content: "TikTok notes: scene beats, voiceover, on-screen text, and visual direction. Keep it quick without betting hype.",
    id: "tiktok_script_notes",
    path: "/context/output-samples/tiktok-script-sample-notes.md",
    tags: ["sample", "notes", "social_atomiser", "TikTok", "video_script"],
    title: "TikTok script notes",
  },
  {
    content: "WhatsApp notes: compact group-chat language, a prompt, and visible responsible context without pressure.",
    id: "whatsapp_notes",
    path: "/context/output-samples/whatsapp-sample-notes.md",
    tags: ["sample", "notes", "social_atomiser", "WhatsApp", "community_prompt", "caption"],
    title: "WhatsApp notes",
  },
  {
    content: "LinkedIn notes: operator/insight tone. Lead with the production or intelligence lesson, then ground it in the active fixture.",
    id: "linkedin_notes",
    path: "/context/output-samples/linkedin-sample-notes.md",
    tags: ["sample", "notes", "social_atomiser", "LinkedIn"],
    title: "LinkedIn notes",
  },
  {
    content: "QA notes: check source grounding, correct fixture, Shepherd interpretation, responsible wording, BTG/ATG separation, internal links, platform fit, factual gaps, and pressure CTAs.",
    id: "qa_notes",
    path: "/context/output-samples/qa-sample-notes.md",
    tags: ["sample", "notes", "qa_review"],
    title: "QA notes",
  },
  {
    content: "Avoid generic match hype, repeated structures, missing fixture names, and unsupported claims.",
    id: "generic_output",
    path: "/context/negative-examples/generic-output.md",
    tags: ["negative", "all_generation", "qa_review", "quality_gate"],
    title: "Generic output negative example",
  },
  {
    content: "Avoid shallow briefs that say write about the match, add links later, or check Google.",
    id: "bad_btg_brief_draft",
    path: "/context/negative-examples/bad-btg-brief-draft.md",
    tags: ["negative", "article_brief", "qa_review"],
    title: "Bad BTG brief example",
  },
  {
    content: "Avoid article drafts that treat Shepherd as a prediction, skip team-news checks, or repeat empty preview paragraphs.",
    id: "bad_btg_article_draft",
    path: "/context/negative-examples/bad-btg-article-draft.md",
    tags: ["negative", "article_draft", "qa_review"],
    title: "Bad BTG article example",
  },
  {
    content: "Avoid social copy that is generic, platform-mismatched, pressure-led, or disconnected from the saved article.",
    id: "bad_social_copy",
    path: "/context/negative-examples/bad-social-copy-example.md",
    tags: ["negative", "social_atomiser", "qa_review"],
    title: "Bad social copy example",
  },
  {
    content: "Avoid platform mismatch: blog paragraph as X thread, TikTok without scenes, carousel without slide headlines, LinkedIn as fan hype.",
    id: "platform_mismatch",
    path: "/context/negative-examples/platform-mismatch.md",
    tags: ["negative", "social_atomiser", "qa_review", "publishing"],
    title: "Platform mismatch example",
  },
  {
    content: "Brief quality rubric: match-specific, SEO-complete, Shepherd-grounded, useful to a writer, with source checks and responsible wording.",
    id: "article_brief_rubric",
    path: "/context/rubrics/article-brief-quality-rubric.md",
    tags: ["rubric", "article_brief", "brief"],
    title: "Article brief rubric",
  },
  {
    content: "Article draft rubric: follows brief, uses active match, includes responsible note, uses internal links, avoids generic filler.",
    id: "article_draft_rubric",
    path: "/context/rubrics/article-draft-quality-rubric.md",
    tags: ["rubric", "article_draft", "article"],
    title: "Article draft rubric",
  },
  {
    content: "Social asset rubric: source-grounded, platform-specific, unique, responsible, no banned phrases, and fit for QA.",
    id: "social_asset_rubric",
    path: "/context/rubrics/social-asset-quality-rubric.md",
    tags: ["rubric", "social_atomiser", "social"],
    title: "Social asset rubric",
  },
  {
    content: "Every output must use MatchRecord, ShepherdInterpretation, OnlineResearchSnapshot, MatchIntelligenceSnapshot, SelectedContentAngle, relevant context files, and previous OutputFingerprints. Reject team-swap generic outputs, repeated hooks, invented facts, and ignored Shepherd signals.",
    id: "match_intelligence_variation_rules",
    path: "/context/rubrics/match-intelligence-and-variation-rules.md",
    tags: ["rubric", "match_intelligence", "article_brief", "article_draft", "social_atomiser", "qa_review", "quality_gate"],
    title: "Match intelligence and variation rules",
  },
];

function normalisePath(path: string) {
  return path.startsWith("/") ? path : `/${path}`;
}

function allManifestItems() {
  return Object.values(contextManifest).flat();
}

function byTags(tags: string[]) {
  const needles = tags.filter(Boolean);
  return contextDocuments.filter((document) => needles.some((tag) => document.tags.includes(tag)));
}

function byUseCase(useCase: string) {
  return contextDocuments.filter((document) => document.tags.includes(useCase) || document.usedFor?.includes(useCase));
}

function unique(documents: ContextDocument[]) {
  return Array.from(new Map(documents.map((document) => [document.id, document])).values());
}

function missingDocument(path: string): ContextDocument {
  return {
    content: "",
    id: `missing-${normalisePath(path).replace(/[^a-z0-9]+/gi, "-")}`,
    missing: true,
    path: normalisePath(path),
    tags: ["missing"],
    title: "Missing context file",
  };
}

function loadContextFile(path: string) {
  const normalised = normalisePath(path);
  return contextDocuments.find((document) => normalisePath(document.path) === normalised) ?? missingDocument(normalised);
}

function documentsForPlatform(platform?: string) {
  if (!platform) return [];
  return byTags([platform, platform.toLowerCase()]);
}

function retrieveNegativeExamples(outputType: string, platform?: string) {
  return unique([
    ...byTags(["negative", outputType]),
    ...documentsForPlatform(platform).filter((document) => document.tags.includes("negative")),
    ...byTags(["generic_output"]),
  ]);
}

function retrieveSamples(outputType: string, platform?: string) {
  return unique([
    ...byTags(["sample", "pattern", "notes", outputType]),
    ...documentsForPlatform(platform).filter((document) => document.tags.includes("sample")),
  ]).filter((document) =>
    document.tags.includes(outputType) ||
    document.tags.includes("sample") ||
    document.tags.includes("pattern") ||
    document.tags.includes("notes") ||
    (platform ? document.tags.includes(platform) : false),
  );
}

function createContextBundle(stage: string, contentType = stage, platform = ""): ContextBundle {
  const approvedPatterns = retrieveSamples(contentType, platform).filter((document) => document.tags.includes("pattern"));
  const sampleNotes = retrieveSamples(contentType, platform).filter((document) => document.tags.includes("notes") || document.tags.includes("sample"));
  const bundle: ContextBundle = {
    approvedPatterns,
    bannedPhrases: byTags(["banned"]),
    brandRules: byTags(["brand_voice", "brand"]),
    contentType,
    internalLinks: byTags(["internal_links"]),
    missingContextFiles: [],
    negativeExamples: retrieveNegativeExamples(contentType, platform),
    platform,
    qualityRubrics: byTags(["rubric", contentType]),
    responsibleLanguageRules: byTags(["responsible"]),
    retrievedAt: new Date().toISOString(),
    sampleNotes,
    stage,
    toneRules: byTags(["tone"]),
    voiceRules: byTags(["voice"]),
  };
  bundle.missingContextFiles = Object.values(bundle)
    .flat()
    .filter((item): item is ContextDocument => Boolean(item && typeof item === "object" && "missing" in item && item.missing))
    .map((document) => document.path);
  return bundle;
}

function flattenBundle(bundle: ContextBundle) {
  return unique([
    ...bundle.brandRules,
    ...bundle.voiceRules,
    ...bundle.toneRules,
    ...bundle.responsibleLanguageRules,
    ...bundle.bannedPhrases,
    ...bundle.internalLinks,
    ...bundle.approvedPatterns,
    ...bundle.sampleNotes,
    ...bundle.negativeExamples,
    ...bundle.qualityRubrics,
  ]).filter((document) => !document.missing);
}

export const contextRetrievalService = {
  all() {
    return contextDocuments;
  },
  attachContextToPrompt(prompt: string, contextBundle: ContextBundle) {
    const guidance = flattenBundle(contextBundle)
      .map((document) => `### ${document.title}\n${document.content}`)
      .join("\n\n");
    return `${prompt}\n\n## Retrieved Context\n${guidance}`;
  },
  attachSampleGuidanceToPrompt(prompt: string, samples: ContextDocument[]) {
    if (!samples.length) return prompt;
    return `${prompt}\n\n## Quality Sample Guidance\n${samples.map((sample) => `- ${sample.title}: ${sample.content}`).join("\n")}`;
  },
  buildSourceMap(contextBundle: ContextBundle, workflowInputs: Partial<SourceMap>): SourceMap {
    const documents = flattenBundle(contextBundle);
    const qualitySamplesUsed = documents
      .filter((document) => document.tags.includes("sample") || document.tags.includes("pattern") || document.tags.includes("notes"))
      .map((document) => document.path);
    return {
      articleBriefUsed: Boolean(workflowInputs.articleBriefUsed),
      articleDraftUsed: workflowInputs.articleDraftUsed,
      articleSourceObjectUsed: Boolean(workflowInputs.articleSourceObjectUsed),
      confidence: workflowInputs.confidence ?? (documents.length ? "medium" : "low"),
      liveSourcesUsed: workflowInputs.liveSourcesUsed ?? [],
      matchEnrichmentUsed: Boolean(workflowInputs.matchEnrichmentUsed),
      matchRecordUsed: Boolean(workflowInputs.matchRecordUsed),
      missingSources: [...(workflowInputs.missingSources ?? []), ...contextBundle.missingContextFiles],
      qualitySamplesUsed,
      retrievedContextFiles: documents.map((document) => document.path),
      shepherdInterpretationUsed: Boolean(workflowInputs.shepherdInterpretationUsed),
    };
  },
  loadBrandRules() {
    return unique([...byTags(["brand_voice", "brand"]), ...byTags(["voice"]), ...byTags(["tone"])]);
  },
  loadContextFile,
  loadContextFilesByContentType(contentType: string) {
    return unique([...byUseCase(contentType), ...byTags([contentType])]);
  },
  loadContextFilesByPlatform(platform: string) {
    return documentsForPlatform(platform);
  },
  loadContextFilesByStage(stage: string) {
    return unique([...byUseCase(stage), ...byTags([stage])]);
  },
  loadContextManifest() {
    return contextManifest;
  },
  loadInternalLinks() {
    return byTags(["internal_links"]);
  },
  loadNegativeExamples(outputType: string, platform?: string) {
    return retrieveNegativeExamples(outputType, platform);
  },
  loadOutputSamples(outputType: string, platform?: string) {
    return retrieveSamples(outputType, platform);
  },
  loadQualitySamplesForStage(stage: string, contentType = stage, platform?: string) {
    const bundle = createContextBundle(stage, contentType, platform ?? "");
    return flattenBundle(bundle);
  },
  retrieveApprovedSamples(outputType: string, platform?: string) {
    return retrieveSamples(outputType, platform);
  },
  retrieveBannedPhrases() {
    return byTags(["banned"]);
  },
  retrieveBrandRules() {
    return this.loadBrandRules();
  },
  retrieveContextForStage(stage: string, outputType?: string, platform?: string) {
    return flattenBundle(createContextBundle(stage, outputType ?? stage, platform ?? "")).slice(0, 14);
  },
  retrieveInternalLinkLibrary() {
    return this.loadInternalLinks();
  },
  retrieveInternalLinks() {
    return this.loadInternalLinks();
  },
  retrieveNegativeExamples(outputType: string, platform?: string) {
    return retrieveNegativeExamples(outputType, platform);
  },
  retrieveRelevantSamples(_matchId: string, outputType: string, platform?: string) {
    return retrieveSamples(outputType, platform);
  },
  retrieveResponsibleLanguageRules() {
    return byTags(["responsible"]);
  },
  retrieveRubric(outputType: string) {
    return byTags(["rubric", outputType]);
  },
  retrieveRubrics(outputType: string) {
    return this.retrieveRubric(outputType);
  },
  retrieveToneRules() {
    return byTags(["tone"]);
  },
  retrieveVoiceRules() {
    return byTags(["voice"]);
  },
  validateContextFiles() {
    return allManifestItems().map((item) => {
      const document = loadContextFile(item.path);
      return {
        id: item.id,
        missing: Boolean(document.missing),
        path: item.path,
      };
    });
  },
};
