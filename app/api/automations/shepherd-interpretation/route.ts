import { NextResponse } from "next/server";
import type { MatchRecord } from "@/lib/masterWorkflow";
import { parsePastedShepherdData, type ShepherdParsedSheet } from "@/lib/services/shepherdParserService";
import { runShepherdInterpretationEngine } from "@/lib/services/shepherdInterpretationService";

export async function POST(request: Request) {
  try {
    const payload = await request.json() as {
      matchRecord?: MatchRecord;
      parsedSheet?: ShepherdParsedSheet;
      rawInput?: string;
      selectedFixture?: string;
    };
    if (!payload.matchRecord) {
      return NextResponse.json({ error: "MatchRecord is required before interpreting Shepherd data." }, { status: 400 });
    }

    const parsedSheet = payload.parsedSheet ?? parsePastedShepherdData(payload.rawInput ?? "");
    return NextResponse.json({
      result: runShepherdInterpretationEngine(parsedSheet, payload.matchRecord, payload.selectedFixture),
    });
  } catch (caught) {
    return NextResponse.json({ error: caught instanceof Error ? caught.message : "Shepherd interpretation failed." }, { status: 500 });
  }
}
