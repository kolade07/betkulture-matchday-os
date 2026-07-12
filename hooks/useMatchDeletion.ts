"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { matchDeletionService, type MatchDeletionImpact } from "@/lib/services/matchDeletionService";

export function useMatchDeletion(matchId: string, redirectTo = "/reports") {
  const router = useRouter();
  const [error, setError] = useState("");
  const [impact, setImpact] = useState<MatchDeletionImpact>();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  return useMemo(() => ({
    closeDeleteDialog() {
      setIsOpen(false);
      setError("");
    },
    async confirmDeleteMatch() {
      setIsDeleting(true);
      setError("");
      try {
        matchDeletionService.deleteMatchAndRelations(matchId, "delete_all_related");
        window.dispatchEvent(new Event("betkulture-master-records-updated"));
        window.sessionStorage?.setItem("betkulture.matchday-os.toast", "Match deleted successfully.");
        if (redirectTo) router.push(redirectTo);
        return true;
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Delete failed.");
        return false;
      } finally {
        setIsDeleting(false);
      }
    },
    error,
    impact,
    isDeleting,
    isOpen,
    loadDeletionImpact() {
      const next = matchDeletionService.loadDeletionImpact(matchId);
      setImpact(next);
      return next;
    },
    openDeleteDialog() {
      setImpact(matchDeletionService.loadDeletionImpact(matchId));
      setIsOpen(true);
    },
  }), [error, impact, isDeleting, isOpen, matchId, redirectTo, router]);
}
