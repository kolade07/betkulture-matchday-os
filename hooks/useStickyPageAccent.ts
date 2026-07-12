"use client";

export function useStickyPageAccent(variant = "default") {
  return {
    error: null,
    loading: false,
    variant,
  };
}
