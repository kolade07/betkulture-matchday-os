import "server-only";

import type { MatchRecord, ResearchPurpose } from "@/lib/masterWorkflow";
import { matchDataProviderService } from "@/lib/services/matchDataProviderService";

export function fetchSportsData(matchRecord: MatchRecord, researchPurpose: ResearchPurpose) {
  return matchDataProviderService.fetchConfiguredProviderData(matchRecord, researchPurpose);
}

export const sportsDataProviderService = {
  fetchSportsData,
};
