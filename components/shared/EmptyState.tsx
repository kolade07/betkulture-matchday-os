type EmptyStateAction = {
  href: string;
  label: string;
};

type EmptyStateProps = {
  description: string;
  eyebrow?: string;
  primaryAction: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
  title: string;
};

const primaryClasses =
  "bk-btn bk-btn-md text-sm";

const secondaryClasses =
  "bk-btn bk-btn-md text-sm";

export function EmptyState({
  description,
  eyebrow = "Nothing to show yet",
  primaryAction,
  secondaryAction,
  title,
}: EmptyStateProps) {
  return (
    <section className="bk-panel rounded-lg border border-stone-200 bg-white p-8 text-center shadow-sm">
      <p className="bk-accent-text text-xs font-semibold uppercase tracking-wide">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-xl font-semibold text-stone-950">{title}</h2>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-stone-600">
        {description}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {secondaryAction ? (
          <a className={secondaryClasses} href={secondaryAction.href}>
            {secondaryAction.label}
          </a>
        ) : null}
        <a className={primaryClasses} href={primaryAction.href}>
          {primaryAction.label}
        </a>
      </div>
    </section>
  );
}
