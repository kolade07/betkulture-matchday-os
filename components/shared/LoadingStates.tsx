type SkeletonProps = {
  rows?: number;
};

export function CardSkeleton({ rows = 3 }: SkeletonProps) {
  return (
    <div className="bk-panel animate-pulse rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="h-4 w-40 rounded bg-stone-200" />
      <div className="mt-5 space-y-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div className="h-10 rounded-md bg-stone-100" key={index} />
        ))}
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => <CardSkeleton rows={1} key={index} />)}
      </div>
      <CardSkeleton rows={6} />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: SkeletonProps) {
  return (
    <div className="bk-panel rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="h-4 w-48 animate-pulse rounded bg-stone-200" />
      <div className="mt-5 space-y-2">
        {Array.from({ length: rows }).map((_, index) => (
          <div className="h-12 animate-pulse rounded-md bg-stone-100" key={index} />
        ))}
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <section className="bk-panel rounded-lg border border-red-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-stone-950">We could not load this view.</h2>
      <p className="mt-2 text-sm text-stone-600">{message}</p>
      <button className="bk-btn bk-btn-md mt-4 text-sm" onClick={onRetry} type="button">Retry</button>
    </section>
  );
}

export function LoadingOverlay() {
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-white/50 backdrop-blur-sm">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-orange-200 border-t-orange-600" />
    </div>
  );
}
