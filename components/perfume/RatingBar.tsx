export function RatingBar({ label, value }: { label: string; value: number }) {
  const pct = Math.max(0, Math.min(10, value)) * 10;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[0.95rem] font-light">{label}</span>
        <span className="text-[0.85rem] text-stone">{value}/10</span>
      </div>
      <div
        className="mt-2 h-px w-full bg-ink/20"
        role="img"
        aria-label={`${label}: 10 üzerinden ${value}`}
      >
        <div className="h-[3px] -translate-y-px bg-gold" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
