import { NextResponse } from "next/server";
import type { WorkflowPublishingItem } from "@/lib/masterWorkflow";
import { hubSpotPublishingService } from "@/lib/hubspotPublishingService";

export async function POST(request: Request) {
  try {
    const payload = await request.json() as { item?: WorkflowPublishingItem; items?: WorkflowPublishingItem[] };
    if (payload.item) {
      return NextResponse.json({
        result: {
          item: payload.item,
          sync: hubSpotPublishingService.syncPublishingItem(),
        },
      });
    }
    if (payload.items?.length) {
      return NextResponse.json({
        result: {
          items: payload.items,
          sync: hubSpotPublishingService.syncPublishingQueue(),
        },
      });
    }

    return NextResponse.json({ error: "Publishing item or queue is required for HubSpot sync." }, { status: 400 });
  } catch (caught) {
    return NextResponse.json({ error: caught instanceof Error ? caught.message : "Publishing sync failed." }, { status: 500 });
  }
}
