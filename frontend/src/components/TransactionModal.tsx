import { FormEvent, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import type { Item, TransactionPayload, TransactionType } from '../types'
import { formatCurrency, formatNumber } from '../utils/format'

interface TransactionModalProps {
  isOpen: boolean
  items: Item[]
  initialItemId?: number
  initialType?: TransactionType
  onClose: () => void
  onSubmit: (payload: TransactionPayload) => Promise<void>
}

export function TransactionModal({
  isOpen,
  items,
  initialItemId,
  initialType = 'IN',
  onClose,
  onSubmit,
}: TransactionModalProps) {
  const [itemId, setItemId] = useState<number>(initialItemId ?? 0)
  const [type, setType] = useState<TransactionType>(initialType)
  const [quantity, setQuantity] = useState<string>('')
  const [unitPrice, setUnitPrice] = useState<string>('')
  const [referenceDoc, setReferenceDoc] = useState<string>('')
  const [batchCode, setBatchCode] = useState<string>('')
  const [note, setNote] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const defaultItem = items.find((i) => i.id === initialItemId) ?? items[0]
    setItemId(defaultItem?.id ?? 0)
    setType(initialType)
    setQuantity('')
    setUnitPrice(defaultItem ? String(defaultItem.unit_price) : '')
    setReferenceDoc('')
    setBatchCode('')
    setNote('')
    setError('')
  }, [isOpen, initialItemId, initialType, items])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  const selectedItem = items.find((i) => i.id === itemId)

  const handleItemChange = (newId: number) => {
    setItemId(newId)
    const found = items.find((i) => i.id === newId)
    if (found) {
      setUnitPrice(String(found.unit_price))
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    const qtyNum = Number(quantity)
    if (!itemId) {
      setError('Iltimos, materialni tanlang.')
      return
    }
    if (Number.isNaN(qtyNum) || (type === 'ADJUST' ? qtyNum < 0 : qtyNum <= 0)) {
      setError(
        type === 'ADJUST'
          ? 'Inventarizatsiya miqdori manfiy bo‘lishi mumkin emas.'
          : 'Miqdor 0 dan katta son bo‘lishi kerak.'
      )
      return
    }

    setSubmitting(true)
    try {
      await onSubmit({
        item_id: itemId,
        type,
        quantity: qtyNum,
        unit_price: unitPrice ? Number(unitPrice) : undefined,
        reference_doc: referenceDoc.trim(),
        batch_code: batchCode.trim(),
        note: note.trim(),
      })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operatsiyani saqlashda xatolik yuz berdi.')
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
          aria-label="Yangi ombor operatsiyasi"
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
            className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl overscroll-contain"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h3 className="text-base font-semibold text-[#0F172A]">
                  Yangi ombor operatsiyasi
                </h3>
                <p className="text-xs text-slate-500">
                  Kirim, chiqim yoki inventarizatsiya harakatini qayd etish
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

                <div>
                  <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Operatsiya turi
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { value: 'IN', label: '+ Kirim' },
                        { value: 'OUT', label: '- Chiqim' },
                        { value: 'ADJUST', label: '= Inventarizatsiya' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setType(opt.value)}
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:outline-none ${
                          type === opt.value
                            ? 'border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="tx-item-select"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Material / Mahsulot
                  </label>
                  <select
                    id="tx-item-select"
                    name="item_id"
                    value={itemId}
                    onChange={(e) => handleItemChange(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                  >
                    {items.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.sku} — {item.name} ({formatNumber(item.current_stock)} {item.unit})
                      </option>
                    ))}
                  </select>
                  {selectedItem && (
                    <p className="tabular-nums mt-1.5 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                      Joriy qoldiq:{' '}
                      <strong className="text-[#0F172A]">
                        {formatNumber(selectedItem.current_stock)} {selectedItem.unit}
                      </strong>{' '}
                      • Zona: {selectedItem.zone_code} (<span className="font-mono">{selectedItem.bin_location}</span>) •{' '}
                      {formatCurrency(selectedItem.unit_price)}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="tx-quantity"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      {type === 'ADJUST' ? 'Yangi haqiqiy qoldiq' : 'Miqdor'}{' '}
                      {selectedItem ? `(${selectedItem.unit})` : ''}
                    </label>
                    <input
                      id="tx-quantity"
                      name="quantity"
                      type="number"
                      step="any"
                      min={type === 'ADJUST' ? '0' : '0.01'}
                      required
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="Masalan: 25…"
                      className="tabular-nums w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="tx-unit-price"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Birlik narxi (so‘m)
                    </label>
                    <input
                      id="tx-unit-price"
                      name="unit_price"
                      type="number"
                      step="any"
                      min="0"
                      value={unitPrice}
                      onChange={(e) => setUnitPrice(e.target.value)}
                      placeholder="340000"
                      className="tabular-nums w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="tx-ref-doc"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Hujjat raqami (ixtiyoriy)
                    </label>
                    <input
                      id="tx-ref-doc"
                      name="reference_doc"
                      type="text"
                      autoComplete="off"
                      spellCheck={false}
                      value={referenceDoc}
                      onChange={(e) => setReferenceDoc(e.target.value)}
                      placeholder="KIR-2026-016…"
                      className="font-mono w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="tx-batch-code"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      FIFO partiya kodi (ixtiyoriy)
                    </label>
                    <input
                      id="tx-batch-code"
                      name="batch_code"
                      type="text"
                      autoComplete="off"
                      spellCheck={false}
                      value={batchCode}
                      onChange={(e) => setBatchCode(e.target.value)}
                      placeholder="LOT-2026-12A…"
                      className="font-mono w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="tx-note"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Izoh
                  </label>
                  <input
                    id="tx-note"
                    name="note"
                    type="text"
                    autoComplete="off"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Masalan: 1-sex ishlab chiqarishiga berildi…"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0F172A] focus-visible:border-[#1D4ED8] focus-visible:ring-2 focus-visible:ring-[#1D4ED8]/20 focus-visible:outline-none"
                  />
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
                  {submitting ? 'Saqlanmoqda…' : 'Operatsiyani saqlash'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
