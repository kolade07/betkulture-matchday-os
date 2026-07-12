type AssetFiltersValue = {
  channel: string;
  format: string;
  matchId: string;
  search: string;
  sourceType: string;
  status: string;
};

type AssetFiltersProps = {
  channels: string[];
  formats: string[];
  matches: { id: string; label: string }[];
  sourceTypes: string[];
  statuses: string[];
  value: AssetFiltersValue;
  onChange: (value: AssetFiltersValue) => void;
};

function updateFilter(
  value: AssetFiltersValue,
  key: keyof AssetFiltersValue,
  nextValue: string,
) {
  return {
    ...value,
    [key]: nextValue,
  };
}

export function AssetFilters({
  channels,
  formats,
  matches,
  onChange,
  sourceTypes,
  statuses,
  value,
}: AssetFiltersProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
        <label className="space-y-2 md:col-span-2 xl:col-span-6">
          <span className="text-sm font-semibold text-stone-700">Search</span>
          <input
            className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            onChange={(event) => onChange(updateFilter(value, "search", event.target.value))}
            placeholder="Search asset title, fixture, channel, or format"
            value={value.search}
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-stone-700">Match</span>
          <select
            className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            onChange={(event) => onChange(updateFilter(value, "matchId", event.target.value))}
            value={value.matchId}
          >
            <option value="all">All matches</option>
            {matches.map((match) => (
              <option key={match.id} value={match.id}>
                {match.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-stone-700">Channel</span>
          <select
            className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            onChange={(event) => onChange(updateFilter(value, "channel", event.target.value))}
            value={value.channel}
          >
            <option value="all">All channels</option>
            {channels.map((channel) => (
              <option key={channel} value={channel}>
                {channel}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-stone-700">Status</span>
          <select
            className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            onChange={(event) => onChange(updateFilter(value, "status", event.target.value))}
            value={value.status}
          >
            <option value="all">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-stone-700">Format</span>
          <select
            className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            onChange={(event) => onChange(updateFilter(value, "format", event.target.value))}
            value={value.format}
          >
            <option value="all">All formats</option>
            {formats.map((format) => (
              <option key={format} value={format}>
                {format}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-stone-700">Source Type</span>
          <select
            className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            onChange={(event) =>
              onChange(updateFilter(value, "sourceType", event.target.value))
            }
            value={value.sourceType}
          >
            <option value="all">All source types</option>
            {sourceTypes.map((sourceType) => (
              <option key={sourceType} value={sourceType}>
                {sourceType}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}

export type { AssetFiltersValue };
