import { BrandLogo } from "@/components/brand/BrandLogo";

type NavItem = {
  label: string;
  href: string;
};

const publicNavItems: NavItem[] = [
  { label: "Public Hub", href: "/public-hub" },
  { label: "Match Slate", href: "/public-hub#match-slate" },
  { label: "Scorecard", href: "/scorecard" },
];

type PublicSidebarProps = {
  activePath?: string;
};

function isActivePath(activePath: string, item: NavItem) {
  const current = activePath.replace(/\/$/, "") || "/";
  const target = item.href.split("#")[0].replace(/\/$/, "") || "/";

  if (item.label === "Match Slate") {
    return current.startsWith("/match/");
  }

  if (target === "/public-hub") {
    return current === target;
  }

  return current === target || current.startsWith(`${target}/`);
}

export function PublicSidebar({ activePath = "/public-hub" }: PublicSidebarProps) {
  return (
    <aside className="hidden w-[230px] shrink-0 border-r border-orange-100 bg-white/90 px-4 py-5 shadow-[12px_0_28px_rgba(68,64,60,0.05)] backdrop-blur lg:block">
      <div className="mb-8">
        <BrandLogo />
        <p className="bk-accent-text mt-1 text-xs font-medium uppercase tracking-wide">
          Public
        </p>
      </div>

      <nav aria-label="Public navigation" className="space-y-1">
        {publicNavItems.map((item) => {
          const active = isActivePath(activePath, item);

          return (
            <a
              aria-current={active ? "page" : undefined}
              className={[
                "block rounded-md px-3 py-2 text-sm font-medium transition",
                active
                  ? "bg-orange-400 text-white shadow-[0_0_18px_rgba(255,179,71,0.42)]"
                  : "text-stone-700 hover:bg-orange-50 hover:text-stone-950",
              ].join(" ")}
              href={item.href}
              key={item.href}
            >
              {item.label}
            </a>
          );
        })}
      </nav>
    </aside>
  );
}
