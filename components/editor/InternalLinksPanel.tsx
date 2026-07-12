type InternalLinksPanelProps = {
  links: string[];
  newLink?: string;
  onAddLink?: () => void;
  onNewLinkChange?: (value: string) => void;
  onRemoveLink?: (link: string) => void;
};

export function InternalLinksPanel({
  links,
  newLink = "",
  onAddLink,
  onNewLinkChange,
  onRemoveLink,
}: InternalLinksPanelProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-stone-950">Internal Links</h2>

      <div className="mt-5 space-y-2">
        {links.map((link) => (
          <button
            className="w-full rounded-md border border-stone-200 bg-stone-50 px-3 py-2 text-left text-sm font-medium text-stone-700 transition hover:border-red-200 hover:bg-red-50"
            key={link}
            onClick={() => onRemoveLink?.(link)}
            type="button"
          >
            {link}
          </button>
        ))}
      </div>

      {onAddLink && onNewLinkChange ? (
        <div className="mt-4 flex gap-2">
          <input
            className="min-w-0 flex-1 rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-950 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            onChange={(event) => onNewLinkChange(event.target.value)}
            placeholder="/match/match-id"
            value={newLink}
          />
          <button
            className="bk-btn bk-btn-md text-sm"
            onClick={onAddLink}
            type="button"
          >
            Add
          </button>
        </div>
      ) : null}
    </section>
  );
}
