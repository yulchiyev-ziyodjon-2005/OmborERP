import { motion } from 'framer-motion'
import { Activity, AlertOctagon, Layers, Wallet } from 'lucide-react'
import type { DashboardData } from '../types'
import { formatCurrency, formatNumber } from '../utils/format'

interface KpiCardsProps {
  data: DashboardData
}

export function KpiCards({ data }: KpiCardsProps) {
  const cards = [
    {
      title: 'Jami ombor qiymati',
      value: formatCurrency(data.total_stock_value),
      subtitle: `${formatNumber(data.normal_count)} ta pozitsiya me’yorda`,
      icon: Wallet,
      iconBg: 'bg-blue-50 text-[#1D4ED8] border-blue-100',
    },
    {
      title: 'Jami materiallar (SKU)',
      value: `${formatNumber(data.total_skus)} ta`,
      subtitle: `${formatNumber(data.low_count)} ta kam qoldiq nazoratda`,
      icon: Layers,
      iconBg: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    },
    {
      title: 'Kritik zaxiralar',
      value: `${formatNumber(data.critical_count)} ta`,
      subtitle: 'Reorder Point chegarasida yoki pastda',
      icon: AlertOctagon,
      iconBg:
        data.critical_count > 0
          ? 'bg-rose-50 text-rose-700 border-rose-200'
          : 'bg-emerald-50 text-emerald-700 border-emerald-200',
      valueClass: data.critical_count > 0 ? 'text-rose-700' : 'text-emerald-700',
    },
    {
      title: 'Oylik aylanma hajmi',
      value: formatCurrency(data.monthly_turnover_value),
      subtitle: 'Oxirgi 30 kunlik kirim va chiqim summasi',
      icon: Activity,
      iconBg: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    },
  ]

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, index) => {
        const Icon = card.icon
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, delay: index * 0.04, ease: 'easeOut' }}
            className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                  {card.title}
                </p>
                <p
                  className={`tabular-nums mt-2 text-lg font-bold tracking-tight text-[#0F172A] sm:text-xl ${
                    card.valueClass ?? ''
                  }`}
                >
                  {card.value}
                </p>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${card.iconBg}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">{card.subtitle}</p>
          </motion.div>
        )
      })}
    </section>
  )
}
