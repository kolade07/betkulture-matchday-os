import { createArticle } from "@/lib/db/articles";
import { getMatchById, updateMatch } from "@/lib/db/matches";
import { getShepherdByMatchId } from "@/lib/db/shepherd";
import { createWorkflowEvent } from "@/lib/db/workflow";
import { getRouteForWorkflowStep } from "@/lib/routes";
import { apiError, ok, requireWriteAccess } from "@/lib/server/http";
import { listWorkflowItems } from "@/lib/server/workflowRepository";

type RouteParams = Promise<{
  id: string;
}>;

export async function POST(request: Request, context: { params: RouteParams }) {
  try {
    requireWriteAccess(request);

    const { id } = await context.params;
    const matchId = decodeURIComponent(id);
    const existingArticles = await listWorkflowItems("articles", request, {
      matchId,
    });
    const existingBtg = existingArticles.find((article) => article.type === "BTG");

    if (existingBtg) {
      await updateMatch(request, matchId, {
        status: "drafting",
        workflowStep: "editor",
      });

      return ok({
        articleId: existingBtg.id,
        nextRoute: `/editor?articleId=${encodeURIComponent(existingBtg.id)}`,
      });
    }

    const match = await getMatchById(request, matchId);
    const shepherd = await getShepherdByMatchId(request, matchId);
    const article = await createArticle(request, {
      body: [
        `${match.homeTeam} vs ${match.awayTeam} is a BTG context read with uncertainty left visible.`,
        shepherd?.plainLanguageRead,
        ...(shepherd?.editorialTakeaways ?? []),
        "What could change the read: check against team news, venue rhythm, and late availability.",
        match.responsibleWording,
      ]
        .filter(Boolean)
        .join("\n\n"),
      internalLinks: match.internalLinks ?? [],
      matchId,
      metaDescription:
        match.contentAngle ??
        `${match.homeTeam} vs ${match.awayTeam} context with responsible risk-aware framing.`,
      outline: [
        "Introduction",
        "Match info",
        "Key battle",
        "Shepherd match angles",
        "What could change the read",
        "Responsible note",
      ],
      responsibleWording: match.responsibleWording,
      shepherdId: shepherd?.id,
      status: "draft",
      title: `${match.homeTeam} vs ${match.awayTeam}: BTG context read`,
      type: "BTG",
      workflowStep: "editor",
    });

    await updateMatch(request, matchId, {
      status: "drafting",
      workflowStep: "editor",
    });
    await createWorkflowEvent(request, {
      articleId: article.id,
      eventType: "shepherd_used_in_article",
      matchId,
      toStatus: "drafting",
    });

    return ok({
      articleId: article.id,
      nextRoute: getRouteForWorkflowStep("editor", matchId),
    });
  } catch (error) {
    return apiError(error);
  }
}
