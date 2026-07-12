import { getApprovedArticles } from "@/lib/db/articles";
import { apiError, ok } from "@/lib/server/http";

export async function GET(request: Request) {
  try {
    return ok(await getApprovedArticles(request));
  } catch (error) {
    return apiError(error);
  }
}
