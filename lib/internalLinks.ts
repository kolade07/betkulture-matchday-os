export type InternalLinkTarget = {
  label: string;
  reason?: string;
  url: string;
};

export const internalLinkLibrary: InternalLinkTarget[] = [
  {
    label: "Probability vs Prediction",
    url: "/betting-iq/probability-vs-prediction",
  },
  {
    label: "Value vs Favourite Bias",
    url: "/betting-iq/value-vs-favourite-bias",
  },
  {
    label: "Draw Risk",
    url: "/betting-iq/draw-risk",
  },
  {
    label: "Over/Under Goals Context",
    url: "/betting-iq/over-under-goals",
  },
  {
    label: "How Shepherd Analysis Works",
    url: "/betkulture/how-shepherd-analysis-works",
  },
  {
    label: "World Cup 2026 Match Analysis",
    url: "/betkulture/world-cup-2026-match-analysis",
  },
  {
    label: "Matchday Scorecard",
    url: "/betkulture/matchday-scorecard",
  },
];

export const bettingIqConceptTaxonomy = [
  "Probability vs Prediction",
  "Value vs Favourite Bias",
  "Draw Risk",
  "Public Favourite Trap",
  "Market Movement",
  "Team News Impact",
  "Underdog Handicap Logic",
  "Over/Under Goals Context",
  "Correlation in Match Markets",
  "Post-Match Accountability",
  "Model Signal vs Public Perception",
] as const;
