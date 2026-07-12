import { apiError, ok, readJson, requireWriteAccess } from "@/lib/server/http";
import { createSignedDownloadUrl } from "@/lib/server/supabaseRest";
import { DEFAULT_STORAGE_BUCKET } from "@/lib/constants";

type SignDownloadRequest = {
  expiresIn?: number;
  path: string;
};

function isSafeStoragePath(path: string) {
  return (
    !path.includes("..") &&
    (path.startsWith("private/") || path.startsWith("public/")) &&
    path.length <= 500
  );
}

export async function POST(request: Request) {
  try {
    requireWriteAccess(request);
    const payload = await readJson<SignDownloadRequest>(request);

    if (!payload.path || !isSafeStoragePath(payload.path)) {
      return Response.json({ error: "A valid storage path is required." }, { status: 400 });
    }

    const signedDownload = await createSignedDownloadUrl({
      expiresIn: payload.expiresIn,
      path: payload.path,
      request,
    });

    return ok({
      bucket: process.env.SUPABASE_STORAGE_BUCKET ?? DEFAULT_STORAGE_BUCKET,
      path: payload.path,
      ...signedDownload,
    });
  } catch (error) {
    return apiError(error);
  }
}
