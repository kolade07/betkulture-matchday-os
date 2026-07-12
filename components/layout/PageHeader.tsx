import type { ReactNode } from "react";

type PageHeaderProps = {
  actions?: ReactNode;
  description?: string;
  eyebrow?: string;
  title: string;
};

export function PageHeader({ actions, description, eyebrow, title }: PageHeaderProps) {
  void description;
  void eyebrow;
  void title;

  return actions ? <div className="mb-5 flex justify-end">{actions}</div> : null;
}
