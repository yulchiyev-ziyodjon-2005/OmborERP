import { useMemo, useState } from 'react'
import { FileSpreadsheet, Plus } from 'lucide-react'
import type { Item, StockTransaction } from '../types'
import {
  TX_TYPE_META,
  formatCurrency,
  formatDateTime,
  formatNumber,
} from '../utils/format'

interface TransactionsPageProps {
  transactions: StockTransaction[]
  items: Item[]
  onOpenNewTransaction: () => void
}

export function TransactionsPage({
  transactions,
  items,
  onOpenNewTransaction,
}: TransactionsPageProps) {
  const [typeFilter, setTypeFilter] = useState<string>('ALL')
  const [itemFilter, setItemFilter] = useState<string>('ALL')

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      if (typeFilter !== 'ALL' && tx.type !== typeFilter) return false
      if (itemFilter !== 'ALL' && String(tx.item_id) !== itemFilter) return false
      return true
    })
  }, [transactions, typeFilter, itemFilter])

  return (
    <div className="space-y-5">
      {/* Sarlavha */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
            Kirim-Chiqim jurnali
          </h1>
          <p className="text-sm text-slate-500">
            FIFO partiya kodlari bilan kirim, chiqim va inventarizatsiya harakatlari tarixi
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewTransaction}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
        >
          <Plus className="h-4 w-4" />
          <span>Yangi operatsiya</span>
        </button>
      </div>

      {/* Filtrlar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { value: 'ALL', label: 'Barcha operatsiyalar' },
              { value: 'IN', label: 'Kirim (IN)' },
              { value: 'OUT', label: 'Chiqim (OUT)' },
              { value: 'ADJUST', label: 'Inventarizatsiya' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setTypeFilter(opt.value)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                typeFilter === opt.value
                  ? 'border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-72">
          <select
            value={itemFilter}
            onChange={(e) => setItemFilter(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
          >
            <option value="ALL">Barcha materiallar</option>
            {items.map((item) => (
              <option key={item.id} value={String(item.id)}>
                {item.sku} — {item.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Jurnal jadvali */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="max-h-[68vh] overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 text-xs uppercase text-slate-500 backdrop-blur-sm">
              <tr>
                <th className="px-4 py-3 font-semibold">Sana va vaqt</th>
                <th className="px-4 py-3 font-semibold">Hujjat / Partiya</th>
                <th className="px-4 py-3 font-semibold">Turi</th>
                <th className="px-4 py-3 font-semibold">Material</th>
                <th className="px-4 py-3 font-semibold text-right">Miqdor</th>
                <th className="px-4 py-3 font-semibold text-right">Birlik narxi</th>
                <th className="px-4 py-3 font-semibold text-right">Jami summa</th>
                <th className="px-4 py-3 font-semibold">Izoh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-400">
                        <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                        Tranzaksiyalar topilmadi
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Tanlangan operatsiya turi yoki material bo‘yicha yozuvlar mavjud emas.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((tx) => {
                  const meta = TX_TYPE_META[tx.type]
                  return (
                    <tr key={tx.id} className="transition-colors hover:bg-slate-50/90">
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                        {formatDateTime(tx.created_at)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div translate="no" className="font-mono tabular-nums text-xs font-semibold text-slate-700">
                          {tx.reference_doc}
                        </div>
                        {tx.batch_code && (
                          <div translate="no" className="font-mono tabular-nums text-[11px] text-slate-500">
                            {tx.batch_code}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.className}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#0F172A]">{tx.item_name}</div>
                        <div className="text-xs text-slate-500">{tx.item_sku}</div>
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right font-semibold text-[#0F172A]">
                        {meta.sign}
                        {formatNumber(tx.quantity)} {tx.item_unit}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right text-slate-600">
                        {formatCurrency(tx.unit_price)}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right font-medium text-[#0F172A]">
                        {formatCurrency(tx.total_amount)}
                      </td>
                      <td className="max-w-xs truncate px-4 py-3 text-xs text-slate-600" title={tx.note}>
                        {tx.note || '—'}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
