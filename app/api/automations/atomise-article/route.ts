import { NextResponse } from "next/server";
import type { ArticleBrief, ArticleSourceObject, MatchRecord, SocialAsset, ShepherdInterpretationRecord } from "@/lib/masterWorkflow";
import { aiIntelligenceService } from "@/lib/services/aiIntelligenceService";
import { atomisationService } from "@/lib/services/atomisationService";
import { contextRetrievalService } from "@/lib/services/contextRetrievalService";
import { liveResearchService } from "@/lib/services/liveResearchService";
import { qualityGateService } from "@/lib/services/qualityGateService";
import { sourceMapService } from "@/lib/services/sourceMapService";

export async function POST(request: Request) {
  try {
    const payload = await request.json() as {
      articleBrief?: ArticleBrief;
      articleSourceObject?: ArticleSourceObject;
      contentType?: SocialAsset["contentType"];
      matchRecord?: MatchRecord;
      platform?: SocialAsset["platform"];
      shepherdInterpretation?: ShepherdInterpretationRecord;
      tone?: string;
      versionCount?: number;
    };
    if (!payload.matchRecord) {
      return NextResponse.json({ error: "MatchRecord is required before atomising an article." }, { status: 400 });
    }
    const articleSourceObject = payload.articleSourceObject ?? payload.matchRecord.articleSourceObject;
    if (!articleSourceObject) {
      return NextResponse.json({ error: "ArticleSourceObject is required. Save or import an article before generating social assets." }, { status: 400 });
    }

    const platform = payload.platform ?? "X";
    const contentType = payload.contentType ?? "thread";
    const liveDataBundle = await liveResearchService.runLiveResearch(payload.matchRecord, "social_asset", { forceRefresh: true });
    const contextBundle = contextRetrievalService.loadQualitySamplesForStage("social_atomiser", "social_atomiser", platform);
    const aiIntelligenceBrief = await aiIntelligenceService.generateIntelligenceBrief({
      contextBundle,
      liveDataBundle,
      matchRecord: payload.matchRecord,
      workflowStage: "social_asset",
    });
    const assets = atomisationService.runPlatformAtomisationEngine({
        articleBrief: payload.articleBrief ?? payload.matchRecord.articleBrief,
        articleSourceObject,
        contentType,
        matchRecord: payload.matchRecord,
        platform,
        shepherdInterpretation: payload.shepherdInterpretation ?? payload.matchRecord.shepherdData,
        tone: payload.tone ?? "clear, football-native, responsible",
        versionCount: payload.versionCount ?? 3,
      }).map((asset) => {
        const sourceMap = sourceMapService.createSourceMap({
          aiIntelligenceBrief,
          articleBrief: payload.articleBrief ?? payload.matchRecord?.articleBrief,
          articleSourceObject,
          contextBundle,
          liveDataBundle,
          matchRecord: payload.matchRecord as MatchRecord,
          outputId: asset.assetId,
          outputType: "social_asset",
          platform,
          workflowStage: "social_asset",
        });
        return {
          ...asset,
          qualityGate: qualityGateService.runLiveQualityGate({
            aiIntelligenceBrief,
            liveDataBundle,
            matchRecord: payload.matchRecord as MatchRecord,
            sourceMap,
            text: asset.body,
          }),
          sourceMap,
        };
      });

    return NextResponse.json({
      aiIntelligenceBrief,
      evidenceSnapshot: liveDataBundle.evidenceSnapshot,
      liveDataBundle,
      result: assets,
    });
  } catch (caught) {
    return NextResponse.json({ error: caught instanceof Error ? caught.message : "Article atomisation failed." }, { status: 500 });
  }
}
