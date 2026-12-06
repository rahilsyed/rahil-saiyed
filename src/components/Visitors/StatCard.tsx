type StatCardProps = { label: string; value: string | number; hint: string }

export const StatCard = ({ label, value, hint }: StatCardProps) => (
  <div className="border border-[var(--line-strong)] bg-[var(--bg-panel)] p-5 rounded-sm transition-colors hover:border-[var(--cyan)]">
    <div className="font-mono text-[10px] tracking-widest uppercase text-[var(--text-dim)] mb-3">{label}</div>
    <div className="font-display text-3xl font-bold text-[var(--cyan)] truncate" title={String(value)}>{value}</div>
    <div className="font-mono text-[11px] text-[var(--text-muted)] mt-2 truncate">{hint}</div>
  </div>
)

export const StatCardSkeleton = () => (
  <div className="animate-pulse border border-[var(--line-strong)] bg-[var(--bg-panel)] p-5 rounded-sm">
    <div className="h-2.5 w-20 rounded bg-[var(--bg-panel-alt)] mb-4" />
    <div className="h-7 w-16 rounded bg-[var(--bg-panel-alt)] mb-3" />
    <div className="h-2.5 w-24 rounded bg-[var(--bg-panel-alt)]" />
  </div>
)
