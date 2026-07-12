import { ApiError, apiError, created, ok, readJson, requireWriteAccess } from "@/lib/server/http";
import { listQaReviews, upsertQaReview } from "@/lib/server/qaReviewsRepository";
import type { QaReview } from "@/lib/types";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const data = await listQaReviews(request, {
      contentId: url.searchParams.get("contentId") ?? undefined,
      contentType: url.searchParams.get("contentType") ?? undefined,
      status: url.searchParams.get("status") ?? undefined,
    });

    return ok(data);
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    requireWriteAccess(request);

    const now = new Date().toISOString();
    const payload = await readJson<Partial<QaReview>>(request);

    if (!payload.contentId) {
      throw new ApiError(400, "contentId is required.");
    }

    if (payload.contentType && !["article", "asset"].includes(payload.contentType)) {
      throw new ApiError(400, "contentType must be article or asset.");
    }

    const review: QaReview = {
      contentId: payload.contentId,
      contentType: payload.contentType ?? "article",
      createdAt: payload.createdAt ?? now,
      guardrailScan: payload.guardrailScan ?? {},
      id: payload.id ?? crypto.randomUUID(),
      note: payload.note,
      reviewerId: payload.reviewerId,
      status: payload.status ?? "open",
      updatedAt: payload.updatedAt ?? now,
    };

    const data = await upsertQaReview(request, review);

    return created(data);
  } catch (error) {
    return apiError(error);
  }
}
