import { NextResponse } from "next/server";
import type { MatchRecord, ShepherdInterpretationRecord } from "@/lib/masterWorkflow";
import { aiIntelligenceService } from "@/lib/services/aiIntelligenceService";
import { contextRetrievalService } from "@/lib/services/contextRetrievalService";
import { liveResearchService } from "@/lib/services/liveResearchService";
import { qualityGateService } from "@/lib/services/qualityGateService";
import { articleBriefToMarkdown, seoBriefService } from "@/lib/services/seoBriefService";
import { sourceMapService } from "@/lib/services/sourceMapService";

export async function POST(request: Request) {
  try {
    const payload = await request.json() as {
      matchRecord?: MatchRecord;
      shepherdInterpretation?: ShepherdInterpretationRecord;
    };
    if (!payload.matchRecord) {
      return NextResponse.json({ error: "MatchRecord is required before creating an article brief." }, { status: 400 });
    }
    const shepherdInterpretation = payload.shepherdInterpretation ?? payload.matchRecord.shepherdData;
    if (!shepherdInterpretation) {
      return NextResponse.json({ error: "ShepherdInterpretation is required before creating an article brief." }, { status: 400 });
    }

    const liveDataBundle = await liveResearchService.runLiveResearch(payload.matchRecord, "btg_brief", { forceRefresh: true });
    const contextBundle = contextRetrievalService.loadQualitySamplesForStage("article_brief", "article_brief");
    const aiIntelligenceBrief = await aiIntelligenceService.generateIntelligenceBrief({
      contextBundle,
      liveDataBundle,
      matchRecord: payload.matchRecord,
      shepherdInterpretation,
      workflowStage: "btg_brief",
    });
    const result = seoBriefService.runSeoBriefEngine(payload.matchRecord, shepherdInterpretation, contextBundle);
    const sourceMap = sourceMapService.createSourceMap({
      aiIntelligenceBrief,
      articleBrief: result.articleBrief,
      contextBundle,
      liveDataBundle,
      matchRecord: payload.matchRecord,
      outputId: result.articleBrief.briefId,
      outputType: "article_brief",
      workflowStage: "btg_brief",
    });
    result.articleBrief.sourceMap = sourceMap;
    result.articleBrief.qualityGate = qualityGateService.runLiveQualityGate({
      aiIntelligenceBrief,
      liveDataBundle,
      matchRecord: payload.matchRecord,
      sourceMap,
      text: articleBriefToMarkdown(result.articleBrief),
    });

    return NextResponse.json({
      aiIntelligenceBrief,
      evidenceSnapshot: liveDataBundle.evidenceSnapshot,
      liveDataBundle,
      result,
      sourceMap,
    });
  } catch (caught) {
    return NextResponse.json({ error: caught instanceof Error ? caught.message : "Article brief creation failed." }, { status: 500 });
  }
}
