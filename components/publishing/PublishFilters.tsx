export type PublishFilterValue = {
  channel: string;
  date: string;
  owner: string;
  status: string;
};

type PublishFiltersProps = {
  channels: string[];
  owners: string[];
  statuses: string[];
  value: PublishFilterValue;
  onChange: (value: PublishFilterValue) => void;
};

export function PublishFilters({
  channels,
  onChange,
  owners,
  statuses,
  value,
}: PublishFiltersProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-4">
        <label className="space-y-2">
          <span className="text-sm font-semibold text-stone-700">Channel</span>
          <select
            className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            onChange={(event) => onChange({ ...value, channel: event.target.value })}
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
          <span className="text-sm font-semibold text-stone-700">Date</span>
          <input
            className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            onChange={(event) => onChange({ ...value, date: event.target.value })}
            type="date"
            value={value.date}
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-semibold text-stone-700">Status</span>
          <select
            className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            onChange={(event) => onChange({ ...value, status: event.target.value })}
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
          <span className="text-sm font-semibold text-stone-700">Owner</span>
          <select
            className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-700 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            onChange={(event) => onChange({ ...value, owner: event.target.value })}
            value={value.owner}
          >
            <option value="all">All owners</option>
            {owners.map((owner) => (
              <option key={owner} value={owner}>
                {owner}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}
