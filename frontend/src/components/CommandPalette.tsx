import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowDownCircle,
  ArrowRight,
  ArrowUpCircle,
  Boxes,
  Calculator,
  ClipboardCheck,
  LayoutDashboard,
  MapPin,
  Search,
  ShoppingCart,
  TrendingUp,
  Truck,
  X,
} from 'lucide-react'
import type { Item, PageKey, TransactionType } from '../types'
import { STATUS_META, formatNumber } from '../utils/format'

interface CommandPaletteProps {
  isOpen: boolean
  items: Item[]
  onClose: () => void
  onNavigate: (page: PageKey) => void
  onQuickTransaction: (itemId: number, type: TransactionType) => void
}

const QUICK_PAGES: { key: PageKey; label: string; group: string; icon: typeof LayoutDashboard }[] = [
  { key: 'dashboard', label: 'Boshqaruv paneli', group: 'Asosiy', icon: LayoutDashboard },
  { key: 'inventory', label: 'Barcha materiallar', group: 'Ombor va Zaxiralar', icon: Boxes },
  { key: 'zones', label: 'Ombor zonalari', group: 'Ombor va Zaxiralar', icon: MapPin },
  { key: 'stocktake', label: 'Inventarizatsiya', group: 'Ombor va Zaxiralar', icon: ClipboardCheck },
  { key: 'procurement', label: 'Xarid rejasi (MRP)', group: 'Harakatlar va Ta’minot', icon: ShoppingCart },
  { key: 'suppliers', label: 'Yetkazib beruvchilar', group: 'Harakatlar va Ta’minot', icon: Truck },
  { key: 'abc-xyz', label: 'ABC-XYZ va ROP Kalkulyator', group: 'Tahlil va Hisobotlar', icon: Calculator },
  { key: 'analytics-kpi', label: 'Zaxira aylanishi KPI', group: 'Tahlil va Hisobotlar', icon: TrendingUp },
]

export function CommandPalette({
  isOpen,
  items,
  onClose,
  onNavigate,
  onQuickTransaction,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!isOpen) return
    setQuery('')
    const timer = setTimeout(() => inputRef.current?.focus(), 40)
    return () => clearTimeout(timer)
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  const matchedItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items.slice(0, 6)
    return items
      .filter((item) => {
        const hay = `${item.sku} ${item.name} ${item.category} ${item.zone_code} ${item.bin_location} ${item.supplier_name}`.toLowerCase()
        return hay.includes(q)
      })
      .slice(0, 8)
  }, [items, query])

  const matchedPages = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return QUICK_PAGES.slice(0, 4)
    return QUICK_PAGES.filter((p) =>
      `${p.label} ${p.group}`.toLowerCase().includes(q)
    )
  }, [query])

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-[10vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Tezkor qidiruv"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -6 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="relative z-10 flex max-h-[75vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl overscroll-contain"
          >
            {/* Qidiruv maydoni */}
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                name="command_search"
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Material nomi, SKU (MAT-001), zona yoki bo‘limni qidiring…"
                aria-label="Material yoki bo‘limni qidirish"
                className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Qidiruvni yopish"
                className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:outline-none"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Natijalar */}
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {/* Materiallar */}
              <div>
                <p className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Materiallar va tezkor amallar ({matchedItems.length})
                </p>
                {matchedItems.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-200 px-4 py-6 text-center text-xs text-slate-500">
                    «{query}» bo‘yicha materiallar topilmadi.
                  </div>
                ) : (
                  <div className="space-y-1">
                    {matchedItems.map((item) => {
                      const statusMeta = STATUS_META[item.stock_status]
                      return (
                        <div
                          key={item.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-transparent px-3 py-2 transition-colors hover:border-slate-200 hover:bg-slate-50"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span
                                translate="no"
                                className="font-mono text-xs font-bold text-[#1D4ED8]"
                              >
                                {item.sku}
                              </span>
                              <span className="truncate text-sm font-medium text-[#0F172A]">
                                {item.name}
                              </span>
                              <span
                                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusMeta.className}`}
                              >
                                {statusMeta.label}
                              </span>
                            </div>
                            <p className="tabular-nums mt-0.5 text-xs text-slate-500">
                              Qoldiq: <strong className="text-[#0F172A]">{formatNumber(item.current_stock)} {item.unit}</strong> •{' '}
                              <span translate="no" className="font-mono">{item.bin_location}</span> • {item.zone_code}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onClose()
                                onQuickTransaction(item.id, 'IN')
                              }}
                              className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:outline-none"
                            >
                              <ArrowDownCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Kirim</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onClose()
                                onQuickTransaction(item.id, 'OUT')
                              }}
                              className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:outline-none"
                            >
                              <ArrowUpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Chiqim</span>
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Bo'limlar */}
              {matchedPages.length > 0 && (
                <div>
                  <p className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Bo‘limlarga tezkor o‘tish
                  </p>
                  <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                    {matchedPages.map((pg) => {
                      const Icon = pg.icon
                      return (
                        <button
                          key={pg.key}
                          type="button"
                          onClick={() => {
                            onNavigate(pg.key)
                            onClose()
                          }}
                          className="flex items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:outline-none"
                        >
                          <span className="flex items-center gap-2 font-medium text-[#0F172A]">
                            <Icon className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                            <span>{pg.label}</span>
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Pastki izoh */}
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2 text-[11px] text-slate-500">
              <span>Qidiruv: SKU, material nomi, zona yoki yacheyka</span>
              <span className="font-mono">ESC — yopish</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
