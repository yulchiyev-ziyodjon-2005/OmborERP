import { useEffect, useState } from 'react'
import { AlertTriangle, Clock, Package, Truck } from 'lucide-react'
import type { SupplierSummary } from '../types'
import {
  ABC_META,
  STATUS_META,
  formatCurrency,
  formatNumber,
} from '../utils/format'

interface SuppliersPageProps {
  suppliers: SupplierSummary[]
}

export function SuppliersPage({ suppliers }: SuppliersPageProps) {
  const [selectedName, setSelectedName] = useState<string>('')

  useEffect(() => {
    if (
      suppliers.length > 0 &&
      !suppliers.some((s) => s.supplier_name === selectedName)
    ) {
      setSelectedName(suppliers[0].supplier_name)
    }
  }, [suppliers, selectedName])

  const activeSupplier =
    suppliers.find((s) => s.supplier_name === selectedName) ?? suppliers[0]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
          Yetkazib beruvchilar reyestri
        </h1>
        <p className="text-sm text-slate-500">
          Ta’minotchilar bo‘yicha SKU ulushi, o‘rtacha yetkazib berish muddati (Lead Time) va kritik holatlar
        </p>
      </div>

      {/* Ta'minotchilar kartochkalari */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {suppliers.map((sup) => {
          const isSelected = activeSupplier?.supplier_name === sup.supplier_name
          return (
            <button
              key={sup.supplier_name}
              type="button"
              onClick={() => setSelectedName(sup.supplier_name)}
              className={`rounded-xl border p-5 text-left transition-colors ${
                isSelected
                  ? 'border-[#1D4ED8] bg-blue-50/40 ring-1 ring-[#1D4ED8]'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                      isSelected
                        ? 'border-blue-200 bg-blue-100 text-[#1D4ED8]'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    <Truck className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#0F172A]">
                      {sup.supplier_name}
                    </h2>
                    <p className="tabular-nums text-xs text-slate-500">
                      {sup.sku_count} ta SKU yetkazib beradi
                    </p>
                  </div>
                </div>

                {sup.critical_count > 0 && (
                  <span className="tabular-nums inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                    <AlertTriangle className="h-3 w-3" />
                    {sup.critical_count} kritik
                  </span>
                )}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
                <div>
                  <p className="text-[11px] text-slate-400">O‘rtacha Lead Time</p>
                  <p className="tabular-nums mt-0.5 flex items-center gap-1 text-sm font-semibold text-[#0F172A]">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    {sup.avg_lead_time_days} kun
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Ombordagi qiymati</p>
                  <p className="tabular-nums mt-0.5 text-sm font-bold text-[#0F172A]">
                    {formatCurrency(sup.total_stock_value)}
                  </p>
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Tanlangan yetkazib beruvchi materiallari */}
      {activeSupplier && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-[#1D4ED8]" />
              <h2 className="text-base font-semibold text-[#0F172A]">
                {activeSupplier.supplier_name} — Yetkaziladigan materiallar
              </h2>
            </div>
            <span className="tabular-nums text-xs text-slate-500">
              O‘rtacha muddat:{' '}
              <strong className="text-[#0F172A]">
                {activeSupplier.avg_lead_time_days} kun
              </strong>
            </span>
          </div>

          <div className="max-h-[60vh] overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 text-xs uppercase text-slate-500 backdrop-blur-sm">
                <tr>
                  <th className="px-4 py-3 font-semibold">SKU</th>
                  <th className="px-4 py-3 font-semibold">Material nomi</th>
                  <th className="px-4 py-3 font-semibold text-center">ABC</th>
                  <th className="px-4 py-3 font-semibold text-right">Lead Time</th>
                  <th className="px-4 py-3 font-semibold text-right">Joriy / Min</th>
                  <th className="px-4 py-3 font-semibold text-right">Jami qiymat</th>
                  <th className="px-4 py-3 font-semibold">Holat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeSupplier.items.map((item) => {
                  const statusMeta = STATUS_META[item.stock_status]
                  const abcMeta = ABC_META[item.abc_class]
                  return (
                    <tr key={item.id} className="transition-colors hover:bg-slate-50/90">
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-slate-600">
                        {item.sku}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#0F172A]">
                        {item.name}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-xs font-bold ${abcMeta.className}`}
                        >
                          {abcMeta.label}
                        </span>
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right text-slate-600">
                        {item.lead_time_days} kun
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right">
                        <span className="font-semibold text-[#0F172A]">
                          {formatNumber(item.current_stock)}
                        </span>{' '}
                        <span className="text-slate-400">
                          / {formatNumber(item.min_stock)} {item.unit}
                        </span>
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right font-medium text-[#0F172A]">
                        {formatCurrency(item.total_value)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusMeta.className}`}
                        >
                          {statusMeta.label}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
