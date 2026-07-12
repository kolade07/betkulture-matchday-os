import { NextResponse } from "next/server";
import type { SocialAsset } from "@/lib/masterWorkflow";
import { qualityGateService } from "@/lib/services/qualityGateService";

export async function POST(request: Request) {
  try {
    const payload = await request.json() as { asset?: SocialAsset; text?: string };
    const text = payload.text ?? payload.asset?.body;
    if (!text) {
      return NextResponse.json({ error: "Text or SocialAsset is required before QA review." }, { status: 400 });
    }

    return NextResponse.json({
      result: {
        platformFit: payload.asset ? qualityGateService.checkPlatformFit(payload.asset) : undefined,
        responsibleLanguage: qualityGateService.checkResponsibleLanguage(text),
      },
    });
  } catch (caught) {
    return NextResponse.json({ error: caught instanceof Error ? caught.message : "QA check failed." }, { status: 500 });
  }
}
