const teamNameMappings: Record<string, string> = {
  "cote d'ivoire": "Côte d'Ivoire",
  "cote divoire": "Côte d'Ivoire",
  "dr congo": "DR Congo",
  "drc": "DR Congo",
  "usa": "USA",
  "usmnt": "USA",
  "u.s.a.": "USA",
  "uk": "UK",
};

const acronyms = new Set(["afc", "as", "bk", "fc", "psg", "rc", "sc", "usa", "uk"]);

export function formatTeamName(teamName: string) {
  const trimmed = teamName.trim().replace(/\s+/g, " ");
  const lower = trimmed.toLowerCase();
  if (!trimmed) return "";
  if (teamNameMappings[lower]) return teamNameMappings[lower];

  return trimmed
    .split(" ")
    .map((word) => {
      const normalized = word.toLowerCase();
      if (acronyms.has(normalized)) return normalized.toUpperCase();
      if (normalized === "d'ivoire") return "d'Ivoire";
      return normalized
        .split("-")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join("-");
    })
    .join(" ");
}
