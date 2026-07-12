type BrandLogoProps = {
  compact?: boolean;
};

export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[var(--bk-orange)] text-lg font-black tracking-tight text-white shadow-[0_10px_24px_rgba(255,121,0,0.24)]">
        BK
      </div>
      {!compact ? (
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-black tracking-tight text-stone-950">BetKulture</p>
          <p className="truncate text-xs font-semibold text-stone-500">Matchday OS</p>
        </div>
      ) : null}
    </div>
  );
}
