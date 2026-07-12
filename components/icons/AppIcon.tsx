import type { SVGProps } from "react";

export type AppIconName =
  | "article"
  | "asset"
  | "bell"
  | "calendar"
  | "check"
  | "clock"
  | "dashboard"
  | "delete"
  | "duplicate"
  | "edit"
  | "external"
  | "filter"
  | "folder"
  | "help"
  | "intake"
  | "library"
  | "menu"
  | "more"
  | "publishing"
  | "qa"
  | "reports"
  | "save"
  | "search"
  | "send"
  | "shepherd"
  | "social"
  | "upload"
  | "user"
  | "warning";

type AppIconProps = SVGProps<SVGSVGElement> & {
  name: AppIconName;
};

const paths: Record<AppIconName, string[]> = {
  article: ["M5 20h14", "M7 4h7l3 3v13H7z", "M10 9h4", "M10 13h6"],
  asset: ["M4 6h16v12H4z", "M8 10l2 2 3-4 3 6"],
  bell: ["M18 8a6 6 0 0 0-12 0c0 7-3 7-3 7h18s-3 0-3-7", "M10 20h4"],
  calendar: ["M5 4v3", "M19 4v3", "M4 8h16", "M5 6h14v14H5z"],
  check: ["M20 6 9 17l-5-5"],
  clock: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 7v6l4 2"],
  dashboard: ["M4 4h7v7H4z", "M13 4h7v7h-7z", "M4 13h7v7H4z", "M13 13h7v7h-7z"],
  delete: ["M4 7h16", "M10 11v6", "M14 11v6", "M6 7l1 13h10l1-13", "M9 7V4h6v3"],
  duplicate: ["M8 8h12v12H8z", "M4 16V4h12"],
  edit: ["M4 20h4l11-11-4-4L4 16z", "M13 6l4 4"],
  external: ["M14 4h6v6", "M10 14 20 4", "M20 14v6H4V4h6"],
  filter: ["M4 6h16", "M7 12h10", "M10 18h4"],
  folder: ["M3 7h7l2 2h9v10H3z"],
  help: ["M12 18h.01", "M9.5 9a2.5 2.5 0 1 1 4.2 1.8c-.9.7-1.7 1.2-1.7 2.7", "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z"],
  intake: ["M7 3v4", "M17 3v4", "M5 6h14v15H5z", "M8 11h8", "M8 15h5"],
  library: ["M3 7h7l2 2h9v10H3z", "M7 13h10"],
  menu: ["M4 7h16", "M4 12h16", "M4 17h16"],
  more: ["M5 12h.01", "M12 12h.01", "M19 12h.01"],
  publishing: ["M21 3 10 14", "M21 3l-7 18-4-7-7-4z"],
  qa: ["M12 3 20 7v5c0 5-3.4 8-8 9-4.6-1-8-4-8-9V7z", "M9 12l2 2 4-5"],
  reports: ["M5 20V9", "M12 20V4", "M19 20v-7"],
  save: ["M5 4h12l2 2v14H5z", "M8 4v6h8", "M8 17h8"],
  search: ["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z", "M21 21l-4.3-4.3"],
  send: ["M21 3 10 14", "M21 3l-7 18-4-7-7-4z"],
  shepherd: ["M4 17c4-10 12-10 16 0", "M7 17c3-6 7-6 10 0", "M12 3v9"],
  social: ["M18 8a3 3 0 1 0-2.8-4", "M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", "M18 16a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", "M8.7 16.5l6.6-4", "M8.8 19.4l6.4.9"],
  upload: ["M12 16V4", "M7 9l5-5 5 5", "M5 20h14"],
  user: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M4 21a8 8 0 0 1 16 0"],
  warning: ["M12 9v4", "M12 17h.01", "M12 3 2 21h20z"],
};

export function AppIcon({ name, className, ...props }: AppIconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      height="20"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      width="20"
      {...props}
    >
      {paths[name].map((d) => (
        <path d={d} key={d} />
      ))}
    </svg>
  );
}
