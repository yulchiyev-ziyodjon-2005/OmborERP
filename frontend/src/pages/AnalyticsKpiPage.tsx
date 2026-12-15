import { Clock, Download, Hourglass, RefreshCw, TrendingUp } from 'lucide-react'
import type { AnalyticsKpiResponse, Item } from '../types'
import {
  ABC_META,
  XYZ_META,
  formatCurrency,
  formatDateTime,
  formatNumber,
} from '../utils/format'

interface AnalyticsKpiPageProps {
  analytics: AnalyticsKpiResponse
  items: Item[]
}

export function AnalyticsKpiPage({ analytics, items }: AnalyticsKpiPageProps) {
  const handleExportCsv = () => {
    const headers = [
      'SKU',
      'Material nomi',
      'Toifa',
      'Zona',
      'Yacheyka',
      'ABC',
      'XYZ',
      'Joriy qoldiq',
      'Olchov birligi',
      'Birlik narxi (UZS)',
      'Jami ombor qiymati (UZS)',
      'Yillik sarf qiymati (UZS)',
      'Holat',
    ]

    const escapeCsv = (val: string | number) => {
      const str = String(val).replace(/"/g, '""')
      return `"${str}"`
    }

    const rows = items.map((item) =>
      [
        item.sku,
        item.name,
        item.category,
        item.zone_code,
        item.bin_location,
        item.abc_class,
        item.xyz_class,
        item.current_stock,
        item.unit,
        item.unit_price,
        item.total_value,
        item.annual_consumption_value,
        item.stock_status,
      ]
        .map(escapeCsv)
        .join(',')
    )

    const summaryRows = [
      '',
      `"KPI: Zaxira aylanish koeffitsienti","${analytics.inventory_turnover}x"`,
      `"KPI: O'rtacha saqlanish muddati (kun)","${analytics.avg_storage_days}"`,
      `"KPI: Jami ombor qiymati (UZS)","${analytics.total_stock_value}"`,
      `"KPI: Yillik iste'mol qiymati (UZS)","${analytics.annual_consumption_value}"`,
    ]

    const csvContent =
      '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows, ...summaryRows].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'ombor_kpi_hisobot.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Sarlavha + CSV eksport */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
            Zaxira aylanishi KPI va samaradorlik
          </h1>
          <p className="text-sm text-slate-500">
            Inventory Turnover koeffitsienti, o‘rtacha saqlanish muddati va sekin aylanuvchi zaxiralar tahlili
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
        >
          <Download className="h-4 w-4" />
          <span>CSV eksport</span>
        </button>
      </div>

      {/* KPI kartochkalari */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Zaxira aylanishi (Turnover)
              </p>
              <p className="tabular-nums mt-2 text-2xl font-bold text-[#1D4ED8]">
                {analytics.inventory_turnover}× / yil
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-blue-100 bg-blue-50 text-[#1D4ED8]">
              <RefreshCw className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Yillik sarf qiymati / Joriy ombor qiymati
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                O‘rtacha saqlanish muddati
              </p>
              <p className="tabular-nums mt-2 text-2xl font-bold text-[#0F172A]">
                {analytics.avg_storage_days} kun
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 text-indigo-700">
              <Hourglass className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            365 kun / Aylanish koeffitsienti (DOH)
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Yillik iste’mol hajmi
              </p>
              <p className="tabular-nums mt-2 text-xl font-bold text-[#0F172A]">
                {formatCurrency(analytics.annual_consumption_value)}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-100 bg-emerald-50 text-emerald-700">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Barcha 15+ SKU bo‘yicha yillik sarf
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Sekin aylanuvchi pozitsiyalar
              </p>
              <p className="tabular-nums mt-2 text-2xl font-bold text-amber-700">
                {analytics.slow_moving_items.length} ta
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Oxirgi kunlarda chiqimsiz yoki Z-toifa
          </p>
        </div>
      </div>

      {/* Sekin aylanuvchi / harakatsiz materiallar jadvali */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              Harakatsiz va sekin aylanuvchi materiallar (Slow-Moving)
            </h2>
            <p className="text-xs text-slate-500">
              Oxirgi chiqim sanasidan beri harakatsiz qolgan yoki Z toifasidagi zaxiralar
            </p>
          </div>
        </div>

        <div className="max-h-[60vh] overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 text-xs uppercase text-slate-500 backdrop-blur-sm">
              <tr>
                <th className="px-4 py-3 font-semibold">SKU</th>
                <th className="px-4 py-3 font-semibold">Material nomi</th>
                <th className="px-4 py-3 font-semibold text-center">ABC-XYZ</th>
                <th className="px-4 py-3 font-semibold text-right">Joriy qoldiq</th>
                <th className="px-4 py-3 font-semibold text-right">Muzlatilgan qiymat</th>
                <th className="px-4 py-3 font-semibold text-right">Chiqimsiz kunlar</th>
                <th className="px-4 py-3 font-semibold text-right">Oxirgi harakat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {analytics.slow_moving_items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                    Sekin aylanuvchi materiallar aniqlanmadi.
                  </td>
                </tr>
              ) : (
                analytics.slow_moving_items.map((row) => {
                  const abcMeta = ABC_META[row.abc_class]
                  const xyzMeta = XYZ_META[row.xyz_class]
                  return (
                    <tr key={row.item_id} className="transition-colors hover:bg-slate-50/90">
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-slate-600">
                        {row.sku}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#0F172A]">{row.name}</div>
                        <div className="text-xs text-slate-500">{row.category}</div>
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
                        {formatNumber(row.current_stock)} {row.unit}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right font-medium text-[#0F172A]">
                        {formatCurrency(row.total_value)}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            row.days_without_out >= 5
                              ? 'border border-amber-200 bg-amber-50 text-amber-700'
                              : 'border border-slate-200 bg-slate-100 text-slate-700'
                          }`}
                        >
                          {row.days_without_out} kun
                        </span>
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-right text-xs text-slate-500">
                        {row.last_movement_at
                          ? formatDateTime(row.last_movement_at)
                          : 'Chiqim bo‘lmagan'}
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
