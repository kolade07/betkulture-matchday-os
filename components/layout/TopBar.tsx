"use client";

import { useState } from "react";
import type { RefObject } from "react";
import { AppIcon } from "@/components/icons/AppIcon";
import { useAccount } from "@/hooks/useAccount";
import { useGlobalSearch } from "@/hooks/useGlobalSearch";
import { useMatches } from "@/hooks/useMasterWorkflow";

type TopBarProps = {
  isMenuOpen?: boolean;
  onMenuClick?: () => void;
  menuButtonRef?: RefObject<HTMLButtonElement | null>;
};

export function TopBar({ isMenuOpen = false, menuButtonRef, onMenuClick }: TopBarProps) {
  const { records } = useMatches();
  const { getDisplayName, getInitials } = useAccount();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const results = useGlobalSearch(records, query);

  function submitSearch() {
    if (results[0]) {
      window.location.href = results[0].href;
    }
  }

  return (
    <header className="sticky top-0 z-10 h-[74px] border-b border-[var(--bk-border)] bg-white/86 px-4 shadow-sm backdrop-blur sm:px-6 lg:px-8">
      <div className="flex h-full items-center justify-between gap-3">
        <button
          aria-controls="mobile-admin-navigation"
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="flex h-10 w-10 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-800 transition hover:border-orange-300 hover:text-orange-700 lg:hidden"
          onClick={onMenuClick}
          ref={menuButtonRef}
          type="button"
        >
          {isMenuOpen ? <span className="text-lg font-bold leading-none">x</span> : <AppIcon className="h-5 w-5" name="menu" />}
        </button>
        <div className="flex min-w-0 flex-1 justify-end gap-3">
          <div className="relative hidden w-full max-w-md sm:block">
          <label className="flex h-10 items-center gap-2 rounded-md border border-stone-200 bg-white/90 px-3 text-sm text-stone-500 shadow-sm">
            <AppIcon className="h-4 w-4" name="search" />
            <input
              aria-label="Search workflow"
              className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm outline-none"
              onBlur={() => window.setTimeout(() => setOpen(false), 120)}
              onChange={(event) => {
                setQuery(event.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={(event) => {
                if (event.key === "Enter") submitSearch();
              }}
              placeholder="Search matches, teams, and articles"
              type="search"
              value={query}
            />
          </label>
          {open && query.trim() ? (
            <div className="absolute right-0 top-12 z-20 w-full overflow-hidden rounded-lg border border-stone-200 bg-white shadow-xl">
              {results.length === 0 ? (
                <p className="px-4 py-3 text-sm text-stone-500">No results found</p>
              ) : (
                results.map((result) => (
                  <a className="block border-b border-stone-100 px-4 py-3 text-sm transition last:border-b-0 hover:bg-orange-50" href={result.href} key={`${result.group}-${result.href}-${result.label}`}>
                    <span className="block font-semibold text-stone-950">{result.label}</span>
                    <span className="text-xs text-stone-500">{result.group} · {result.meta}</span>
                  </a>
                ))
              )}
            </div>
          ) : null}
          </div>
          <a aria-label="Help" className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-700 transition hover:border-orange-300 hover:text-orange-600" href="/settings">
            <AppIcon className="mx-auto h-5 w-5" name="help" />
          </a>
          <a aria-label="Account" className="flex h-10 min-w-10 items-center gap-2 rounded-full bg-stone-100 px-2 text-sm font-bold text-stone-950 transition hover:bg-orange-100" href="/account" title={getDisplayName()}>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs shadow-sm">{getInitials()}</span>
            <span className="hidden max-w-28 truncate text-xs font-semibold lg:inline">{getDisplayName()}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
