import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeftRight,
  BarChart3,
  Boxes,
  Calculator,
  ChevronDown,
  ClipboardCheck,
  LayoutDashboard,
  MapPin,
  ShoppingCart,
  TrendingUp,
  Truck,
  Warehouse,
  X,
} from 'lucide-react'
import { BrandLogo } from './BrandLogo'
import type { PageKey } from '../types'

interface SidebarProps {
  activePage: PageKey
  onNavigate: (page: PageKey) => void
  procurementAlertCount: number
  mobileOpen: boolean
  onCloseMobile: () => void
}

interface MenuGroup {
  id: string
  label: string
  icon: typeof Warehouse
  children: {
    key: PageKey
    label: string
    icon: typeof Boxes
    badge?: number
  }[]
}

export const PAGE_BREADCRUMBS: Record<PageKey, { group?: string; title: string }> = {
  dashboard: { title: 'Boshqaruv paneli' },
  inventory: { group: 'Ombor va Zaxiralar', title: 'Barcha materiallar' },
  zones: { group: 'Ombor va Zaxiralar', title: 'Ombor zonalari' },
  stocktake: { group: 'Ombor va Zaxiralar', title: 'Inventarizatsiya' },
  transactions: { group: 'Harakatlar va Ta’minot', title: 'Kirim-Chiqim jurnali' },
  procurement: { group: 'Harakatlar va Ta’minot', title: 'Xarid rejasi (MRP)' },
  suppliers: { group: 'Harakatlar va Ta’minot', title: 'Yetkazib beruvchilar' },
  'abc-xyz': { group: 'Tahlil va Hisobotlar', title: 'ABC-XYZ va ROP Kalkulyator' },
  'analytics-kpi': { group: 'Tahlil va Hisobotlar', title: 'Zaxira aylanishi KPI' },
}

export function Sidebar({
  activePage,
  onNavigate,
  procurementAlertCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    warehouse: true,
    supply: true,
    analytics: true,
  })

  const groups: MenuGroup[] = [
    {
      id: 'warehouse',
      label: 'Ombor va Zaxiralar',
      icon: Warehouse,
      children: [
        { key: 'inventory', label: 'Barcha materiallar', icon: Boxes },
        { key: 'zones', label: 'Ombor zonalari', icon: MapPin },
        { key: 'stocktake', label: 'Inventarizatsiya', icon: ClipboardCheck },
      ],
    },
    {
      id: 'supply',
      label: 'Harakatlar va Ta’minot',
      icon: Truck,
      children: [
        { key: 'transactions', label: 'Kirim-Chiqim jurnali', icon: ArrowLeftRight },
        {
          key: 'procurement',
          label: 'Xarid rejasi (MRP)',
          icon: ShoppingCart,
          badge: procurementAlertCount,
        },
        { key: 'suppliers', label: 'Yetkazib beruvchilar', icon: Truck },
      ],
    },
    {
      id: 'analytics',
      label: 'Tahlil va Hisobotlar',
      icon: BarChart3,
      children: [
        { key: 'abc-xyz', label: 'ABC-XYZ va ROP Kalkulyator', icon: Calculator },
        { key: 'analytics-kpi', label: 'Zaxira aylanishi KPI', icon: TrendingUp },
      ],
    },
  ]

  useEffect(() => {
    for (const grp of groups) {
      if (grp.children.some((c) => c.key === activePage)) {
        setOpenGroups((prev) => (prev[grp.id] ? prev : { ...prev, [grp.id]: true }))
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePage])

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const handleSelect = (key: PageKey) => {
    onNavigate(key)
    onCloseMobile()
  }

  const renderSidebarContent = () => (
    <div className="flex h-full w-[260px] flex-col border-r border-slate-200 bg-white">
      {/* Logotip */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 rounded-lg text-left focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:outline-none"
        >
          <BrandLogo size={32} className="shrink-0" />
          <div>
            <div className="flex items-center gap-1.5">
              <span translate="no" className="text-base font-bold tracking-tight text-[#0F172A]">
                OmborERP
              </span>
              <span
                translate="no"
                className="rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8]"
              >
                MINI-WMS
              </span>
            </div>
            <p className="text-[11px] text-slate-500">Korporativ ombor tizimi</p>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:outline-none lg:hidden"
          aria-label="Menyuni yopish"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Menyular ro'yxati */}
      <nav className="flex-1 space-y-2 overflow-y-auto px-3 py-4" aria-label="Yon menyu">
        {/* 1. Boshqaruv paneli */}
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:outline-none ${
            activePage === 'dashboard'
              ? 'bg-[#1D4ED8] text-white'
              : 'text-[#0F172A] hover:bg-slate-100'
          }`}
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Boshqaruv paneli</span>
        </button>

        {/* Accordion guruhlar */}
        <div className="space-y-1.5 pt-1">
          {groups.map((group) => {
            const GroupIcon = group.icon
            const isOpen = Boolean(openGroups[group.id])
            const hasActiveChild = group.children.some((c) => c.key === activePage)

            return (
              <div key={group.id} className="rounded-lg">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleGroup(group.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold tracking-wide transition-colors focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:outline-none ${
                    hasActiveChild
                      ? 'bg-slate-100 text-[#0F172A]'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-[#0F172A]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <GroupIcon className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    <span>{group.label}</span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform duration-150 ${
                      isOpen ? 'rotate-0' : '-rotate-90'
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <div className="mt-1 space-y-0.5 border-l border-slate-200 pl-2.5 ml-3">
                        {group.children.map((child) => {
                          const ChildIcon = child.icon
                          const isActive = activePage === child.key
                          return (
                            <button
                              key={child.key}
                              type="button"
                              onClick={() => handleSelect(child.key)}
                              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:outline-none ${
                                isActive
                                  ? 'bg-blue-50 font-semibold text-[#1D4ED8]'
                                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]'
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2.5">
                                <ChildIcon
                                  className={`h-4 w-4 shrink-0 ${
                                    isActive ? 'text-[#1D4ED8]' : 'text-slate-400'
                                  }`}
                                  aria-hidden="true"
                                />
                                <span className="truncate">{child.label}</span>
                              </span>
                              {child.badge !== undefined && child.badge > 0 && (
                                <span className="tabular-nums ml-1.5 rounded-full bg-rose-100 px-1.5 py-0.5 text-[11px] font-bold text-rose-700">
                                  {child.badge}
                                </span>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </nav>

      {/* Pastki ma'lumot */}
      <div className="border-t border-slate-200 px-4 py-3 text-[11px] text-slate-500">
        <p className="font-semibold text-slate-700">OmborERP v2.0</p>
        <p>ABC-XYZ • Reorder Point • MRP</p>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-[260px]">
        {renderSidebarContent()}
      </aside>

      {/* Mobil Drawer Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 bg-slate-900/40"
              onClick={onCloseMobile}
              aria-hidden="true"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="relative z-10 flex h-full overscroll-contain"
            >
              {renderSidebarContent()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
