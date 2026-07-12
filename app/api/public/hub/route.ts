import { apiError, ok } from "@/lib/server/http";
import { listWorkflowItems } from "@/lib/server/workflowRepository";

function isPublicMatch(status: string) {
  return ["scheduled", "published", "reviewed"].includes(status);
}

export async function GET(request: Request) {
  try {
    const [matches, articles, scorecards] = await Promise.all([
      listWorkflowItems("matches", request),
      listWorkflowItems("articles", request),
      listWorkflowItems("scorecard", request),
    ]);
    const publicMatches = matches.filter((match) => isPublicMatch(match.status));
    const publicArticles = articles.filter((article) => article.status === "published");
    const publicScorecards = scorecards.filter(
      (scorecard) => scorecard.status === "published",
    );

    return ok({
      featuredMatch: publicMatches[0] ?? null,
      loopExplainer:
        "BTG read -> Match happens -> ATG review -> Scorecard memory",
      matchSlate: publicMatches,
      scorecardPreview: publicScorecards.slice(0, 3),
      trustLoopStats: {
        atgReviewsCompleted: publicArticles.filter((article) => article.type === "ATG").length,
        btgReadsAvailable: publicArticles.filter((article) => article.type === "BTG").length,
        matchesCovered: publicMatches.length,
        scorecardUpdated: publicScorecards.length,
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
