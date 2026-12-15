export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-label="Ma’lumotlar yuklanmoqda…">
      {/* Sarlavha skeleton */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <div className="h-7 w-52 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded bg-slate-200/80" />
        </div>
        <div className="h-10 w-44 animate-pulse rounded-lg bg-slate-200" />
      </div>

      {/* 4 ta KPI karta skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-3">
                <div className="h-3 w-28 animate-pulse rounded bg-slate-200" />
                <div className="h-7 w-36 animate-pulse rounded bg-slate-200" />
              </div>
              <div className="h-10 w-10 animate-pulse rounded-lg bg-slate-100" />
            </div>
            <div className="mt-4 h-3 w-40 animate-pulse rounded bg-slate-100" />
          </div>
        ))}
      </div>

      {/* 2 ta grafik skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="h-80 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <div className="h-5 w-48 animate-pulse rounded bg-slate-200" />
          <div className="mt-2 h-3 w-64 animate-pulse rounded bg-slate-100" />
          <div className="mt-6 h-52 animate-pulse rounded-lg bg-slate-100" />
        </div>
        <div className="h-80 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
          <div className="h-5 w-56 animate-pulse rounded bg-slate-200" />
          <div className="mt-2 h-3 w-72 animate-pulse rounded bg-slate-100" />
          <div className="mt-6 h-52 animate-pulse rounded-lg bg-slate-100" />
        </div>
      </div>

      {/* Jadval skeleton */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4 h-5 w-52 animate-pulse rounded bg-slate-200" />
        <div className="space-y-3">
          {[0, 1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-10 w-full animate-pulse rounded-lg bg-slate-100"
            />
          ))}
        </div>
      </div>
    </div>
  )
}
