import type { Match, ShepherdInterpretation } from "@/lib/types";
import { StatusPill } from "@/components/shared/StatusPill";

type ModelTableProps = {
  interpretations: ShepherdInterpretation[];
  matches: Match[];
};

function getFixture(matches: Match[], matchId: string) {
  const match = matches.find((item) => item.id === matchId);

  if (!match) {
    return "Unknown fixture";
  }

  return `${match.homeTeam} vs ${match.awayTeam}`;
}

export function ModelTable({ interpretations, matches }: ModelTableProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-stone-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-stone-950">Model Signal Table</h2>
          <p className="mt-1 text-sm text-stone-600">
            The signal suggests editorial routes to check against team news.
          </p>
        </div>
        <StatusPill tone="amber">No certainty claims</StatusPill>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead className="bg-stone-50 text-xs font-semibold uppercase tracking-wide text-stone-500">
            <tr>
              <th className="px-5 py-3">Fixture</th>
              <th className="px-5 py-3">Signal</th>
              <th className="px-5 py-3">Signal suggests</th>
              <th className="px-5 py-3">Editorial use</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {interpretations.flatMap((interpretation) =>
              interpretation.outcomes.map((outcome) => (
                <tr className="align-top" key={outcome.id}>
                  <td className="px-5 py-4 font-medium text-stone-950">
                    {getFixture(matches, interpretation.matchId)}
                  </td>
                  <td className="px-5 py-4 text-stone-700">{outcome.label}</td>
                  <td className="px-5 py-4 leading-6 text-stone-600">{outcome.summary}</td>
                  <td className="px-5 py-4 leading-6 text-stone-600">
                    {outcome.editorialUse}
                  </td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
