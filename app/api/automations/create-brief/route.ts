import { NextResponse } from "next/server";
import type { MatchRecord, ShepherdInterpretationRecord } from "@/lib/masterWorkflow";
import { seoBriefService } from "@/lib/services/seoBriefService";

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

    return NextResponse.json({
      result: seoBriefService.runSeoBriefEngine(payload.matchRecord, shepherdInterpretation),
    });
  } catch (caught) {
    return NextResponse.json({ error: caught instanceof Error ? caught.message : "Article brief creation failed." }, { status: 500 });
  }
}
