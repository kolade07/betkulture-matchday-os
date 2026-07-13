import { NextResponse } from "next/server";
import type { ArticleBrief, MatchRecord } from "@/lib/masterWorkflow";
import { aiIntelligenceService } from "@/lib/services/aiIntelligenceService";
import { articleGenerationService } from "@/lib/services/articleGenerationService";
import { contextRetrievalService } from "@/lib/services/contextRetrievalService";
import { contextLeakageChecker } from "@/lib/services/contextLeakageChecker";
import { generationBundleService } from "@/lib/services/generationBundleService";
import { liveResearchService } from "@/lib/services/liveResearchService";
import { qualityGateService } from "@/lib/services/qualityGateService";
import { sourceMapService } from "@/lib/services/sourceMapService";

function draftText(draft: ReturnType<typeof articleGenerationService.generateArticleDraftFromSources>) {
  return [
    draft.title,
    draft.metaDescription,
    draft.h1,
    ...draft.sections.map((section) => `${section.heading}\n${section.body}`),
  ].join("\n\n");
}

export async function POST(request: Request) {
  try {
    const payload = await request.json() as {
      articleBrief?: ArticleBrief;
      matchRecord?: MatchRecord;
    };
    if (!payload.matchRecord) {
      return NextResponse.json({ error: "MatchRecord is required before creating an article draft." }, { status: 400 });
    }
    const articleBrief = payload.articleBrief ?? payload.matchRecord.articleBrief;
    if (!articleBrief) {
      return NextResponse.json({ error: "ArticleBrief is required before creating an article draft." }, { status: 400 });
    }

    const liveDataBundle = await liveResearchService.runLiveResearch(payload.matchRecord, "btg_draft", { forceRefresh: true });
    const contextBundle = contextRetrievalService.loadQualitySamplesForStage("article_draft", "article_draft");
    const aiIntelligenceBrief = await aiIntelligenceService.generateIntelligenceBrief({
      contextBundle,
      liveDataBundle,
      matchRecord: payload.matchRecord,
      workflowStage: "btg_draft",
    });
    const result = articleGenerationService.generateArticleDraftFromSources(articleBrief, payload.matchRecord, contextBundle);
    const sourceMap = sourceMapService.createSourceMap({
      aiIntelligenceBrief,
      articleBrief,
      articleDraft: result,
      contextBundle,
      liveDataBundle,
      matchRecord: payload.matchRecord,
      outputId: result.slug,
      outputType: "article_draft",
      workflowStage: "btg_draft",
    });
    const bundle = generationBundleService.buildGenerationBundle({
      aiIntelligenceBrief,
      articleBrief,
      contextRules: contextBundle,
      evidenceSnapshot: liveDataBundle.evidenceSnapshot,
      matchRecord: payload.matchRecord,
      outputType: "article_draft",
      sourceMap,
    });
    generationBundleService.assertGenerationReady(bundle, "article_draft");
    const leakageCheck = contextLeakageChecker.detectContextLeakage(draftText(result));
    if (leakageCheck.status !== "pass") {
      return NextResponse.json({ error: leakageCheck.reason, leakageCheck }, { status: 422 });
    }
    sourceMap.contextLeakageCheck = leakageCheck;
    result.sourceMap = sourceMap;
    result.qualityGate = qualityGateService.runLiveQualityGate({
      aiIntelligenceBrief,
      liveDataBundle,
      matchRecord: payload.matchRecord,
      sourceMap,
      text: draftText(result),
    });
    if (result.qualityGate.status === "block" || !result.qualityGate.canSave) {
      return NextResponse.json({ error: result.qualityGate.issues[0] ?? "Article draft failed quality gate.", qualityGate: result.qualityGate }, { status: 422 });
    }

    return NextResponse.json({
      aiIntelligenceBrief,
      debug: generationBundleService.createGenerationDebugLog(bundle, "article_draft", undefined, result.qualityGate.status),
      evidenceSnapshot: liveDataBundle.evidenceSnapshot,
      liveDataBundle,
      result,
      sourceMap,
    });
  } catch (caught) {
    return NextResponse.json({ error: caught instanceof Error ? caught.message : "Article draft creation failed." }, { status: 500 });
  }
}
