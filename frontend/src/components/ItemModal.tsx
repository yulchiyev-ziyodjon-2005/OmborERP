import { FormEvent, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import type { Item, ItemPayload, XyzClass } from '../types'

interface ItemModalProps {
  isOpen: boolean
  editingItem?: Item | null
  onClose: () => void
  onSubmit: (payload: ItemPayload, editId?: number) => Promise<void>
}

const CATEGORIES = [
  'Xomashyo',
  'Butlovchi qismlar',
  'Qadoqlash',
  'Tayyor mahsulot',
]

const UNITS = ['dona', 'kg', 'list', 'metr', 'litr', 'juft', 'rulon']

const ZONES = [
  'A-01 (Xomashyo)',
  'B-02 (Furnitura)',
  'C-01 (Qadoqlash)',
  'D-01 (Tayyor mahsulot)',
]

export function ItemModal({
  isOpen,
  editingItem,
  onClose,
  onSubmit,
}: ItemModalProps) {
  const [sku, setSku] = useState('')
  const [name, setName] = useState('')
  const [category, setCategory] = useState(CATEGORIES[0])
  const [unit, setUnit] = useState(UNITS[0])
  const [currentStock, setCurrentStock] = useState('0')
  const [minStock, setMinStock] = useState('10')
  const [safetyStock, setSafetyStock] = useState('5')
  const [unitPrice, setUnitPrice] = useState('0')
  const [annualUsageQty, setAnnualUsageQty] = useState('100')
  const [xyzClass, setXyzClass] = useState<XyzClass>('X')
  const [dailyUsageAvg, setDailyUsageAvg] = useState('2')
  const [zoneCode, setZoneCode] = useState(ZONES[0])
  const [binLocation, setBinLocation] = useState('R1-S01')
  const [supplierName, setSupplierName] = useState('')
  const [leadTimeDays, setLeadTimeDays] = useState('3')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    if (editingItem) {
      setSku(editingItem.sku)
      setName(editingItem.name)
      setCategory(editingItem.category)
      setUnit(editingItem.unit)
      setCurrentStock(String(editingItem.current_stock))
      setMinStock(String(editingItem.min_stock))
      setSafetyStock(String(editingItem.safety_stock))
      setUnitPrice(String(editingItem.unit_price))
      setAnnualUsageQty(String(editingItem.annual_usage_qty))
      setXyzClass(editingItem.xyz_class)
      setDailyUsageAvg(String(editingItem.daily_usage_avg))
      setZoneCode(editingItem.zone_code)
      setBinLocation(editingItem.bin_location)
      setSupplierName(editingItem.supplier_name)
      setLeadTimeDays(String(editingItem.lead_time_days))
    } else {
      setSku('')
      setName('')
      setCategory(CATEGORIES[0])
      setUnit(UNITS[0])
      setCurrentStock('0')
      setMinStock('20')
      setSafetyStock('8')
      setUnitPrice('50000')
      setAnnualUsageQty('500')
      setXyzClass('X')
      setDailyUsageAvg('2')
      setZoneCode(ZONES[0])
      setBinLocation('R1-S01')
      setSupplierName('')
      setLeadTimeDays('3')
    }
    setError('')
  }, [isOpen, editingItem])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (!sku.trim() || !name.trim()) {
      setError('Artikul kodi va material nomi majburiy maydonlardir.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit(
        {
          sku: sku.trim().toUpperCase(),
          name: name.trim(),
          category,
          unit,
          current_stock: Number(currentStock) || 0,
          min_stock: Number(minStock) || 0,
          safety_stock: Number(safetyStock) || 0,
          unit_price: Number(unitPrice) || 0,
          annual_usage_qty: Number(annualUsageQty) || 0,
          xyz_class: xyzClass,
          daily_usage_avg: Number(dailyUsageAvg) || 0,
          zone_code: zoneCode,
          bin_location: binLocation.trim().toUpperCase() || 'R1-S01',
          supplier_name: supplierName.trim() || 'Asosiy yetkazib beruvchi',
          lead_time_days: Math.max(1, Number(leadTimeDays) || 3),
        },
        editingItem?.id
      )
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Materialni saqlashda xatolik yuz berdi.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={editingItem ? 'Materialni tahrirlash' : 'Yangi material qo‘shish'}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onClose}
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl overscroll-contain"
          >
            {/* Sticky Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h3 className="text-base font-semibold text-[#0F172A]">
                  {editingItem ? 'Materialni tahrirlash' : 'Yangi material qo‘shish'}
                </h3>
                <p className="text-xs text-slate-500">
                  Saqlangandan so‘ng ABC toifasi va zaxira holati avtomatik qayta hisoblanadi
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Oynani yopish"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:outline-none"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Form body */}
            <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 space-y-4 overflow-y-auto p-6">
                {error && (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                  >
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="item-sku"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Artikul (SKU)
                    </label>
                    <input
                      id="item-sku"
                      name="sku"
                      type="text"
                      autoComplete="off"
                      spellCheck={false}
                      required
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      placeholder="MAT-016…"
                      className="font-mono w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="item-name"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Material yoki mahsulot nomi
                    </label>
                    <input
                      id="item-name"
                      name="name"
                      type="text"
                      autoComplete="off"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Masalan: LDSP list 16mm (oq)…"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="item-category"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Toifa
                    </label>
                    <select
                      id="item-category"
                      name="category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="item-unit"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      O‘lchov birligi
                    </label>
                    <select
                      id="item-unit"
                      name="unit"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    >
                      {UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="item-xyz"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      XYZ toifasi
                    </label>
                    <select
                      id="item-xyz"
                      name="xyz_class"
                      value={xyzClass}
                      onChange={(e) => setXyzClass(e.target.value as XyzClass)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    >
                      <option value="X">X — Barqaror talab</option>
                      <option value="Y">Y — O‘zgaruvchan talab</option>
                      <option value="Z">Z — Tasodifiy talab</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="item-zone"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Ombor zonasi
                    </label>
                    <select
                      id="item-zone"
                      name="zone_code"
                      value={zoneCode}
                      onChange={(e) => setZoneCode(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    >
                      {ZONES.map((z) => (
                        <option key={z} value={z}>
                          {z}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="item-bin"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Yacheyka kodi (Bin)
                    </label>
                    <input
                      id="item-bin"
                      name="bin_location"
                      type="text"
                      autoComplete="off"
                      spellCheck={false}
                      value={binLocation}
                      onChange={(e) => setBinLocation(e.target.value)}
                      placeholder="R1-S04…"
                      className="font-mono w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="item-current"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Joriy qoldiq
                    </label>
                    <input
                      id="item-current"
                      name="current_stock"
                      type="number"
                      step="any"
                      min="0"
                      required
                      value={currentStock}
                      onChange={(e) => setCurrentStock(e.target.value)}
                      className="tabular-nums w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="item-min"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Minimal zaxira (ROP)
                    </label>
                    <input
                      id="item-min"
                      name="min_stock"
                      type="number"
                      step="any"
                      min="0"
                      required
                      value={minStock}
                      onChange={(e) => setMinStock(e.target.value)}
                      className="tabular-nums w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="item-safety"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Xavfsizlik zaxirasi
                    </label>
                    <input
                      id="item-safety"
                      name="safety_stock"
                      type="number"
                      step="any"
                      min="0"
                      required
                      value={safetyStock}
                      onChange={(e) => setSafetyStock(e.target.value)}
                      className="tabular-nums w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="item-price"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Birlik narxi (so‘m)
                    </label>
                    <input
                      id="item-price"
                      name="unit_price"
                      type="number"
                      step="any"
                      min="0"
                      required
                      value={unitPrice}
                      onChange={(e) => setUnitPrice(e.target.value)}
                      className="tabular-nums w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="item-annual"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Yillik sarf hajmi
                    </label>
                    <input
                      id="item-annual"
                      name="annual_usage_qty"
                      type="number"
                      step="any"
                      min="0"
                      required
                      value={annualUsageQty}
                      onChange={(e) => setAnnualUsageQty(e.target.value)}
                      className="tabular-nums w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="item-daily"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Kunlik o‘rtacha sarf
                    </label>
                    <input
                      id="item-daily"
                      name="daily_usage_avg"
                      type="number"
                      step="any"
                      min="0"
                      required
                      value={dailyUsageAvg}
                      onChange={(e) => setDailyUsageAvg(e.target.value)}
                      className="tabular-nums w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="item-supplier"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Yetkazib beruvchi korxona
                    </label>
                    <input
                      id="item-supplier"
                      name="supplier_name"
                      type="text"
                      autoComplete="off"
                      value={supplierName}
                      onChange={(e) => setSupplierName(e.target.value)}
                      placeholder="Masalan: Farg‘ona Yog‘och Savdo…"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="item-lead"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Muddat (kun)
                    </label>
                    <input
                      id="item-lead"
                      name="lead_time_days"
                      type="number"
                      min="1"
                      required
                      value={leadTimeDays}
                      onChange={(e) => setLeadTimeDays(e.target.value)}
                      className="tabular-nums w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Sticky Footer */}
              <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-6 py-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:outline-none"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-1 focus-visible:outline-none disabled:opacity-60"
                >
                  {submitting
                    ? 'Saqlanmoqda…'
                    : editingItem
                    ? 'O‘zgarishlarni saqlash'
                    : 'Materialni qo‘shish'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
