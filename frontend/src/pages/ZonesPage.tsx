import { useEffect, useState } from 'react'
import { AlertTriangle, MapPin, Warehouse } from 'lucide-react'
import type { ZoneSummary } from '../types'
import {
  ABC_META,
  STATUS_META,
  XYZ_META,
  formatCurrency,
  formatNumber,
} from '../utils/format'

interface ZonesPageProps {
  zones: ZoneSummary[]
}

export function ZonesPage({ zones }: ZonesPageProps) {
  const [selectedZoneCode, setSelectedZoneCode] = useState<string>('')

  useEffect(() => {
    if (zones.length > 0 && !zones.some((z) => z.zone_code === selectedZoneCode)) {
      setSelectedZoneCode(zones[0].zone_code)
    }
  }, [zones, selectedZoneCode])

  const activeZone =
    zones.find((z) => z.zone_code === selectedZoneCode) ?? zones[0]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
          Ombor zonalari va saqlash yacheykalari
        </h1>
        <p className="text-sm text-slate-500">
          Zonalar kesimida sig‘im bandligi, umumiy zaxira qiymati va yacheyka manzillari
        </p>
      </div>

      {/* Zonalar kartochkalari */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {zones.map((zone) => {
          const isSelected = activeZone?.zone_code === zone.zone_code
          return (
            <button
              key={zone.zone_code}
              type="button"
              onClick={() => setSelectedZoneCode(zone.zone_code)}
              className={`rounded-xl border p-5 text-left transition-colors ${
                isSelected
                  ? 'border-[#1D4ED8] bg-blue-50/40 ring-1 ring-[#1D4ED8]'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
                      isSelected
                        ? 'border-blue-200 bg-blue-100 text-[#1D4ED8]'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    <Warehouse className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#0F172A]">
                      {zone.zone_code}
                    </h2>
                    <p className="tabular-nums text-xs text-slate-500">
                      {zone.item_count} / {zone.capacity_slots} ta yacheyka band
                    </p>
                  </div>
                </div>
                {zone.critical_count > 0 && (
                  <span className="tabular-nums inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                    <AlertTriangle className="h-3 w-3" />
                    {zone.critical_count}
                  </span>
                )}
              </div>

              {/* Sig'im progress-bari */}
              <div className="mt-4">
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Zona bandligi</span>
                  <span className="tabular-nums font-semibold text-[#0F172A]">
                    {zone.occupancy_percent}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all ${
                      zone.occupancy_percent >= 85
                        ? 'bg-amber-500'
                        : 'bg-[#1D4ED8]'
                    }`}
                    style={{ width: `${zone.occupancy_percent}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-[11px] uppercase tracking-wide text-slate-400">
                  Zonadagi zaxira qiymati
                </p>
                <p className="tabular-nums mt-0.5 text-sm font-bold text-[#0F172A]">
                  {formatCurrency(zone.total_value)}
                </p>
              </div>
            </button>
          )
        })}
      </div>

      {/* Tanlangan zonadagi yacheykalar jadvali */}
      {activeZone && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#1D4ED8]" />
              <h2 className="text-base font-semibold text-[#0F172A]">
                {activeZone.zone_code} — Yacheykalar joylashuvi
              </h2>
            </div>
            <span className="tabular-nums text-xs text-slate-500">
              Jami: <strong className="text-[#0F172A]">{activeZone.item_count}</strong> ta material
            </span>
          </div>

          <div className="max-h-[60vh] overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 text-xs uppercase text-slate-500 backdrop-blur-sm">
                <tr>
                  <th className="px-4 py-3 font-semibold">Yacheyka (Bin)</th>
                  <th className="px-4 py-3 font-semibold">SKU</th>
                  <th className="px-4 py-3 font-semibold">Material nomi</th>
                  <th className="px-4 py-3 font-semibold text-center">ABC-XYZ</th>
                  <th className="px-4 py-3 font-semibold text-right">Joriy qoldiq</th>
                  <th className="px-4 py-3 font-semibold text-right">Min (ROP)</th>
                  <th className="px-4 py-3 font-semibold text-right">Qiymati</th>
                  <th className="px-4 py-3 font-semibold">Holat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeZone.items.map((item) => {
                  const statusMeta = STATUS_META[item.stock_status]
                  const abcMeta = ABC_META[item.abc_class]
                  const xyzMeta = XYZ_META[item.xyz_class]
                  return (
                    <tr key={item.id} className="transition-colors hover:bg-slate-50/90">
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="rounded border border-slate-300 bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-[#0F172A]">
                          {item.bin_location}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-slate-600">
                        {item.sku}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#0F172A]">{item.name}</div>
                        <div className="text-xs text-slate-500">{item.supplier_name}</div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-center">
                        <span
                          className={`mr-1 inline-block rounded px-1.5 py-0.5 text-xs font-bold ${abcMeta.className}`}
                        >
                          {abcMeta.label}
                        </span>
                        <span
                          className={`inline-block rounded px-1.5 py-0.5 text-xs font-bold ${xyzMeta.className}`}
                        >
                          {xyzMeta.label}
                        </span>
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right font-semibold text-[#0F172A]">
                        {formatNumber(item.current_stock)} {item.unit}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right text-slate-500">
                        {formatNumber(item.min_stock)} {item.unit}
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
