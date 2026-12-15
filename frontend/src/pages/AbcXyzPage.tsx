import { useEffect, useState } from 'react'
import { Calculator, Grid3X3 } from 'lucide-react'
import type { AbcXyzCell, AnalyticsKpiResponse, Item } from '../types'
import { STATUS_META, formatCurrency, formatNumber } from '../utils/format'

interface AbcXyzPageProps {
  analytics: AnalyticsKpiResponse
  items: Item[]
}

const CELL_STYLES: Record<string, string> = {
  AX: 'border-blue-300 bg-blue-50 text-blue-900',
  AY: 'border-indigo-300 bg-indigo-50 text-indigo-900',
  AZ: 'border-amber-300 bg-amber-50 text-amber-900',
  BX: 'border-emerald-300 bg-emerald-50 text-emerald-900',
  BY: 'border-slate-300 bg-slate-50 text-slate-900',
  BZ: 'border-orange-300 bg-orange-50 text-orange-900',
  CX: 'border-teal-200 bg-teal-50/70 text-teal-900',
  CY: 'border-slate-200 bg-slate-50 text-slate-700',
  CZ: 'border-rose-300 bg-rose-50 text-rose-900',
}

const CELL_HINTS: Record<string, string> = {
  AX: 'Yuqori qiymat, barqaror talab — JIT / avtomatik buyurtma',
  AY: 'Yuqori qiymat, o‘zgaruvchan talab — kunlik nazorat',
  AZ: 'Yuqori qiymat, tasodifiy talab — buyurtma asosida xarid',
  BX: 'O‘rtacha qiymat, barqaror talab — standart ROP nazorati',
  BY: 'O‘rtacha qiymat, mavsumiy — davriy qayta ko‘rib chiqish',
  BZ: 'O‘rtacha qiymat, noaniq — xavfsizlik zaxirasini ushlash',
  CX: 'Arzon va barqaror — katta partiyada kamroq xarid',
  CY: 'Arzon va o‘zgaruvchan — soddalashtirilgan nazorat',
  CZ: 'Arzon va tasodifiy — ortiqcha saqlamaslik tavsiya etiladi',
}

