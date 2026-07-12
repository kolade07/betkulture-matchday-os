import { getQaReview, updateQaReview } from "@/lib/db/qa";
import { apiError, ok, readJson, requireWriteAccess } from "@/lib/server/http";
import type { QaReview } from "@/lib/types";

type RouteParams = Promise<{
  qaReviewId: string;
}>;

export async function GET(request: Request, context: { params: RouteParams }) {
  try {
    const { qaReviewId } = await context.params;
    const data = await getQaReview(request, decodeURIComponent(qaReviewId));

    return ok(data);
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, context: { params: RouteParams }) {
  try {
    requireWriteAccess(request);

    const { qaReviewId } = await context.params;
    const payload = await readJson<Partial<QaReview>>(request);
    const data = await updateQaReview(request, decodeURIComponent(qaReviewId), payload);

    return ok(data);
  } catch (error) {
    return apiError(error);
  }
}
