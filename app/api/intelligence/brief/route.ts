import { createLiveResearchResponse } from "@/lib/server/liveResearchRoute";

export async function POST(request: Request) {
  return createLiveResearchResponse(request, "btg_brief");
}
