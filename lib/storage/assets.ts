import "server-only";

import { DEFAULT_STORAGE_BUCKET } from "@/lib/constants";
import { getServerEnv } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

function getBucket() {
  return getServerEnv().SUPABASE_STORAGE_BUCKET ?? DEFAULT_STORAGE_BUCKET;
}

export async function uploadAssetPreview(
  file: Blob,
  metadata: { assetId: string; filename: string; visibility?: "private" | "public" },
) {
  const supabase = createSupabaseAdminClient();
  const visibility = metadata.visibility ?? "private";
  const path = `${visibility}/${metadata.assetId}/${Date.now()}-${metadata.filename}`;
  const { error } = await supabase.storage.from(getBucket()).upload(path, file, {
    upsert: true,
  });

  if (error) {
    throw error;
  }

  return path;
}

export async function getSignedAssetUrl(path: string, expiresIn = 3600) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.storage
    .from(getBucket())
    .createSignedUrl(path, expiresIn);

  if (error) {
    throw error;
  }

  return data.signedUrl;
}

export async function deleteAssetFile(path: string) {
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.storage.from(getBucket()).remove([path]);

  if (error) {
    throw error;
  }
}

export async function attachFileToMediaAsset(assetId: string, storagePath: string) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("media_assets")
    .update({ storage_path: storagePath })
    .eq("id", assetId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}
