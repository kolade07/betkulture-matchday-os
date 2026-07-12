import { NextResponse } from "next/server";
import type { ArticleBrief, ArticleSourceObject, MatchRecord, SocialAsset, ShepherdInterpretationRecord } from "@/lib/masterWorkflow";
import { atomisationService } from "@/lib/services/atomisationService";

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

    return NextResponse.json({
      result: atomisationService.runPlatformAtomisationEngine({
        articleBrief: payload.articleBrief ?? payload.matchRecord.articleBrief,
        articleSourceObject,
        contentType: payload.contentType ?? "thread",
        matchRecord: payload.matchRecord,
        platform: payload.platform ?? "X",
        shepherdInterpretation: payload.shepherdInterpretation ?? payload.matchRecord.shepherdData,
        tone: payload.tone ?? "clear, football-native, responsible",
        versionCount: payload.versionCount ?? 3,
      }),
    });
  } catch (caught) {
    return NextResponse.json({ error: caught instanceof Error ? caught.message : "Article atomisation failed." }, { status: 500 });
  }
}
