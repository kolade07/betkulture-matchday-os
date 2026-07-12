import { apiError, noContent, ok, readJson, requireWriteAccess } from "@/lib/server/http";
import {
  deleteQaReview,
  getQaReview,
  updateQaReview,
} from "@/lib/server/qaReviewsRepository";
import type { QaReview } from "@/lib/types";

type RouteParams = Promise<{
  id: string;
}>;

export async function DELETE(request: Request, context: { params: RouteParams }) {
  try {
    requireWriteAccess(request);
    const { id } = await context.params;
    await deleteQaReview(request, decodeURIComponent(id));

    return noContent();
  } catch (error) {
    return apiError(error);
  }
}

export async function GET(request: Request, context: { params: RouteParams }) {
  try {
    const { id } = await context.params;
    const data = await getQaReview(request, decodeURIComponent(id));

    return ok(data);
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, context: { params: RouteParams }) {
  try {
    requireWriteAccess(request);

    const { id } = await context.params;
    const payload = await readJson<Partial<QaReview>>(request);
    const data = await updateQaReview(request, decodeURIComponent(id), {
      ...payload,
      updatedAt: new Date().toISOString(),
    });

    return ok(data);
  } catch (error) {
    return apiError(error);
  }
}
