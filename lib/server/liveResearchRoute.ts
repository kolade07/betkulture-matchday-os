import "server-only";

import { NextResponse } from "next/server";
import type { MatchRecord, ResearchPurpose } from "@/lib/masterWorkflow";
import { aiIntelligenceService } from "@/lib/services/aiIntelligenceService";
import { contextRetrievalService } from "@/lib/services/contextRetrievalService";
import { liveResearchService } from "@/lib/services/liveResearchService";
import { postMatchResultService } from "@/lib/services/postMatchResultService";
import { sourceMapService } from "@/lib/services/sourceMapService";

type LiveResearchPayload = {
  forceRefresh?: boolean;
  manualFinalScore?: string;
  matchRecord?: MatchRecord;
  outputId?: string;
  outputType?: string;
  platform?: string;
  researchPurpose?: ResearchPurpose;
};

function contextStageForPurpose(researchPurpose: ResearchPurpose) {
  if (researchPurpose === "btg_brief") return { contentType: "article_brief", stage: "article_brief" };
  if (researchPurpose === "btg_draft" || researchPurpose === "atg_review") return { contentType: "article_draft", stage: "article_draft" };
  if (researchPurpose === "social_asset") return { contentType: "social_atomiser", stage: "social_atomiser" };
  if (researchPurpose === "qa_review") return { contentType: "qa_review", stage: "qa_review" };
  if (researchPurpose === "publishing") return { contentType: "publishing", stage: "publishing" };
  return { contentType: researchPurpose, stage: researchPurpose };
}

export async function createLiveResearchResponse(request: Request, defaultPurpose: ResearchPurpose) {
  try {
    const payload = await request.json() as LiveResearchPayload;
    const matchRecord = payload.matchRecord;
    const researchPurpose = payload.researchPurpose ?? defaultPurpose;

    if (!matchRecord) {
      return NextResponse.json({ error: "MatchRecord is required for live research." }, { status: 400 });
    }

    const liveDataBundle = await liveResearchService.runLiveResearch(matchRecord, researchPurpose, {
      forceRefresh: payload.forceRefresh,
    });

    if (researchPurpose === "atg_review") {
      try {
        postMatchResultService.requireVerifiedResultForAtg(matchRecord, liveDataBundle, payload.manualFinalScore);
      } catch (caught) {
        return NextResponse.json({
          aiIntelligenceBrief: null,
          error: caught instanceof Error ? caught.message : "Final score is not verified.",
          liveDataBundle,
          sourceMap: null,
        }, { status: 409 });
      }
    }

    const contextMeta = contextStageForPurpose(researchPurpose);
    const contextBundle = contextRetrievalService.loadQualitySamplesForStage(
      contextMeta.stage,
      contextMeta.contentType,
      payload.platform,
    );
    const aiIntelligenceBrief = await aiIntelligenceService.generateIntelligenceBrief({
      contextBundle,
      liveDataBundle,
      matchRecord,
      workflowStage: researchPurpose,
    });
    const sourceMap = sourceMapService.createSourceMap({
      aiIntelligenceBrief,
      articleBrief: matchRecord.articleBrief,
      articleDraft: matchRecord.articleDraft,
      articleSourceObject: matchRecord.articleSourceObject,
      contextBundle,
      liveDataBundle,
      matchRecord,
      outputId: payload.outputId ?? `${researchPurpose}-${matchRecord.matchId}`,
      outputType: payload.outputType ?? researchPurpose,
      platform: payload.platform,
      workflowStage: researchPurpose,
    });

    return NextResponse.json({
      aiIntelligenceBrief,
      contextFilesUsed: contextBundle.map((document) => document.path),
      evidenceSnapshot: liveDataBundle.evidenceSnapshot,
      liveDataBundle,
      sourceMap,
    });
  } catch (caught) {
    return NextResponse.json({
      error: caught instanceof Error ? caught.message : "Live research failed.",
    }, { status: 500 });
  }
}
