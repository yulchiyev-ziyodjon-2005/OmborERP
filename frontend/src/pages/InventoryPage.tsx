import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownCircle,
  ArrowUpCircle,
  PackageSearch,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import type { Item, TransactionType } from '../types'
import {
  ABC_META,
  STATUS_META,
  XYZ_META,
  formatCurrency,
  formatNumber,
} from '../utils/format'

interface InventoryPageProps {
  items: Item[]
  initialStatusFilter?: string
  onOpenNewItem: () => void
  onEditItem: (item: Item) => void
  onDeleteItem: (item: Item) => void
  onQuickTransaction: (itemId: number, type: TransactionType) => void
}

const CATEGORY_OPTIONS = [
  'ALL',
  'Xomashyo',
  'Butlovchi qismlar',
  'Qadoqlash',
  'Tayyor mahsulot',
]

export function InventoryPage({
  items,
  initialStatusFilter = 'ALL',
  onOpenNewItem,
  onEditItem,
  onDeleteItem,
  onQuickTransaction,
}: InventoryPageProps) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('ALL')
  const [abcFilter, setAbcFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter)

  useEffect(() => {
    setStatusFilter(initialStatusFilter)
  }, [initialStatusFilter])

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((item) => {
      if (q) {
        const match =
          item.sku.toLowerCase().includes(q) ||
          item.name.toLowerCase().includes(q) ||
          item.supplier_name.toLowerCase().includes(q) ||
          item.zone_code.toLowerCase().includes(q) ||
          item.bin_location.toLowerCase().includes(q)
        if (!match) return false
      }
      if (category !== 'ALL' && item.category !== category) return false
      if (abcFilter !== 'ALL' && item.abc_class !== abcFilter) return false
      if (statusFilter !== 'ALL' && item.stock_status !== statusFilter) return false
      return true
    })
  }, [items, search, category, abcFilter, statusFilter])

  const filteredValue = useMemo(
    () => filteredItems.reduce((acc, item) => acc + item.total_value, 0),
    [filteredItems]
  )

  return (
    <div className="space-y-5">
      {/* Sarlavha */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
            Barcha materiallar (Ombor zaxiralari)
          </h1>
          <p className="text-sm text-slate-500">
            SKU katalogi, ABC-XYZ tasnifi, saqlash yacheykalari va tezkor kirim-chiqim amallari
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewItem}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
        >
          <Plus className="h-4 w-4" />
          <span>Yangi material</span>
        </button>
      </div>

      {/* Filtrlar paneli */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="SKU, nom, zona, yacheyka yoki yetkazib beruvchi..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
            >
              {CATEGORY_OPTIONS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'ALL' ? 'Barcha toifalar' : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={abcFilter}
              onChange={(e) => setAbcFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
            >
              <option value="ALL">Barcha ABC</option>
              <option value="A">A toifa</option>
              <option value="B">B toifa</option>
              <option value="C">C toifa</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
            >
              <option value="ALL">Barcha holatlar</option>
              <option value="CRITICAL">Kritik</option>
              <option value="LOW">Kam qoldi</option>
              <option value="NORMAL">Me’yorda</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span className="tabular-nums">
            Ko‘rsatilmoqda: <strong className="text-[#0F172A]">{filteredItems.length}</strong> ta material
          </span>
          <span className="tabular-nums">
            Tanlangan zaxira qiymati:{' '}
            <strong className="text-[#0F172A]">{formatCurrency(filteredValue)}</strong>
          </span>
        </div>
      </div>

      {/* Materiallar jadvali */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="max-h-[68vh] overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 text-xs uppercase text-slate-500 backdrop-blur-sm">
              <tr>
                <th className="px-4 py-3 font-semibold">SKU / Yacheyka</th>
                <th className="px-4 py-3 font-semibold">Material nomi</th>
                <th className="px-4 py-3 font-semibold text-center">ABC-XYZ</th>
                <th className="px-4 py-3 font-semibold text-right">Joriy qoldiq</th>
                <th className="px-4 py-3 font-semibold text-right">Min (ROP)</th>
                <th className="px-4 py-3 font-semibold text-right">Birlik narxi</th>
                <th className="px-4 py-3 font-semibold text-right">Jami qiymat</th>
                <th className="px-4 py-3 font-semibold">Holat</th>
                <th className="px-4 py-3 font-semibold text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-400">
                        <PackageSearch className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                        Materiallar topilmadi
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Qidiruv so‘rovi yoki tanlangan filtrlarni tozalab qayta urinib ko‘ring.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearch('')
                          setCategory('ALL')
                          setAbcFilter('ALL')
                          setStatusFilter('ALL')
                        }}
                        className="mt-3 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-slate-50"
                      >
                        Filtrlarni tozalash
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const statusMeta = STATUS_META[item.stock_status]
                  const abcMeta = ABC_META[item.abc_class]
                  const xyzMeta = XYZ_META[item.xyz_class]
                  return (
                    <tr key={item.id} className="transition-colors hover:bg-slate-50/90">
                      <td className="whitespace-nowrap px-4 py-3">
                        <div translate="no" className="font-mono tabular-nums text-xs font-semibold text-[#0F172A]">
                          {item.sku}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          <span translate="no" className="font-mono">{item.bin_location}</span> • {item.zone_code.split(' ')[0]}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#0F172A]">{item.name}</div>
                        <div className="text-xs text-slate-500">
                          {item.category} • {item.supplier_name}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-center">
                        <div className="inline-flex items-center gap-1">
                          <span
                            className={`rounded px-1.5 py-0.5 text-xs font-bold ${abcMeta.className}`}
                          >
                            {abcMeta.label}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-xs font-bold ${xyzMeta.className}`}
                            title={xyzMeta.desc}
                          >
                            {xyzMeta.label}
                          </span>
                        </div>
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right font-semibold text-[#0F172A]">
                        {formatNumber(item.current_stock)} {item.unit}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right text-slate-500">
                        {formatNumber(item.min_stock)} {item.unit}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right text-slate-700">
                        {formatCurrency(item.unit_price)}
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
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onQuickTransaction(item.id, 'IN')}
                            title="Tezkor kirim"
                            className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            <ArrowDownCircle className="h-3.5 w-3.5" />
                            <span>+ Kirim</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onQuickTransaction(item.id, 'OUT')}
                            title="Tezkor chiqim"
                            className="inline-flex items-center gap-1 rounded border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <ArrowUpCircle className="h-3.5 w-3.5" />
                            <span>- Chiqim</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditItem(item)}
                            title="Tahrirlash"
                            className="rounded border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteItem(item)}
                            title="O‘chirish"
                            className="rounded border border-slate-200 p-1.5 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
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
