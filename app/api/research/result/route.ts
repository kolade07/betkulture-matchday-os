import { createLiveResearchResponse } from "@/lib/server/liveResearchRoute";

export async function POST(request: Request) {
  return createLiveResearchResponse(request, "atg_review");
}
