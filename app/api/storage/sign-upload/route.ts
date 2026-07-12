import { apiError, ok, readJson, requireWriteAccess } from "@/lib/server/http";
import { createSignedUploadUrl } from "@/lib/server/supabaseRest";
import { DEFAULT_STORAGE_BUCKET } from "@/lib/constants";

type SignUploadRequest = {
  assetId: string;
  contentType?: string;
  filename: string;
  visibility?: "private" | "public";
};

function sanitizeFileName(filename: string) {
  return filename
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 120);
}

export async function POST(request: Request) {
  try {
    requireWriteAccess(request);
    const payload = await readJson<SignUploadRequest>(request);

    if (!payload.assetId || !payload.filename) {
      return Response.json(
        { error: "assetId and filename are required." },
        { status: 400 },
      );
    }

    const visibility = payload.visibility ?? "private";
    const filename = sanitizeFileName(payload.filename);
    const path = `${visibility}/${encodeURIComponent(payload.assetId)}/${Date.now()}-${filename}`;
    const signedUpload = await createSignedUploadUrl({ path, request });

    return ok({
      bucket: process.env.SUPABASE_STORAGE_BUCKET ?? DEFAULT_STORAGE_BUCKET,
      contentType: payload.contentType ?? "application/octet-stream",
      storagePath: path,
      ...signedUpload,
    });
  } catch (error) {
    return apiError(error);
  }
}
