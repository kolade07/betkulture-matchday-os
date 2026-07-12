"use client";

import { updateItem } from "@/lib/localStore";

type UseInArticleLinkProps = {
  className: string;
  href: string;
  matchId: string;
};

export function UseInArticleLink({ className, href, matchId }: UseInArticleLinkProps) {
  function updateWorkflowStatus() {
    updateItem("matches", matchId, {
      status: "drafting",
      updatedAt: new Date().toISOString(),
      workflowStep: "editor",
    });
  }

  return (
    <a className={className} href={href} onClick={updateWorkflowStatus}>
      Use in Article
    </a>
  );
}
