import type { ReactNode } from "react";
import { PublicSidebar } from "@/components/layout/PublicSidebar";
import { TopBar } from "@/components/layout/TopBar";
import { StickyPageAccentSvg } from "@/components/illustrations/StickyPageAccentSvg";

type PublicShellProps = {
  activePath?: string;
  children: ReactNode;
};

export function PublicShell({ activePath = "/public-hub", children }: PublicShellProps) {
  return (
    <div className="page-texture product-canvas min-h-screen bg-transparent text-stone-950">
      <div className="flex min-h-screen">
        <PublicSidebar activePath={activePath} />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <main className="relative flex-1 px-4 py-5 sm:px-5 lg:px-7">
            <StickyPageAccentSvg variant="default" />
            <div className="relative z-[2]">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