export function AbcXyzPage({ analytics, items }: AbcXyzPageProps) {
  const [selectedCellCode, setSelectedCellCode] = useState<string>('AX')

  // ROP & Safety Stock Simulyator holati
  const [simItemId, setSimItemId] = useState<number>(0)
  const [dailyUsage, setDailyUsage] = useState<number>(4.5)
  const [leadTime, setLeadTime] = useState<number>(3)
  const [safetyStock, setSafetyStock] = useState<number>(10)

  useEffect(() => {
    if (items.length > 0 && simItemId === 0) {
      const first = items[0]
      setSimItemId(first.id)
      setDailyUsage(first.daily_usage_avg || 4)
      setLeadTime(first.lead_time_days || 3)
      setSafetyStock(first.safety_stock || 10)
    }
  }, [items, simItemId])

  const handleSelectSimItem = (id: number) => {
    setSimItemId(id)
    const found = items.find((i) => i.id === id)
    if (found) {
      setDailyUsage(found.daily_usage_avg || 1)
      setLeadTime(found.lead_time_days || 3)
      setSafetyStock(found.safety_stock || 5)
    }
  }

  const activeCell: AbcXyzCell | undefined =
    analytics.matrix.find((c) => c.code === selectedCellCode) ?? analytics.matrix[0]

  const simItem = items.find((i) => i.id === simItemId)
  const leadTimeDemand = Number((dailyUsage * leadTime).toFixed(1))
  const calculatedRop = Number((leadTimeDemand + safetyStock).toFixed(1))
  const recommendedMax = Number((calculatedRop * 2 - (simItem?.current_stock ?? 0)).toFixed(1))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
          ABC-XYZ matritsa va Reorder Point kalkulyatori
        </h1>
        <p className="text-sm text-slate-500">
          Qiymat (ABC) va talab barqarorligi (XYZ) kesishmasi hamda jonli ROP simulyatori
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Chap: 9 katakli ABC-XYZ Matritsa */}
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 xl:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Grid3X3 className="h-4 w-4 text-[#1D4ED8]" />
              <h2 className="text-base font-semibold text-[#0F172A]">
                ABC-XYZ 3×3 strategik matritsa
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              Batafsil ko‘rish uchun katakni bosing
            </span>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[460px]">
              {/* Ustun sarlavhalari */}
              <div className="mb-2 grid grid-cols-4 gap-2 text-center text-xs font-bold text-slate-600">
                <div />
                <div className="rounded bg-slate-100 py-1.5">X (Barqaror)</div>
                <div className="rounded bg-slate-100 py-1.5">Y (O‘zgaruvchan)</div>
                <div className="rounded bg-slate-100 py-1.5">Z (Tasodifiy)</div>
              </div>

              {/* A, B, C qatorlar */}
              {(['A', 'B', 'C'] as const).map((abc) => (
                <div key={abc} className="mb-2 grid grid-cols-4 gap-2">
                  <div className="flex flex-col items-center justify-center rounded-lg bg-slate-100 p-2 text-center">
                    <span className="text-sm font-bold text-[#0F172A]">{abc} toifa</span>
                    <span className="text-[10px] text-slate-500">
                      {abc === 'A' ? '80% qiymat' : abc === 'B' ? '15% qiymat' : '5% qiymat'}
                    </span>
                  </div>

                  {(['X', 'Y', 'Z'] as const).map((xyz) => {
                    const code = `${abc}${xyz}`
                    const cell = analytics.matrix.find((c) => c.code === code)
                    const isSelected = activeCell?.code === code
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setSelectedCellCode(code)}
                        className={`rounded-xl border p-3 text-left transition-all ${
                          CELL_STYLES[code]
                        } ${
                          isSelected ? 'ring-2 ring-[#1D4ED8] ring-offset-1' : 'hover:opacity-90'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold">{code}</span>
                          <span className="tabular-nums rounded-full bg-white/80 px-2 py-0.5 text-xs font-bold">
                            {cell?.count ?? 0} ta
                          </span>
                        </div>
                        <p className="tabular-nums mt-2 truncate text-xs font-semibold">
                          {formatCurrency(cell?.total_value ?? 0)}
                        </p>
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Tanlangan katakdagi materiallar */}
          {activeCell && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-sm font-bold text-[#0F172A]">
                    {activeCell.code} guruhi ({activeCell.count} ta material)
                  </span>
                  <p className="text-xs text-slate-500">
                    {CELL_HINTS[activeCell.code]}
                  </p>
                </div>
                <span className="tabular-nums text-xs font-semibold text-[#1D4ED8]">
                  Qiymat: {formatCurrency(activeCell.total_value)}
                </span>
              </div>

              {activeCell.items.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">
                  Ushbu katakda hozircha materiallar mavjud emas.
                </p>
              ) : (
                <div className="mt-3 space-y-1.5">
                  {activeCell.items.map((item) => {
                    const statusMeta = STATUS_META[item.stock_status]
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-mono font-semibold text-slate-500">
                            {item.sku}
                          </span>{' '}
                          <span className="font-semibold text-[#0F172A]">
                            {item.name}
                          </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="tabular-nums font-medium text-slate-700">
                            {formatNumber(item.current_stock)} {item.unit}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusMeta.className}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* O'ng: Jonli Reorder Point & Safety Stock simulyatori */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 xl:col-span-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Calculator className="h-4 w-4 text-[#1D4ED8]" />
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                Reorder Point & Safety Stock simulyatori
              </h2>
              <p className="text-xs text-slate-500">
                Parametrlarni o‘zgartirib optimal buyurtma nuqtasini hisoblang
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-4">
            {/* Materialdan yuklash */}
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Material misolida sinash
              </label>
              <select
                value={simItemId}
                onChange={(e) => handleSelectSimItem(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
              >
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.sku} — {item.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Slayder 1: Kunlik o'rtacha sarf */}
            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <label className="font-semibold text-slate-700">
                  Kunlik o‘rtacha sarf (D)
                </label>
                <span className="tabular-nums font-bold text-[#1D4ED8]">
                  {formatNumber(dailyUsage)} {simItem?.unit ?? 'birlik'}/kun
                </span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0.5"
                  max={Math.max(100, Math.ceil((simItem?.daily_usage_avg ?? 20) * 3))}
                  step="0.5"
                  value={dailyUsage}
                  onChange={(e) => setDailyUsage(Number(e.target.value))}
                  className="w-full accent-[#1D4ED8]"
                />
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={dailyUsage}
                  onChange={(e) => setDailyUsage(Math.max(0, Number(e.target.value)))}
                  className="tabular-nums w-20 rounded-lg border border-slate-300 px-2 py-1 text-right text-xs font-semibold"
                />
              </div>
            </div>

            {/* Slayder 2: Lead Time */}
            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <label className="font-semibold text-slate-700">
                  Yetkazib berish muddati (L)
                </label>
                <span className="tabular-nums font-bold text-[#1D4ED8]">
                  {leadTime} kun
                </span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="1"
                  max="30"
                  step="1"
                  value={leadTime}
                  onChange={(e) => setLeadTime(Number(e.target.value))}
                  className="w-full accent-[#1D4ED8]"
                />
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={leadTime}
                  onChange={(e) => setLeadTime(Math.max(1, Number(e.target.value)))}
                  className="tabular-nums w-20 rounded-lg border border-slate-300 px-2 py-1 text-right text-xs font-semibold"
                />
              </div>
            </div>

            {/* Slayder 3: Safety Stock */}
            <div>
              <div className="mb-1 flex items-center justify-between text-xs">
                <label className="font-semibold text-slate-700">
                  Xavfsizlik zaxirasi (SS)
                </label>
                <span className="tabular-nums font-bold text-[#1D4ED8]">
                  {formatNumber(safetyStock)} {simItem?.unit ?? 'birlik'}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0"
                  max={Math.max(100, Math.ceil((simItem?.safety_stock ?? 30) * 4))}
                  step="1"
                  value={safetyStock}
                  onChange={(e) => setSafetyStock(Number(e.target.value))}
                  className="w-full accent-[#1D4ED8]"
                />
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={safetyStock}
                  onChange={(e) => setSafetyStock(Math.max(0, Number(e.target.value)))}
                  className="tabular-nums w-20 rounded-lg border border-slate-300 px-2 py-1 text-right text-xs font-semibold"
                />
              </div>
            </div>

            {/* Natija bloki */}
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#1D4ED8]">
                Hisoblangan Reorder Point (ROP)
              </p>
              <p className="tabular-nums mt-1 text-3xl font-bold text-[#0F172A]">
                {formatNumber(calculatedRop)} {simItem?.unit ?? 'birlik'}
              </p>
              <p className="tabular-nums mt-2 font-mono text-xs text-slate-700">
                ROP = (D × L) + SS = ({formatNumber(dailyUsage)} × {leadTime}) +{' '}
                {formatNumber(safetyStock)} = {formatNumber(leadTimeDemand)} +{' '}
                {formatNumber(safetyStock)}
              </p>

              {simItem && (
                <div className="mt-3 space-y-1 border-t border-blue-200/80 pt-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Amaldagi tizim ROP:</span>
                    <span className="tabular-nums font-semibold text-[#0F172A]">
                      {formatNumber(simItem.min_stock)} {simItem.unit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Joriy ombor qoldig‘i:</span>
                    <span className="tabular-nums font-semibold text-[#0F172A]">
                      {formatNumber(simItem.current_stock)} {simItem.unit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Simulyatsiya bo‘yicha holat:</span>
                    <span
                      className={`font-bold ${
                        simItem.current_stock <= calculatedRop
                          ? 'text-rose-700'
                          : 'text-emerald-700'
                      }`}
                    >
                      {simItem.current_stock <= calculatedRop
                        ? `Buyurtma berish zarur (+${formatNumber(
                            Math.max(recommendedMax, safetyStock)
                          )} ${simItem.unit})`
                        : 'Zaxira yetarli'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
