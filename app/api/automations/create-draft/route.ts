import { NextResponse } from "next/server";
import type { ArticleBrief, MatchRecord } from "@/lib/masterWorkflow";
import { articleGenerationService } from "@/lib/services/articleGenerationService";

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

    return NextResponse.json({
      result: articleGenerationService.generateArticleDraftFromSources(articleBrief, payload.matchRecord),
    });
  } catch (caught) {
    return NextResponse.json({ error: caught instanceof Error ? caught.message : "Article draft creation failed." }, { status: 500 });
  }
}
