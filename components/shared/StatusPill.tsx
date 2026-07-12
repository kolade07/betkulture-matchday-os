import type { ReactNode } from "react";

export type StatusTone = "green" | "amber" | "red" | "stone" | "purple" | "blue";

type StatusPillProps = {
  children: ReactNode;
  tone?: StatusTone;
};

const toneClasses: Record<StatusTone, string> = {
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  blue: "border-sky-200 bg-sky-50 text-sky-800",
  green: "border-emerald-200 bg-emerald-50 text-emerald-800",
  purple: "border-violet-200 bg-violet-50 text-violet-800",
  red: "border-red-200 bg-red-50 text-red-800",
  stone: "border-stone-200 bg-stone-50 text-stone-700",
};

export function getStatusTone(status?: string): StatusTone {
  const normalizedStatus = status?.toLowerCase().replaceAll(" ", "_");

  if (normalizedStatus === "approved" || normalizedStatus === "published" || normalizedStatus === "ready" || normalizedStatus === "scheduled") {
    return "green";
  }

  if (normalizedStatus === "reviewed" || normalizedStatus === "atg") {
    return "purple";
  }

  if (
    normalizedStatus === "in_review" ||
    normalizedStatus === "needs_revision" ||
    normalizedStatus === "needs_qa" ||
    normalizedStatus === "qa" ||
    normalizedStatus === "interpreting" ||
    normalizedStatus === "atomising"
  ) {
    return "amber";
  }

  if (normalizedStatus === "draft" || normalizedStatus === "drafting" || normalizedStatus === "intake") {
    return "blue";
  }

  if (normalizedStatus === "held" || normalizedStatus === "blocked") {
    return "red";
  }

  return "stone";
}

export function StatusPill({ children, tone = "stone" }: StatusPillProps) {
  return (
    <span
      className={[
        "inline-flex h-6 items-center whitespace-nowrap rounded-full border px-2.5 text-xs font-semibold leading-none",
        toneClasses[tone],
      ].join(" ")}
    >
      {children}
    </span>
  );
}
