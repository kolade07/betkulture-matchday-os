const loopSteps = [
  "BTG read",
  "Match happens",
  "ATG review",
  "Scorecard memory",
];

export function LoopExplainer() {
  return (
    <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
        How the loop works
      </p>
      <h2 className="mt-2 text-base font-semibold text-stone-950">
        BTG read → Match happens → ATG review → Scorecard memory
      </h2>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {loopSteps.map((step, index) => (
          <article className="rounded-md border border-stone-200 bg-stone-50 p-4" key={step}>
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Step {index + 1}
            </p>
            <h3 className="mt-2 text-sm font-semibold text-stone-950">{step}</h3>
          </article>
        ))}
      </div>
    </section>
  );
}
