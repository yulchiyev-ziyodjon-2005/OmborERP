import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { StockMovementDay } from '../types'
import { formatCompactCurrency, formatCurrency } from '../utils/format'

interface StockMovementChartProps {
  data: StockMovementDay[]
}

export function StockMovementChart({ data }: StockMovementChartProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-[#0F172A]">
          Kirim-Chiqim dinamikasi (oxirgi 10 kun)
        </h2>
        <p className="text-xs text-slate-500">
          Kunlik kirim va chiqim operatsiyalari summasi (so‘mda)
        </p>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="label"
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
                const row = payload[0].payload as StockMovementDay
                return (
                  <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-sm">
                    <p className="font-semibold text-[#0F172A]">Sana: {row.label}</p>
                    <p className="tabular-nums mt-1 text-emerald-700">
                      Kirim: <span className="font-semibold">{formatCurrency(row.in_value)}</span>
                    </p>
                    <p className="tabular-nums text-rose-700">
                      Chiqim: <span className="font-semibold">{formatCurrency(row.out_value)}</span>
                    </p>
                  </div>
                )
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
              formatter={(value: string) =>
                value === 'in_value' ? 'Kirim (so‘m)' : 'Chiqim (so‘m)'
              }
            />
            <Bar
              dataKey="in_value"
              name="in_value"
              fill="#059669"
              radius={[4, 4, 0, 0]}
              maxBarSize={24}
            />
            <Bar
              dataKey="out_value"
              name="out_value"
              fill="#E11D48"
              radius={[4, 4, 0, 0]}
              maxBarSize={24}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
