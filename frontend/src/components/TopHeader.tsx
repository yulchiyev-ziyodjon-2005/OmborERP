import { AlertTriangle, Bell, ChevronRight, Menu, RotateCcw, Search } from 'lucide-react'
import type { PageKey } from '../types'
import { PAGE_BREADCRUMBS } from './Sidebar'

interface TopHeaderProps {
  activePage: PageKey
  criticalCount: number
  isResetting: boolean
  onOpenMobileMenu: () => void
  onOpenCommandPalette: () => void
  onGoToCritical: () => void
  onResetDemo: () => void
}

export function TopHeader({
  activePage,
  criticalCount,
  isResetting,
  onOpenMobileMenu,
  onOpenCommandPalette,
  onGoToCritical,
  onResetDemo,
}: TopHeaderProps) {
  const crumb = PAGE_BREADCRUMBS[activePage]

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      {/* Chap: Mobil menyu tugmasi + Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:outline-none lg:hidden"
          aria-label="Menyuni ochish"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <nav className="flex min-w-0 items-center gap-1.5 text-sm" aria-label="Breadcrumb">
          {crumb.group && (
            <>
              <span className="hidden truncate text-slate-500 sm:inline">
                {crumb.group}
              </span>
              <ChevronRight className="hidden h-4 w-4 shrink-0 text-slate-400 sm:inline" aria-hidden="true" />
            </>
          )}
          <span className="truncate font-semibold text-[#0F172A]">
            {crumb.title}
          </span>
        </nav>
      </div>

      {/* O'ng: Ctrl + K qidiruv + Kritik ogohlantirish + Demo tiklash */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          aria-label="Tezkor qidiruv (Ctrl + K)"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600 transition-colors hover:border-slate-300 hover:bg-white focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:outline-none sm:px-3"
        >
          <Search className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          <span className="hidden md:inline">Tezkor qidiruv…</span>
          <kbd
            translate="no"
            className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500 sm:inline-block"
          >
            Ctrl&nbsp;K
          </kbd>
        </button>

        <button
          type="button"
          onClick={onGoToCritical}
          title="Kritik zaxiradagi materiallarni ko‘rish"
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:outline-none sm:px-3 ${
            criticalCount > 0
              ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {criticalCount > 0 ? (
            <AlertTriangle className="h-4 w-4 text-rose-600" aria-hidden="true" />
          ) : (
            <Bell className="h-4 w-4 text-slate-500" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">Kritik:</span>
          <span
            className={`tabular-nums rounded-full px-1.5 py-0.5 text-xs font-bold ${
              criticalCount > 0
                ? 'bg-rose-600 text-white'
                : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            {criticalCount}
          </span>
        </button>

        <button
          type="button"
          onClick={onResetDemo}
          disabled={isResetting}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:px-3 sm:text-sm"
        >
          <RotateCcw
            className={`h-4 w-4 text-[#1D4ED8] ${isResetting ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span className="hidden sm:inline">
            {isResetting ? 'Tiklanmoqda…' : 'Demo holatga qaytarish'}
          </span>
          <span className="sm:hidden">Tiklash</span>
        </button>
      </div>
    </header>
  )
}
