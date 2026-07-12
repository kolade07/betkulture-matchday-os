import type { ButtonHTMLAttributes, ReactNode } from "react";

type PrimaryWorkflowButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: ReactNode;
  isLoading?: boolean;
  label: string;
};

type CardActionFooterProps = {
  children: ReactNode;
  align?: "left" | "right";
};

export function CardActionFooter({ align = "right", children }: CardActionFooterProps) {
  return (
    <div
      className={[
        "mt-5 flex border-t border-stone-200 pt-5",
        align === "right" ? "justify-end" : "justify-start",
      ].join(" ")}
    >
      {children}
    </div>
  );
}

export function PrimaryWorkflowButton({
  disabled,
  icon,
  isLoading,
  label,
  type = "button",
  ...props
}: PrimaryWorkflowButtonProps) {
  return (
    <button
      className="bk-btn h-12 w-full min-w-0 px-6 text-sm sm:w-64"
      disabled={disabled || isLoading}
      type={type}
      {...props}
    >
      {isLoading ? (
        <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/45 border-t-white" />
      ) : icon ? (
        <span className="mr-2 flex h-4 w-4 items-center justify-center">{icon}</span>
      ) : null}
      <span className="whitespace-nowrap">{label}</span>
    </button>
  );
}
