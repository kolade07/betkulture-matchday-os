import { makeCollectionRoute } from "@/lib/server/routeFactory";
import { apiError, ok } from "@/lib/server/http";
import { listWorkflowItems } from "@/lib/server/workflowRepository";

const route = makeCollectionRoute("publishing");

export const POST = route.POST;

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const channel = url.searchParams.get("channel");
    const date = url.searchParams.get("date");
    const owner = url.searchParams.get("owner")?.toLowerCase();
    const status = url.searchParams.get("status") ?? undefined;
    const summary = url.searchParams.get("summary") === "true";
    const [items, assets] = await Promise.all([
      listWorkflowItems("publishing", request, { date: date ?? undefined, status }),
      listWorkflowItems("assets", request),
    ]);

    const filteredItems = items.filter((item) => {
      const linkedAsset = assets.find(
        (asset) => asset.id === item.assetId || item.assetIds.includes(asset.id),
      );
      const itemOwner = (item.owner ?? linkedAsset?.owner ?? item.qaApprovedBy).toLowerCase();

      return (
        (!channel || item.channel === channel) &&
        (!owner || itemOwner.includes(owner))
      );
    });

    if (summary) {
      return ok({
        communityHandoff: filteredItems.filter((item) =>
          ["WhatsApp", "Telegram"].includes(item.channel),
        ).length,
        items: filteredItems,
        needsQa: assets.filter((asset) => asset.status === "in_review").length,
        queueSummary: filteredItems.length,
        readyToSchedule: filteredItems.filter((item) =>
          ["ready", "queued"].includes(item.status),
        ).length,
      });
    }

    return ok(filteredItems);
  } catch (error) {
    return apiError(error);
  }
}
