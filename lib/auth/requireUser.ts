import "server-only";

import { PermissionError } from "@/lib/api/errors";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";

export async function requireUser(request: Request) {
  const user = await getCurrentUser(request);

  if (!user) {
    throw new PermissionError("Authenticated Supabase user is required.");
  }

  return user;
}
