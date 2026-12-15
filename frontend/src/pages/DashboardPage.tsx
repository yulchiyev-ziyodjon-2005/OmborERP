import { AlertTriangle, ArrowRight, CheckCircle2, Clock } from 'lucide-react'
import type { DashboardData, PageKey } from '../types'
import {
  ABC_META,
  STATUS_META,
  TX_TYPE_META,
  formatCurrency,
  formatDateTime,
  formatNumber,
} from '../utils/format'
import { AbcChart } from '../components/AbcChart'
import { KpiCards } from '../components/KpiCards'
import { StockMovementChart } from '../components/StockMovementChart'

interface DashboardPageProps {
  data: DashboardData
  onNavigate: (page: PageKey) => void
  onQuickOrder: (itemId: number) => void
}

export function DashboardPage({
  data,
  onNavigate,
  onQuickOrder,
}: DashboardPageProps) {
  return (
    <div className="space-y-6">
      {/* Sarlavha */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
            Boshqaruv paneli
          </h1>
          <p className="text-sm text-slate-500">
            Ombor zaxiralari holati, ABC-tahlil va oxirgi 10 kunlik harakatlar sharhi
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('procurement')}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
        >
          <span>Xarid rejasini ko‘rish</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* 4 ta KPI karta */}
      <KpiCards data={data} />

      {/* Grafiklar qatori */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <AbcChart data={data.abc_distribution} />
        </div>
        <div className="lg:col-span-7">
          <StockMovementChart data={data.stock_movements} />
        </div>
      </div>

      {/* Kritik zaxiralar tezkor ro'yxati va So'nggi 5 ta tranzaksiya */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Kritik zaxiralar */}
        <div className="rounded-xl border border-slate-200 bg-white lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              <h2 className="text-base font-semibold text-[#0F172A]">
                Kritik zaxiralar tezkor ro‘yxati
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('procurement')}
              className="text-xs font-semibold text-[#1D4ED8] hover:underline"
            >
              Barchasi ({data.critical_items.length})
            </button>
          </div>

          {data.critical_items.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
              <p className="mt-2 text-sm font-semibold text-[#0F172A]">
                Kritik zaxira pozitsiyalari mavjud emas
              </p>
              <p className="text-xs text-slate-500">
                Barcha materiallar minimal chegaradan yuqori darajada.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Material</th>
                    <th className="px-4 py-3 font-semibold">ABC</th>
                    <th className="px-4 py-3 font-semibold text-right">Qoldiq / Min</th>
                    <th className="px-4 py-3 font-semibold">Holat</th>
                    <th className="px-4 py-3 font-semibold text-right">Tezkor amal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.critical_items.map((item) => {
                    const statusMeta = STATUS_META[item.stock_status]
                    const abcMeta = ABC_META[item.abc_class]
                    return (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <div className="font-medium text-[#0F172A]">{item.name}</div>
                          <div className="text-xs text-slate-500">
                            {item.sku} • {item.supplier_name}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${abcMeta.className}`}
                          >
                            {abcMeta.label}
                          </span>
                        </td>
                        <td className="tabular-nums px-4 py-3 text-right">
                          <span className="font-semibold text-rose-700">
                            {formatNumber(item.current_stock)}
                          </span>
                          <span className="text-slate-400">
                            {' '}
                            / {formatNumber(item.min_stock)} {item.unit}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusMeta.className}`}
                          >
                            {statusMeta.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => onQuickOrder(item.id)}
                            className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-[#1D4ED8] hover:text-white"
                          >
                            Qabul qilish
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* So'nggi 5 ta tranzaksiya */}
        <div className="rounded-xl border border-slate-200 bg-white lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#1D4ED8]" />
              <h2 className="text-base font-semibold text-[#0F172A]">
                So‘nggi tranzaksiyalar
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('transactions')}
              className="text-xs font-semibold text-[#1D4ED8] hover:underline"
            >
              Jurnalga o‘tish
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {data.recent_transactions.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">
                Hali tranzaksiyalar mavjud emas.
              </p>
            ) : (
              data.recent_transactions.map((tx) => {
                const txMeta = TX_TYPE_META[tx.type]
                return (
                  <div
                    key={tx.id}
                    className="flex items-start justify-between gap-3 px-5 py-3.5 hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded px-2 py-0.5 text-[11px] font-semibold ${txMeta.className}`}
                        >
                          {txMeta.label}
                        </span>
                        <span className="truncate text-sm font-medium text-[#0F172A]">
                          {tx.item_name}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {tx.reference_doc} • {tx.note || 'Izohsiz'}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="tabular-nums text-sm font-semibold text-[#0F172A]">
                        {txMeta.sign}
                        {formatNumber(tx.quantity)} {tx.item_unit}
                      </p>
                      <p className="tabular-nums text-xs text-slate-500">
                        {formatCurrency(tx.total_amount)}
                      </p>
                      <p className="tabular-nums text-[11px] text-slate-400">
                        {formatDateTime(tx.created_at)}
                      </p>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
