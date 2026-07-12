import { NextResponse } from "next/server";
import { runMatchIntelligenceEngine } from "@/lib/services/matchIntelligenceService";
import type { MatchUserInput } from "@/lib/masterWorkflow";

export async function POST(request: Request) {
  try {
    const payload = await request.json() as { formData?: MatchUserInput };
    if (!payload.formData) {
      return NextResponse.json({ error: "Match intake form data is required." }, { status: 400 });
    }

    return NextResponse.json({ result: runMatchIntelligenceEngine(payload.formData) });
  } catch (caught) {
    return NextResponse.json({ error: caught instanceof Error ? caught.message : "Match enrichment failed." }, { status: 500 });
  }
}
