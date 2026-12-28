interface SummaryMetricsProps {
  total: number;
  pending: number;
  completed: number;
  loading: boolean;
}

export function SummaryMetrics({ total, pending, completed, loading }: SummaryMetricsProps) {
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <section
      aria-label="Task summary"
      className="bg-white border border-[#E4E7EC] rounded-xl overflow-hidden"
    >
      <div className="grid grid-cols-1 divide-y divide-[#E4E7EC] sm:grid-cols-3 sm:divide-y-0 sm:divide-x">
        <div className="px-5 py-4 sm:px-6 sm:py-5">
          <p className="text-xs font-medium text-[#667085]">Total tasks</p>
          {loading ? (
            <div className="mt-2 h-8 w-14 rounded bg-[#F2F4F7] animate-pulse" />
          ) : (
            <p className="mt-1 font-mono text-2xl font-medium tracking-tight text-[#101828] tabular-nums">
              {total}
            </p>
          )}
        </div>

        <div className="px-5 py-4 sm:px-6 sm:py-5">
          <p className="text-xs font-medium text-[#667085]">Pending tasks</p>
          {loading ? (
            <div className="mt-2 h-8 w-14 rounded bg-[#F2F4F7] animate-pulse" />
          ) : (
            <p className="mt-1 font-mono text-2xl font-medium tracking-tight text-[#101828] tabular-nums">
              {pending}
            </p>
          )}
        </div>

        <div className="px-5 py-4 sm:px-6 sm:py-5">
          <p className="text-xs font-medium text-[#667085]">Completed tasks</p>
          {loading ? (
            <div className="mt-2 h-8 w-14 rounded bg-[#F2F4F7] animate-pulse" />
          ) : (
            <div className="mt-1 flex items-baseline gap-2">
              <p className="font-mono text-2xl font-medium tracking-tight text-[#15803D] tabular-nums">
                {completed}
              </p>
              <span className="font-mono text-xs text-[#667085] tabular-nums">
                {completionRate}% done
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="h-1.5 w-full bg-[#F2F4F7]" role="progressbar" aria-valuenow={completionRate} aria-valuemin={0} aria-valuemax={100} aria-label="Task completion progress">
        <div
          className="h-full bg-[#1E40AF] transition-[width] duration-300 ease-out"
          style={{ width: `${loading ? 0 : completionRate}%` }}
        />
      </div>
    </section>
  );
}
