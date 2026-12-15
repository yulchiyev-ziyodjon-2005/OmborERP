import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, ClipboardCheck, RotateCcw } from 'lucide-react'
import type { InventoryAuditRequest, Item } from '../types'
import { formatCurrency, formatNumber } from '../utils/format'

interface StocktakePageProps {
  items: Item[]
  onSubmitAudit: (payload: InventoryAuditRequest) => Promise<void>
}

export function StocktakePage({ items, onSubmitAudit }: StocktakePageProps) {
  const [counts, setCounts] = useState<Record<number, string>>({})
  const [referenceDoc, setReferenceDoc] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const initial: Record<number, string> = {}
    for (const item of items) {
      initial[item.id] = String(item.current_stock)
    }
    setCounts(initial)
  }, [items])

  const auditRows = useMemo(() => {
    return items.map((item) => {
      const raw = counts[item.id]
      const parsed = raw !== undefined && raw !== '' ? Number(raw) : item.current_stock
      const actual = Number.isNaN(parsed) || parsed < 0 ? item.current_stock : parsed
      const diff = Number((actual - item.current_stock).toFixed(4))
      const diffValue = diff * item.unit_price
      return {
        item,
        actual,
        diff,
        diffValue,
        hasDiff: Math.abs(diff) >= 1e-6,
      }
    })
  }, [items, counts])

  const changedRows = useMemo(
    () => auditRows.filter((r) => r.hasDiff),
    [auditRows]
  )

  const netDiscrepancyValue = useMemo(
    () => changedRows.reduce((sum, r) => sum + r.diffValue, 0),
    [changedRows]
  )

  const handleResetCounts = () => {
    const reset: Record<number, string> = {}
    for (const item of items) {
      reset[item.id] = String(item.current_stock)
    }
    setCounts(reset)
  }

  const handleConfirm = async () => {
    if (changedRows.length === 0) return
    setSubmitting(true)
    try {
      await onSubmitAudit({
        reference_doc: referenceDoc.trim() || undefined,
        entries: changedRows.map((r) => ({
          item_id: r.item.id,
          actual_stock: r.actual,
        })),
      })
      setReferenceDoc('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Sarlavha */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
            Inventarizatsiya (Sanoq va solishtirish)
          </h1>
          <p className="text-sm text-slate-500">
            Faktik sanoq miqdorini kiriting — farq aniqlangan materiallar uchun avtomatik ADJUST operatsiyasi yoziladi
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetCounts}
            disabled={changedRows.length === 0 || submitting}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Sanoqni qaytarish</span>
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={changedRows.length === 0 || submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ClipboardCheck className="h-4 w-4" />
            <span>
              {submitting
                ? 'Tasdiqlanmoqda...'
                : `Inventarizatsiyani tasdiqlash (${changedRows.length})`}
            </span>
          </button>
        </div>
      </div>

      {/* Xulosa paneli */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Farq aniqlangan pozitsiyalar
          </p>
          <p className="tabular-nums mt-1 text-xl font-bold text-[#0F172A]">
            {changedRows.length} / {items.length} ta
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Umumiy farq qiymati
          </p>
          <p
            className={`tabular-nums mt-1 text-xl font-bold ${
              netDiscrepancyValue > 0
                ? 'text-emerald-700'
                : netDiscrepancyValue < 0
                ? 'text-rose-700'
                : 'text-[#0F172A]'
            }`}
          >
            {netDiscrepancyValue > 0 ? '+' : ''}
            {formatCurrency(netDiscrepancyValue)}
          </p>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Dalolatnoma raqami (ixtiyoriy)
          </label>
          <input
            type="text"
            value={referenceDoc}
            onChange={(e) => setReferenceDoc(e.target.value)}
            placeholder="Masalan: INV-2026-12"
            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>
      </div>

      {/* Sanoq jadvali */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="max-h-[64vh] overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 text-xs uppercase text-slate-500 backdrop-blur-sm">
              <tr>
                <th className="px-4 py-3 font-semibold">SKU / Yacheyka</th>
                <th className="px-4 py-3 font-semibold">Material nomi</th>
                <th className="px-4 py-3 font-semibold text-right">Tizim qoldig‘i</th>
                <th className="px-4 py-3 font-semibold text-right">Faktik sanoq</th>
                <th className="px-4 py-3 font-semibold text-right">Farq</th>
                <th className="px-4 py-3 font-semibold text-right">Farq summasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditRows.map(({ item, diff, diffValue, hasDiff }) => (
                <tr
                  key={item.id}
                  className={
                    hasDiff
                      ? 'bg-blue-50/40 transition-colors'
                      : 'transition-colors hover:bg-slate-50/90'
                  }
                >
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="font-mono text-xs font-semibold text-[#0F172A]">
                      {item.sku}
                    </div>
                    <div className="text-[11px] text-slate-500">{item.bin_location}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#0F172A]">{item.name}</div>
                    <div className="text-xs text-slate-500">{item.zone_code}</div>
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right font-medium text-slate-700">
                    {formatNumber(item.current_stock)} {item.unit}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={counts[item.id] ?? String(item.current_stock)}
                        onChange={(e) =>
                          setCounts((prev) => ({
                            ...prev,
                            [item.id]: e.target.value,
                          }))
                        }
                        className="tabular-nums w-28 rounded-lg border border-slate-300 px-2.5 py-1.5 text-right text-sm font-semibold text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
                      />
                      <span className="w-9 text-left text-xs text-slate-500">
                        {item.unit}
                      </span>
                    </div>
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right font-bold">
                    {!hasDiff ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        Mos
                      </span>
                    ) : diff > 0 ? (
                      <span className="text-emerald-700">
                        +{formatNumber(diff)} {item.unit}
                      </span>
                    ) : (
                      <span className="text-rose-700">
                        {formatNumber(diff)} {item.unit}
                      </span>
                    )}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right text-xs font-semibold">
                    {!hasDiff ? (
                      <span className="text-slate-400">0 so‘m</span>
                    ) : (
                      <span className={diff > 0 ? 'text-emerald-700' : 'text-rose-700'}>
                        {diff > 0 ? '+' : ''}
                        {formatCurrency(diffValue)}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
