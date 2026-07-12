"use client";

import type { ReactNode } from "react";
import { AdminSidebar, isActivePath } from "@/components/layout/AdminSidebar";
import { TopBar } from "@/components/layout/TopBar";
import { StickyPageAccentSvg } from "@/components/illustrations/StickyPageAccentSvg";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { AppIcon } from "@/components/icons/AppIcon";
import { useAccount } from "@/hooks/useAccount";
import { useMobileNavigation } from "@/hooks/useMobileNavigation";

type AdminShellProps = {
  activePath?: string;
  children: ReactNode;
};

export function AdminShell({ activePath = "/", children }: AdminShellProps) {
  const { account, getDisplayName, getInitials } = useAccount();
  const {
    closeMobileMenu,
    isMobileMenuOpen,
    navigateAndClose,
    toggleMobileMenu,
    triggerRef,
    visibleNavItems,
  } = useMobileNavigation();
  const variant =
    activePath.includes("match-intake") ? "intake" :
    activePath.includes("shepherd") ? "shepherd" :
    activePath.includes("article") || activePath.includes("editor") ? "editor" :
    activePath.includes("qa") ? "qa" :
    activePath.includes("publishing") ? "publishing" :
    activePath.includes("reports") ? "reports" :
    activePath.includes("dashboard") || activePath === "/" ? "dashboard" : "default";

  return (
    <div className="page-texture product-canvas min-h-screen bg-transparent text-stone-950">
      <div className="flex min-h-screen">
        <AdminSidebar activePath={activePath} />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar isMenuOpen={isMobileMenuOpen} menuButtonRef={triggerRef} onMenuClick={toggleMobileMenu} />
          <main className="relative flex-1 px-4 py-5 sm:px-5 lg:px-7">
            <StickyPageAccentSvg variant={variant} />
            <div className="relative z-[2]">{children}</div>
          </main>
        </div>
      </div>
      {isMobileMenuOpen ? (
        <div className="fixed inset-0 z-[10000] lg:hidden">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-stone-950/35"
            onClick={closeMobileMenu}
            type="button"
          />
          <aside
            aria-modal="true"
            className="relative flex h-full w-[min(86vw,300px)] flex-col border-r border-[var(--bk-border)] bg-white px-5 py-6 shadow-2xl"
            id="mobile-admin-navigation"
            role="dialog"
          >
            <div className="flex items-center justify-between gap-3">
              <BrandLogo />
              <button
                aria-label="Close navigation"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 text-stone-700"
                onClick={closeMobileMenu}
                type="button"
              >
                x
              </button>
            </div>
            <nav aria-label="Mobile admin navigation" className="mt-7 flex-1 space-y-2 overflow-y-auto">
              {visibleNavItems.map((item) => {
                const active = isActivePath(activePath, item.href);
                return (
                  <a
                    aria-current={active ? "page" : undefined}
                    className={[
                      "flex min-h-11 items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition",
                      active
                        ? "bg-[var(--bk-orange-soft)] text-[var(--bk-orange)]"
                        : "text-stone-800 hover:bg-[var(--bk-orange-soft)]",
                    ].join(" ")}
                    href={item.href}
                    key={item.id}
                    onClick={() => navigateAndClose(item.href)}
                  >
                    <AppIcon className="h-5 w-5" name={item.icon} />
                    {item.label}
                  </a>
                );
              })}
            </nav>
            <div className="mt-5 grid gap-2 border-t border-[var(--bk-border)] pt-5">
            <a className="flex items-center gap-3" href="/account" onClick={() => navigateAndClose("/account")}>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-950 text-sm font-bold text-white">{getInitials()}</span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-stone-950">{getDisplayName()}</span>
                <span className="block truncate text-xs text-stone-500">{account.role || "Admin"}</span>
              </span>
            </a>
            <a className="flex min-h-10 items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold text-stone-800 hover:bg-[var(--bk-orange-soft)]" href="/settings" onClick={() => navigateAndClose("/settings")}>
              <AppIcon className="h-5 w-5" name="help" />
              Settings
            </a>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
