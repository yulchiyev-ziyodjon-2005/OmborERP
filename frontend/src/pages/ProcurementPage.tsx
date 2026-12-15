import { CheckCircle2, PackageCheck, ShoppingCart } from 'lucide-react'
import type { ProcurementResponse } from '../types'
import {
  ABC_META,
  STATUS_META,
  formatCurrency,
  formatNumber,
} from '../utils/format'

interface ProcurementPageProps {
  data: ProcurementResponse
  acceptingId: number | null
  onAcceptOrder: (itemId: number) => void
}

export function ProcurementPage({
  data,
  acceptingId,
  onAcceptOrder,
}: ProcurementPageProps) {
  return (
    <div className="space-y-6">
      {/* Sarlavha */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
            Avtomatik xarid rejasi (MRP / Procurement)
          </h1>
          <p className="text-sm text-slate-500">
            Minimal chegaraga (Reorder Point × 1.25) tushgan materiallar uchun tavsiya etilgan buyurtmalar
          </p>
        </div>
      </div>

      {/* Xulosa kartochkalari */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Buyurtma talab qiluvchi SKU
          </p>
          <p className="tabular-nums mt-2 text-2xl font-bold text-[#0F172A]">
            {formatNumber(data.total_items)} ta
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {data.critical_count} ta kritik • {data.low_count} ta kam qoldiq
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Umumiy xarid byudjeti
          </p>
          <p className="tabular-nums mt-2 text-2xl font-bold text-[#1D4ED8]">
            {formatCurrency(data.total_estimated_cost)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tavsiya etilgan miqdorlar asosida hisoblangan
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Hisoblash formulasi
          </p>
          <p className="mt-2 font-mono text-xs font-semibold text-[#0F172A]">
            max((Min × 2) - Qoldiq, Xavfsizlik)
          </p>
          <p className="mt-2 text-xs text-slate-500">
            «Qabul qilish» tugmasi tavsiya etilgan miqdorni darhol omborga kirim qiladi
          </p>
        </div>
      </div>

      {/* Jadval */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {data.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <CheckCircle2 className="h-10 w-10 text-emerald-600" />
            <h2 className="mt-3 text-base font-semibold text-[#0F172A]">
              Hozircha xaridga ehtiyoj yo‘q
            </h2>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              Barcha materiallar xavfsiz darajada. Chiqim operatsiyalari amalga oshirilganda
              tizim avtomatik ravishda xarid rejasini shakllantiradi.
            </p>
          </div>
        ) : (
          <div className="max-h-[64vh] overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 text-xs uppercase text-slate-500 backdrop-blur-sm">
                <tr>
                  <th className="px-4 py-3 font-semibold">Material</th>
                  <th className="px-4 py-3 font-semibold text-center">ABC</th>
                  <th className="px-4 py-3 font-semibold">Holat</th>
                  <th className="px-4 py-3 font-semibold text-right">Joriy / Min</th>
                  <th className="px-4 py-3 font-semibold text-right">Tavsiya miqdor</th>
                  <th className="px-4 py-3 font-semibold text-right">Taxminiy summa</th>
                  <th className="px-4 py-3 font-semibold">Yetkazib beruvchi</th>
                  <th className="px-4 py-3 font-semibold text-right">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((item) => {
                  const statusMeta = STATUS_META[item.stock_status]
                  const abcMeta = ABC_META[item.abc_class]
                  const isAccepting = acceptingId === item.item_id
                  return (
                    <tr key={item.item_id} className="transition-colors hover:bg-slate-50/90">
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#0F172A]">{item.name}</div>
                        <div className="text-xs text-slate-500">
                          {item.sku} • {item.category}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-xs font-bold ${abcMeta.className}`}
                        >
                          {abcMeta.label}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusMeta.className}`}
                        >
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right">
                        <span className="font-semibold text-[#0F172A]">
                          {formatNumber(item.current_stock)}
                        </span>{' '}
                        <span className="text-slate-400">
                          / {formatNumber(item.min_stock)} {item.unit}
                        </span>
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right font-bold text-[#1D4ED8]">
                        +{formatNumber(item.recommended_qty)} {item.unit}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right font-semibold text-[#0F172A]">
                        {formatCurrency(item.estimated_cost)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-xs font-medium text-[#0F172A]">
                          {item.supplier_name}
                        </div>
                        <div className="tabular-nums text-xs text-slate-500">
                          Muddat: {item.lead_time_days} kun
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={isAccepting}
                          onClick={() => onAcceptOrder(item.item_id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60"
                        >
                          {isAccepting ? (
                            <ShoppingCart className="h-3.5 w-3.5 animate-pulse" />
                          ) : (
                            <PackageCheck className="h-3.5 w-3.5" />
                          )}
                          <span>{isAccepting ? 'Qabul qilinmoqda...' : 'Qabul qilish'}</span>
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
    </div>
  )
}
