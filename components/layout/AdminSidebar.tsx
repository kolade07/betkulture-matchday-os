 "use client";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { AppIcon } from "@/components/icons/AppIcon";
import { useAccount } from "@/hooks/useAccount";
import { useSidebarNavigation } from "@/hooks/useSidebarNavigation";

type AdminSidebarProps = {
  activePath?: string;
};

export function isActivePath(activePath: string, href: string) {
  const current = activePath.replace(/\/$/, "") || "/";
  const target = href.replace(/\/$/, "") || "/";

  if (target === "/" || target === "/dashboard") {
    return current === "/" || current === "/dashboard";
  }

  return current === target || current.startsWith(`${target}/`);
}

export function AdminSidebar({ activePath = "/" }: AdminSidebarProps) {
  const { getDisplayName, getInitials, account } = useAccount();
  const { visibleNavItems } = useSidebarNavigation();

  return (
    <aside className="hidden w-[230px] shrink-0 border-r border-[var(--bk-border)] bg-white/94 px-5 py-6 shadow-[12px_0_28px_rgba(68,64,60,0.04)] backdrop-blur lg:flex lg:flex-col">
      <div className="mb-7">
        <BrandLogo />
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-2">
        {visibleNavItems.map((item) => {
          const active = isActivePath(activePath, item.href);

          return (
            <a
              aria-current={active ? "page" : undefined}
              className={[
                "relative flex items-center gap-3 rounded-md px-3 py-2.5 text-[0.8rem] font-semibold transition",
                active
                  ? "bg-[var(--bk-orange-soft)] text-[var(--bk-orange)] shadow-[0_10px_24px_rgba(221,127,22,0.08)] before:absolute before:-left-3 before:top-2 before:h-[calc(100%-1rem)] before:w-1 before:rounded-full before:bg-[var(--bk-orange)]"
                  : "text-stone-800 hover:bg-[var(--bk-orange-soft)] hover:text-stone-950",
              ].join(" ")}
              href={item.href}
              key={item.id}
            >
              <span className="flex h-6 w-6 items-center justify-center" aria-hidden="true">
                <AppIcon className="h-5 w-5" name={item.icon} />
              </span>
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>
      <a className="mt-6 flex items-center gap-3 border-t border-[var(--bk-border)] pt-5 transition hover:text-[var(--bk-orange)]" href="/account">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-950 text-sm font-bold text-white">{getInitials()}</span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-stone-950">{getDisplayName()}</p>
          <p className="truncate text-xs text-stone-500">{account.role || "Admin"}</p>
        </div>
      </a>
    </aside>
  );
}
