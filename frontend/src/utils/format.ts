import type { AbcClass, StockStatus, TransactionType, XyzClass } from '../types'

export function formatNumber(value: number): string {
  const rounded = Number.isInteger(value) ? value : Number(value.toFixed(1))
  return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

export function formatCurrency(value: number): string {
  const rounded = Math.round(value)
  return `${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so‘m`
}

export function formatCompactCurrency(value: number): string {
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(2)} mlrd`
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)} mln`
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(0)} ming`
  }
  return `${Math.round(value)}`
}

export function formatDateTime(iso: string): string {
  const hasTz = iso.endsWith('Z') || /[+-]\d{2}:\d{2}$/.test(iso)
  const date = new Date(hasTz ? iso : `${iso}Z`)
  const dd = String(date.getDate()).padStart(2, '0')
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const yyyy = date.getFullYear()
  const hh = String(date.getHours()).padStart(2, '0')
  const min = String(date.getMinutes()).padStart(2, '0')
  return `${dd}.${mm}.${yyyy} ${hh}:${min}`
}

export const STATUS_META: Record<
  StockStatus,
  { label: string; className: string }
> = {
  NORMAL: {
    label: 'Me’yorda',
    className: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  },
  LOW: {
    label: 'Kam qoldi',
    className: 'bg-amber-50 text-amber-700 border border-amber-200',
  },
  CRITICAL: {
    label: 'Kritik',
    className: 'bg-rose-50 text-rose-700 border border-rose-200',
  },
}

export const ABC_META: Record<AbcClass, { label: string; className: string }> = {
  A: {
    label: 'A',
    className: 'bg-blue-50 text-blue-700 border border-blue-200',
  },
  B: {
    label: 'B',
    className: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
  },
  C: {
    label: 'C',
    className: 'bg-slate-100 text-slate-700 border border-slate-300',
  },
}

export const XYZ_META: Record<
  XyzClass,
  { label: string; desc: string; className: string }
> = {
  X: {
    label: 'X',
    desc: 'Barqaror talab',
    className: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  },
  Y: {
    label: 'Y',
    desc: 'O‘zgaruvchan talab',
    className: 'bg-amber-50 text-amber-700 border border-amber-200',
  },
  Z: {
    label: 'Z',
    desc: 'Tasodifiy talab',
    className: 'bg-rose-50 text-rose-700 border border-rose-200',
  },
}

export const TX_TYPE_META: Record<
  TransactionType,
  { label: string; className: string; sign: string }
> = {
  IN: {
    label: 'Kirim',
    className: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    sign: '+',
  },
  OUT: {
    label: 'Chiqim',
    className: 'bg-rose-50 text-rose-700 border border-rose-200',
    sign: '-',
  },
  ADJUST: {
    label: 'Inventarizatsiya',
    className: 'bg-blue-50 text-blue-700 border border-blue-200',
    sign: '=',
  },
}
