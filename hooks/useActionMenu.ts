"use client";

import { useCallback, useEffect, useState } from "react";

type MenuPosition = {
  left: number;
  top: number;
};

export function useActionMenu(menuWidth = 208, menuHeight = 320) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);

  const closeMenu = useCallback(() => {
    setOpenMenuId(null);
    setAnchorRect(null);
  }, []);

  const openMenu = useCallback((menuId: string, anchorElement: HTMLElement) => {
    setOpenMenuId(menuId);
    setAnchorRect(anchorElement.getBoundingClientRect());
  }, []);

  const toggleMenu = useCallback((menuId: string, anchorElement: HTMLElement) => {
    setOpenMenuId((current) => {
      const rect = anchorElement.getBoundingClientRect();
      setAnchorRect(current === menuId ? null : rect);
      return current === menuId ? null : menuId;
    });
  }, []);

  const calculateMenuPosition = useCallback((): MenuPosition => {
    if (!anchorRect) return { left: 0, top: 0 };
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const left = Math.min(Math.max(12, anchorRect.right - menuWidth), viewportWidth - menuWidth - 12);
    const belowTop = anchorRect.bottom + 8;
    const top = belowTop + menuHeight > viewportHeight ? Math.max(12, anchorRect.top - menuHeight - 8) : belowTop;
    return { left, top };
  }, [anchorRect, menuHeight, menuWidth]);

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") closeMenu();
    }
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", closeMenu);
    window.addEventListener("scroll", closeMenu, true);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", closeMenu);
      window.removeEventListener("scroll", closeMenu, true);
    };
  }, [closeMenu]);

  return {
    anchorRect,
    calculateMenuPosition,
    closeMenu,
    closeOnEscape: closeMenu,
    closeOnOutsideClick: closeMenu,
    closeOnScroll: closeMenu,
    menuPosition: calculateMenuPosition(),
    openMenu,
    openMenuId,
    toggleMenu,
  };
}
