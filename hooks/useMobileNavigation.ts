"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { visibleWorkflowNavItems } from "@/lib/workflowNavigation";

export function useMobileNavigation() {
  const activeRoute = usePathname() ?? "/";
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), []);
  const openMobileMenu = useCallback(() => setIsMobileMenuOpen(true), []);
  const toggleMobileMenu = useCallback(() => setIsMobileMenuOpen((open) => !open), []);
  const navigateAndClose = useCallback((_route: string) => {
    setIsMobileMenuOpen(false);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [activeRoute]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isMobileMenuOpen]);

  return useMemo(() => ({
    activeRoute,
    closeMobileMenu,
    closeOnEscape: closeMobileMenu,
    closeOnOutsideClick: closeMobileMenu,
    closeOnRouteChange: closeMobileMenu,
    isMobileMenuOpen,
    navigateAndClose,
    openMobileMenu,
    toggleMobileMenu,
    triggerRef,
    visibleNavItems: visibleWorkflowNavItems,
  }), [activeRoute, closeMobileMenu, isMobileMenuOpen, navigateAndClose, openMobileMenu, toggleMobileMenu]);
}
