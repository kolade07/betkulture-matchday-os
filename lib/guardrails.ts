export type ScanStatus = "pass" | "warning" | "fail";

export type ScanIssueType =
  | "blocked_phrase"
  | "pressure_cta"
  | "missing_responsible_signal";

export type ScanIssue = {
  type: ScanIssueType;
  status: Exclude<ScanStatus, "pass">;
  phrase: string;
  message: string;
};

export type ScanCheck = {
  id: string;
  label: string;
  status: ScanStatus;
  matches: string[];
  message: string;
};

export type ScanResult = {
  status: ScanStatus;
  blockedPhrases: string[];
  pressureCtas: string[];
  missingResponsibleSignals: string[];
  checks: ScanCheck[];
  issues: ScanIssue[];
};

export const blockedPhrases = [
  "sure win",
  "guaranteed",
  "fixed match",
  "banker",
  "must bet",
  "stake big",
  "risk-free",
  "easy money",
  "lock",
  "cannot lose",
  "100% win",
  "book this code",
  "bet now",
] as const;

export const pressureCtas = [
  "hurry and bet",
  "bet immediately",
  "stake now",
  "do not miss this",
  "cash out big",
  "print money",
] as const;

export const requiredResponsibleSignals = [
  "18+",
  "No guarantees",
  "risk",
  "responsible",
] as const;

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function phrasePattern(phrase: string) {
  const escaped = escapeRegExp(phrase).replace(/\s+/g, "\\s+");
  const startsWithWord = /^\w/.test(phrase);
  const endsWithWord = /\w$/.test(phrase);

  return new RegExp(
    `${startsWithWord ? "\\b" : ""}${escaped}${endsWithWord ? "\\b" : ""}`,
    "i",
  );
}

function findPhrases(text: string, phrases: readonly string[]) {
  return phrases.filter((phrase) => phrasePattern(phrase).test(text));
}

function getOverallStatus(checks: ScanCheck[]): ScanStatus {
  if (checks.some((check) => check.status === "fail")) {
    return "fail";
  }

  if (checks.some((check) => check.status === "warning")) {
    return "warning";
  }

  return "pass";
}

export function scanContent(text: string): ScanResult {
  const blocked = findPhrases(text, blockedPhrases);
  const pressure = findPhrases(text, pressureCtas);
  const missingResponsibleSignals = requiredResponsibleSignals.filter(
    (signal) => !phrasePattern(signal).test(text),
  );

  const checks: ScanCheck[] = [
    {
      id: "blocked-phrases",
      label: "Certainty language",
      status: blocked.length > 0 ? "fail" : "pass",
      matches: blocked,
      message:
        blocked.length > 0
          ? "Blocked certainty language was detected."
          : "No blocked certainty language detected.",
    },
    {
      id: "pressure-ctas",
      label: "Pressure CTAs",
      status: pressure.length > 0 ? "fail" : "pass",
      matches: pressure,
      message:
        pressure.length > 0
          ? "Pressure call-to-action language was detected."
          : "No pressure CTA language detected.",
    },
    {
      id: "responsible-signals",
      label: "Responsible signals",
      status: missingResponsibleSignals.length > 0 ? "warning" : "pass",
      matches: missingResponsibleSignals,
      message:
        missingResponsibleSignals.length > 0
          ? "Required responsible signals are missing."
          : "All required responsible signals are present.",
    },
  ];

  const issues: ScanIssue[] = [
    ...blocked.map((phrase) => ({
      type: "blocked_phrase" as const,
      status: "fail" as const,
      phrase,
      message: "Remove certainty language before approval.",
    })),
    ...pressure.map((phrase) => ({
      type: "pressure_cta" as const,
      status: "fail" as const,
      phrase,
      message: "Remove pressure CTA language before approval.",
    })),
    ...missingResponsibleSignals.map((phrase) => ({
      type: "missing_responsible_signal" as const,
      status: "warning" as const,
      phrase,
      message: "Add this responsible signal before public publishing.",
    })),
  ];

  return {
    status: getOverallStatus(checks),
    blockedPhrases: blocked,
    pressureCtas: pressure,
    missingResponsibleSignals,
    checks,
    issues,
  };
}
