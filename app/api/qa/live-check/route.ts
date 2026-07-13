import { NextResponse } from "next/server";
import type { MatchRecord, ResearchPurpose } from "@/lib/masterWorkflow";
import { aiIntelligenceService } from "@/lib/services/aiIntelligenceService";
import { contextRetrievalService } from "@/lib/services/contextRetrievalService";
import { liveResearchService } from "@/lib/services/liveResearchService";
import { qualityGateService } from "@/lib/services/qualityGateService";
import { sourceMapService } from "@/lib/services/sourceMapService";

type QaLiveCheckPayload = {
  contentType?: string;
  forceRefresh?: boolean;
  matchRecord?: MatchRecord;
  outputId?: string;
  outputType?: string;
  platform?: string;
  researchPurpose?: ResearchPurpose;
  text?: string;
};

export async function POST(request: Request) {
  try {
    const payload = await request.json() as QaLiveCheckPayload;
    if (!payload.matchRecord) {
      return NextResponse.json({ error: "MatchRecord is required for live QA." }, { status: 400 });
    }

    const researchPurpose = payload.researchPurpose ?? "qa_review";
    const liveDataBundle = await liveResearchService.runLiveResearch(payload.matchRecord, researchPurpose, {
      forceRefresh: payload.forceRefresh,
    });
    const contextBundle = contextRetrievalService.loadQualitySamplesForStage("qa_review", "qa_review", payload.platform);
    const aiIntelligenceBrief = await aiIntelligenceService.generateIntelligenceBrief({
      contextBundle,
      liveDataBundle,
      matchRecord: payload.matchRecord,
      workflowStage: researchPurpose,
    });
    const sourceMap = sourceMapService.createSourceMap({
      aiIntelligenceBrief,
      articleBrief: payload.matchRecord.articleBrief,
      articleDraft: payload.matchRecord.articleDraft,
      articleSourceObject: payload.matchRecord.articleSourceObject,
      contextBundle,
      liveDataBundle,
      matchRecord: payload.matchRecord,
      outputId: payload.outputId ?? `qa-${payload.matchRecord.matchId}`,
      outputType: payload.outputType ?? payload.contentType ?? "qa_review",
      platform: payload.platform,
      workflowStage: "qa_review",
    });
    const qualityGate = qualityGateService.runLiveQualityGate({
      aiIntelligenceBrief,
      liveDataBundle,
      matchRecord: payload.matchRecord,
      sourceMap,
      text: payload.text ?? "",
    });

    return NextResponse.json({
      aiIntelligenceBrief,
      evidenceSnapshot: liveDataBundle.evidenceSnapshot,
      liveDataBundle,
      qa: {
        btg_atg_separation: qualityGate.checks?.btgAtgSeparation ?? {},
        can_publish: Boolean(qualityGate.canPublish),
        context_leakage: qualityGate.checks?.contextLeakage ?? {},
        evidence_grounding: qualityGate.checks?.evidenceSnapshot ?? {},
        factual_gaps: qualityGate.checks?.factualGaps ?? {},
        internal_links: qualityGate.checks?.internalLinks ?? {},
        live_data_grounding: qualityGate.checks?.liveDataGrounding ?? {},
        platform_fit: qualityGate.checks?.platformFit ?? {},
        pressure_ctas: qualityGate.checks?.pressureCtas ?? {},
        qa_status: qualityGate.status === "pass" ? "pass" : qualityGate.status === "block" ? "block" : "revise",
        readability: qualityGate.checks?.readability ?? {},
        recommended_fixes: qualityGate.suggestedFixes,
        responsible_language: qualityGate.checks?.responsibleLanguage ?? {},
        severity: qualityGate.severity ?? 0,
        source_grounding: qualityGate.checks?.sourceGrounding ?? {},
        summary: qualityGate.issues.length ? qualityGate.issues[0] : "Live QA checks passed.",
      },
      qualityGate,
      sourceMap,
    });
  } catch (caught) {
    return NextResponse.json({
      error: caught instanceof Error ? caught.message : "Live QA check failed.",
    }, { status: 500 });
  }
}
