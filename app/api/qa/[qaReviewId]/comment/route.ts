import { createQaComment, getQaReview, updateQaReview } from "@/lib/db/qa";
import { apiError, created, readJson, requireWriteAccess } from "@/lib/server/http";

type RouteParams = Promise<{
  qaReviewId: string;
}>;

export async function POST(request: Request, context: { params: RouteParams }) {
  try {
    requireWriteAccess(request);

    const { qaReviewId } = await context.params;
    const reviewId = decodeURIComponent(qaReviewId);
    const payload = await readJson<{ body?: string; note?: string }>(request);
    const review = await getQaReview(request, reviewId);
    const comment = await createQaComment(request, {
      body: payload.body ?? payload.note ?? "Reviewer note added.",
      qaReviewId: reviewId,
    });

    await updateQaReview(request, reviewId, {
      note: [review.note, payload.note ?? payload.body].filter(Boolean).join("\n"),
    });

    return created(comment);
  } catch (error) {
    return apiError(error);
  }
}
