import { ApiError } from "@/lib/server/http";
import { deleteRow, patchRow, selectRow, selectRows, upsertRow } from "@/lib/server/supabaseRest";
import type { QaReview } from "@/lib/types";

type QaReviewRow = Record<string, unknown>;

type QaReviewListOptions = {
  contentId?: string;
  contentType?: string;
  status?: string;
};

function text(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function rowToQaReview(row: QaReviewRow): QaReview {
  return {
    contentId: text(row.content_id),
    contentType: row.content_type as QaReview["contentType"],
    createdAt: text(row.created_at),
    guardrailScan:
      row.guardrail_scan && typeof row.guardrail_scan === "object"
        ? (row.guardrail_scan as Record<string, unknown>)
        : {},
    id: text(row.id),
    note: text(row.note),
    reviewerId: text(row.reviewer_id),
    status: row.status as QaReview["status"],
    updatedAt: text(row.updated_at),
  };
}

function qaReviewToRow(review: QaReview) {
  return {
    content_id: review.contentId,
    content_type: review.contentType,
    created_at: review.createdAt,
    guardrail_scan: review.guardrailScan ?? {},
    id: review.id,
    note: review.note,
    reviewer_id: review.reviewerId,
    status: review.status,
    updated_at: review.updatedAt,
  };
}

function queryForOptions(options: QaReviewListOptions) {
  return {
    content_id: options.contentId ? `eq.${options.contentId}` : undefined,
    content_type: options.contentType ? `eq.${options.contentType}` : undefined,
    status: options.status ? `eq.${options.status}` : undefined,
  };
}

export async function listQaReviews(request: Request, options: QaReviewListOptions = {}) {
  const rows = await selectRows<QaReviewRow>(
    "qa_reviews",
    request,
    queryForOptions(options),
  );

  return rows.map(rowToQaReview);
}

export async function getQaReview(request: Request, id: string) {
  const row = await selectRow<QaReviewRow>("qa_reviews", request, id);

  if (!row) {
    throw new ApiError(404, "QA review not found.");
  }

  return rowToQaReview(row);
}

export async function upsertQaReview(request: Request, review: QaReview) {
  const row = await upsertRow<QaReviewRow>("qa_reviews", request, qaReviewToRow(review));

  if (!row) {
    throw new ApiError(500, "QA review was not returned after save.");
  }

  return rowToQaReview(row);
}

export async function updateQaReview(
  request: Request,
  id: string,
  changes: Partial<QaReview>,
) {
  const existing = await getQaReview(request, id);
  const nextReview = { ...existing, ...changes };
  const row = await patchRow<QaReviewRow>(
    "qa_reviews",
    request,
    id,
    qaReviewToRow(nextReview),
  );

  if (!row) {
    throw new ApiError(404, "QA review not found.");
  }

  return rowToQaReview(row);
}

export async function deleteQaReview(request: Request, id: string) {
  await deleteRow("qa_reviews", request, id);
}
