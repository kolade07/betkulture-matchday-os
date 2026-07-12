import { qaCommentSchema, qaReviewSchema } from "@/lib/schemas";
import { upsertRow } from "@/lib/server/supabaseRest";
import {
  deleteQaReview,
  getQaReview,
  listQaReviews,
  updateQaReview,
  upsertQaReview,
} from "@/lib/server/qaReviewsRepository";
import type { QAComment, QaReview } from "@/lib/types";

export async function createQaReview(request: Request, input: unknown) {
  const parsed = qaReviewSchema.parse(input);
  const now = new Date().toISOString();
  const review: QaReview = {
    contentId: parsed.contentId,
    contentType: parsed.contentType,
    createdAt: now,
    guardrailScan: parsed.guardrailScan,
    id: parsed.id ?? `qa-${parsed.contentType}-${parsed.contentId}`,
    note: parsed.note,
    reviewerId: parsed.reviewerId,
    status: parsed.status,
    updatedAt: now,
  };

  return upsertQaReview(request, review);
}

export { deleteQaReview, getQaReview, listQaReviews, updateQaReview };

export async function createQaComment(request: Request, input: unknown) {
  const parsed = qaCommentSchema.parse(input);
  const comment: QAComment = {
    authorUserId: parsed.authorUserId,
    body: parsed.body,
    createdAt: new Date().toISOString(),
    id: parsed.id ?? `qa-comment-${Date.now()}`,
    qaReviewId: parsed.qaReviewId,
  };

  return upsertRow("qa_comments", request, {
    author_user_id: comment.authorUserId,
    body: comment.body,
    created_at: comment.createdAt,
    id: comment.id,
    qa_review_id: comment.qaReviewId,
  });
}
