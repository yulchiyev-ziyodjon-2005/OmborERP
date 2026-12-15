import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { AbcDistributionEntry } from '../types'
import { ABC_META, formatCompactCurrency, formatCurrency } from '../utils/format'

interface AbcChartProps {
  data: AbcDistributionEntry[]
}

const ABC_COLORS: Record<string, string> = {
  A: '#1D4ED8',
  B: '#4F46E5',
  C: '#64748B',
}

export function AbcChart({ data }: AbcChartProps) {
  const chartData = data.map((entry) => ({
    ...entry,
    shortLabel: `${entry.abc_class} toifa`,
  }))

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-[#0F172A]">
            ABC-tahlil taqsimoti (Pareto 80/15/5)
          </h2>
          <p className="text-xs text-slate-500">
            Yillik iste’mol qiymati bo‘yicha materiallar tasnifi
          </p>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="shortLabel"
              tick={{ fill: '#475569', fontSize: 12 }}
              axisLine={{ stroke: '#CBD5E1' }}
              tickLine={false}
            />
            <YAxis
              tickFormatter={(val: number) => formatCompactCurrency(val)}
              tick={{ fill: '#475569', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={72}
            />
            <Tooltip
              cursor={{ fill: '#F1F5F9' }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null
                const row = payload[0].payload as AbcDistributionEntry
                return (
                  <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-sm">
                    <p className="font-semibold text-[#0F172A]">{row.label}</p>
                    <p className="tabular-nums mt-1 text-slate-600">
                      Pozitsiyalar soni: <span className="font-semibold text-[#0F172A]">{row.count} ta</span>
                    </p>
                    <p className="tabular-nums text-slate-600">
                      Yillik sarf qiymati:{' '}
                      <span className="font-semibold text-[#1D4ED8]">
                        {formatCurrency(row.annual_value)}
                      </span>
                    </p>
                    <p className="tabular-nums text-slate-600">
                      Umumiy ulushi:{' '}
                      <span className="font-semibold text-[#0F172A]">{row.share_percent}%</span>
                    </p>
                  </div>
                )
              }}
            />
            <Bar dataKey="annual_value" radius={[6, 6, 0, 0]} maxBarSize={64}>
              {chartData.map((entry) => (
                <Cell
                  key={entry.abc_class}
                  fill={ABC_COLORS[entry.abc_class] ?? '#64748B'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Qisqa jadval xulosasi */}
      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
        {data.map((entry) => (
          <div
            key={entry.abc_class}
            className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"
          >
            <div className="flex items-center justify-between">
              <span
                className={`rounded px-1.5 py-0.5 text-xs font-semibold ${
                  ABC_META[entry.abc_class].className
                }`}
              >
                {entry.abc_class}
              </span>
              <span className="tabular-nums text-xs font-semibold text-[#0F172A]">
                {entry.share_percent}%
              </span>
            </div>
            <p className="tabular-nums mt-1.5 text-xs text-slate-600">
              {entry.count} ta material
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
