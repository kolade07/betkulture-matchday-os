type StickyPageAccentSvgProps = {
  variant?: "dashboard" | "intake" | "shepherd" | "editor" | "qa" | "publishing" | "reports" | "default";
};

const variantClasses: Record<NonNullable<StickyPageAccentSvgProps["variant"]>, string> = {
  dashboard: "right-2 top-20 h-48 w-[42rem] opacity-45",
  default: "right-4 top-20 h-44 w-[38rem] opacity-30",
  editor: "right-0 top-20 h-52 w-[44rem] opacity-35",
  intake: "right-0 top-20 h-52 w-[44rem] opacity-38",
  publishing: "right-0 top-20 h-52 w-[44rem] opacity-36",
  qa: "right-0 top-20 h-48 w-[42rem] opacity-34",
  reports: "right-0 top-20 h-48 w-[42rem] opacity-34",
  shepherd: "right-0 top-20 h-52 w-[44rem] opacity-38",
};

export function StickyPageAccentSvg({ variant = "default" }: StickyPageAccentSvgProps) {
  return (
    <div className={`pointer-events-none sticky z-[1] -mb-28 ml-auto hidden overflow-visible lg:block ${variantClasses[variant]}`}>
      <img
        alt=""
        className="h-full w-full object-contain object-right-top"
        src="/betkulture_matchday_os_header_vector.svg"
      />
    </div>
  );
}
