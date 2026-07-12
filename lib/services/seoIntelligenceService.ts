import type { ArticleBrief, MatchRecord } from "@/lib/masterWorkflow";

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export const seoIntelligenceService = {
  checkHeadingStructure(brief: ArticleBrief) {
    return {
      issues: brief.recommendedOutline.length >= 5 ? [] : ["Brief outline should include at least five useful sections."],
      passed: brief.recommendedOutline.length >= 5,
    };
  },
  createSeoChecklist(brief: ArticleBrief) {
    return [
      Boolean(brief.seoTitle) ? "SEO title ready" : "SEO title missing",
      Boolean(brief.metaDescription) ? "Meta description ready" : "Meta description missing",
      brief.internalLinkTargets.length ? "Internal links included" : "Internal links missing",
      brief.sourceChecks.length ? "Source checks included" : "Source checks missing",
    ];
  },
  generateKeywordTargets(matchRecord: MatchRecord) {
    return {
      primaryKeyword: matchRecord.aiEnrichment.primaryKeyword,
      secondaryKeywords: matchRecord.aiEnrichment.secondaryKeywords,
    };
  },
  generateSearchIntent(matchRecord: MatchRecord) {
    return `${matchRecord.aiEnrichment.fixture} readers need match context, team-news checks, Shepherd signal interpretation, and responsible football education.`;
  },
  recommendInternalLinks(matchRecord: MatchRecord) {
    return matchRecord.aiEnrichment.internalLinkTargets;
  },
  suggestMetaDescription(matchRecord: MatchRecord) {
    return matchRecord.aiEnrichment.suggestedMetaDescription;
  },
  suggestSeoTitle(matchRecord: MatchRecord) {
    return matchRecord.aiEnrichment.suggestedSeoTitle;
  },
  suggestSlug(matchRecord: MatchRecord) {
    return slugify(`${matchRecord.aiEnrichment.fixture}-${matchRecord.userInput.tournament}-context`);
  },
};
