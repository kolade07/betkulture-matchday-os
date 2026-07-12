import type { ShepherdInterpretation } from "@/lib/types";
import { StatusPill } from "@/components/shared/StatusPill";
import { UseInArticleLink } from "@/components/shepherd/UseInArticleLink";

type EditorialTakeawaysProps = {
  interpretation: ShepherdInterpretation;
  articleHref?: string;
  matchId?: string;
};

export function EditorialTakeaways({
  articleHref,
  interpretation,
  matchId,
}: EditorialTakeawaysProps) {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-stone-950">Editorial Takeaways</h2>
        <StatusPill tone="amber">Use cautiously</StatusPill>
      </div>

      <div className="mt-5 space-y-3">
        {interpretation.editorialTakeaways.map((takeaway) => (
          <div
            className="rounded-md border border-stone-200 bg-stone-50 p-4"
            key={takeaway}
          >
            <p className="text-sm font-medium leading-6 text-stone-800">{takeaway}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button
          aria-disabled="true"
          className="inline-flex h-10 cursor-not-allowed items-center justify-center rounded-md border border-stone-300 bg-stone-100 px-4 text-sm font-semibold text-stone-500"
          type="button"
        >
          Upload CSV · Coming soon
        </button>
        {matchId ? (
          <UseInArticleLink
            className="bk-btn bk-btn-md text-sm"
            href={articleHref ?? "/editor?articleType=BTG"}
            matchId={matchId}
          />
        ) : (
          <a
          className="bk-btn bk-btn-md text-sm"
          href={articleHref ?? "/editor?articleType=BTG"}
          >
            Use in Article
          </a>
        )}
      </div>
    </section>
  );
}
