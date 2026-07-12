type PublicHeroProps = {
  featuredMatchLabel: string;
  responsibleWording: string;
};

export function PublicHero({ featuredMatchLabel, responsibleWording }: PublicHeroProps) {
  return (
    <section className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
      <div className="grid min-h-[24rem] lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col justify-between gap-8 p-6 sm:p-8 lg:p-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              BetKulture Matchday OS
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight text-stone-950 sm:text-5xl">
              Match context with uncertainty left visible.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-stone-600">
              Follow upcoming World Cup 2026 fixtures through tactical context,
              measured match notes, and scorecard memory built for readers.
            </p>
          </div>

          <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-sm font-semibold text-emerald-950">
              Featured now: {featuredMatchLabel}
            </p>
            <p className="mt-2 text-sm leading-6 text-emerald-900">
              {responsibleWording}
            </p>
          </div>
        </div>

        <div className="relative hidden border-l border-stone-200 bg-stone-950 p-6 text-white lg:block">
          <div className="absolute inset-6 rounded-lg border border-white/20">
            <div className="absolute left-1/2 top-0 h-full w-px bg-white/20" />
            <div className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20" />
            <div className="absolute bottom-8 left-8 right-8 h-20 rounded-md border border-white/20" />
            <div className="absolute left-8 right-8 top-8 h-20 rounded-md border border-white/20" />
          </div>
          <div className="relative z-[1] flex h-full flex-col justify-end">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-200">
              Reader mode
            </p>
            <p className="mt-2 text-sm leading-6 text-stone-200">
              Context first, certainty avoided, responsible wording always visible.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
