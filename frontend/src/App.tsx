import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { Toaster, toast } from 'sonner'
import { apiClient } from './api/client'
import { CommandPalette } from './components/CommandPalette'
import { ItemModal } from './components/ItemModal'
import { Sidebar } from './components/Sidebar'
import { DashboardSkeleton } from './components/SkeletonLoaders'
import { TopHeader } from './components/TopHeader'
import { TransactionModal } from './components/TransactionModal'
import { AbcXyzPage } from './pages/AbcXyzPage'
import { AnalyticsKpiPage } from './pages/AnalyticsKpiPage'
import { DashboardPage } from './pages/DashboardPage'
import { InventoryPage } from './pages/InventoryPage'
import { ProcurementPage } from './pages/ProcurementPage'
import { StocktakePage } from './pages/StocktakePage'
import { SuppliersPage } from './pages/SuppliersPage'
import { TransactionsPage } from './pages/TransactionsPage'
import { ZonesPage } from './pages/ZonesPage'
import type {
  AnalyticsKpiResponse,
  DashboardData,
  InventoryAuditRequest,
  Item,
  ItemPayload,
  PageKey,
  ProcurementResponse,
  StockTransaction,
  SupplierSummary,
  TransactionPayload,
  TransactionType,
  ZoneSummary,
} from './types'

export function App() {
  const [activePage, setActivePage] = useState<PageKey>('dashboard')
  const [inventoryStatusFilter, setInventoryStatusFilter] = useState<string>('ALL')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)

  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [items, setItems] = useState<Item[]>([])
  const [transactions, setTransactions] = useState<StockTransaction[]>([])
  const [procurement, setProcurement] = useState<ProcurementResponse | null>(null)
  const [zones, setZones] = useState<ZoneSummary[]>([])
  const [suppliers, setSuppliers] = useState<SupplierSummary[]>([])
  const [analytics, setAnalytics] = useState<AnalyticsKpiResponse | null>(null)

  const [loading, setLoading] = useState(true)
  const [isResetting, setIsResetting] = useState(false)
  const [acceptingId, setAcceptingId] = useState<number | null>(null)

  // Slide-over drawerlar holati
  const [txDrawerOpen, setTxDrawerOpen] = useState(false)
  const [txInitialItemId, setTxInitialItemId] = useState<number | undefined>(undefined)
  const [txInitialType, setTxInitialType] = useState<TransactionType>('IN')

  const [itemDrawerOpen, setItemDrawerOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Item | null>(null)

  const loadAllData = useCallback(async () => {
    try {
      const [
        dashRes,
        itemsRes,
        txRes,
        procRes,
        zonesRes,
        suppliersRes,
        analyticsRes,
      ] = await Promise.all([
        apiClient.getDashboard(),
        apiClient.getItems(),
        apiClient.getTransactions(),
        apiClient.getProcurement(),
        apiClient.getZones(),
        apiClient.getSuppliers(),
        apiClient.getAnalyticsKpi(),
      ])
      setDashboard(dashRes)
      setItems(itemsRes)
      setTransactions(txRes)
      setProcurement(procRes)
      setZones(zonesRes)
      setSuppliers(suppliersRes)
      setAnalytics(analyticsRes)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Ma’lumotlarni yuklashda xatolik yuz berdi.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAllData()
  }, [loadAllData])

  // Global Ctrl + K / Cmd + K tezkor qidiruv klaviatura yorlig'i
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCommandOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleNavigate = (page: PageKey) => {
    if (page !== 'inventory') {
      setInventoryStatusFilter('ALL')
    }
    setActivePage(page)
  }

  const handleGoToCritical = () => {
    setInventoryStatusFilter('CRITICAL')
    setActivePage('inventory')
  }

  const handleResetDemo = async () => {
    setIsResetting(true)
    try {
      const res = await apiClient.resetDemo()
      await loadAllData()
      toast.success(res.message)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Demo ma’lumotlarni tiklashda xatolik.'
      )
    } finally {
      setIsResetting(false)
    }
  }

  const handleAcceptOrder = async (itemId: number) => {
    setAcceptingId(itemId)
    try {
      const tx = await apiClient.acceptProcurementOrder(itemId)
      await loadAllData()
      toast.success(
        `${tx.item_name} bo‘yicha +${tx.quantity} ${tx.item_unit} kirim qabul qilindi.`
      )
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Buyurtmani qabul qilishda xatolik.'
      )
    } finally {
      setAcceptingId(null)
    }
  }

  const handleSaveItem = async (payload: ItemPayload, editId?: number) => {
    if (editId) {
      await apiClient.updateItem(editId, payload)
      toast.success('Material ma’lumotlari yangilandi va ABC-tahlil qayta hisoblandi.')
    } else {
      await apiClient.createItem(payload)
      toast.success('Yangi material omborga qo‘shildi.')
    }
    await loadAllData()
  }

  const handleDeleteItem = async (item: Item) => {
    const confirmed = window.confirm(
      `“${item.name}” (${item.sku}) materialini va unga tegishli tranzaksiyalarni o‘chirmoqchimisiz?`
    )
    if (!confirmed) return
    try {
      const res = await apiClient.deleteItem(item.id)
      await loadAllData()
      toast.success(res.message)
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Materialni o‘chirishda xatolik.'
      )
    }
  }

  const handleCreateTransaction = async (payload: TransactionPayload) => {
    const tx = await apiClient.createTransaction(payload)
    await loadAllData()
    toast.success(`Operatsiya (${tx.reference_doc}) muvaffaqiyatli qayd etildi.`)
  }

  const handleSubmitAudit = async (payload: InventoryAuditRequest) => {
    try {
      const res = await apiClient.submitInventoryAudit(payload)
      await loadAllData()
      toast.success(
        `Inventarizatsiya tasdiqlandi: ${res.adjusted_count} ta material qoldig‘i tuzatildi.`
      )
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Inventarizatsiyani saqlashda xatolik.'
      )
    }
  }

  const openQuickTransaction = (itemId?: number, type: TransactionType = 'IN') => {
    setTxInitialItemId(itemId)
    setTxInitialType(type)
    setTxDrawerOpen(true)
  }

  const procurementAlertCount =
    (dashboard?.critical_count ?? 0) + (dashboard?.low_count ?? 0)

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
        <Sidebar
          activePage={activePage}
          onNavigate={handleNavigate}
          procurementAlertCount={procurementAlertCount}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-h-screen flex-col lg:pl-[260px]">
          <TopHeader
            activePage={activePage}
            criticalCount={dashboard?.critical_count ?? 0}
            isResetting={isResetting}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenCommandPalette={() => setCommandOpen(true)}
            onGoToCritical={handleGoToCritical}
            onResetDemo={handleResetDemo}
          />

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {loading || !dashboard || !procurement || !analytics ? (
              <DashboardSkeleton />
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePage}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                >
                  {activePage === 'dashboard' && (
                    <DashboardPage
                      data={dashboard}
                      onNavigate={handleNavigate}
                      onQuickOrder={handleAcceptOrder}
                    />
                  )}
                  {activePage === 'inventory' && (
                    <InventoryPage
                      items={items}
                      initialStatusFilter={inventoryStatusFilter}
                      onOpenNewItem={() => {
                        setEditingItem(null)
                        setItemDrawerOpen(true)
                      }}
                      onEditItem={(item) => {
                        setEditingItem(item)
                        setItemDrawerOpen(true)
                      }}
                      onDeleteItem={handleDeleteItem}
                      onQuickTransaction={(itemId, type) =>
                        openQuickTransaction(itemId, type)
                      }
                    />
                  )}
                  {activePage === 'zones' && <ZonesPage zones={zones} />}
                  {activePage === 'stocktake' && (
                    <StocktakePage items={items} onSubmitAudit={handleSubmitAudit} />
                  )}
                  {activePage === 'transactions' && (
                    <TransactionsPage
                      transactions={transactions}
                      items={items}
                      onOpenNewTransaction={() => openQuickTransaction(undefined, 'IN')}
                    />
                  )}
                  {activePage === 'procurement' && (
                    <ProcurementPage
                      data={procurement}
                      acceptingId={acceptingId}
                      onAcceptOrder={handleAcceptOrder}
                    />
                  )}
                  {activePage === 'suppliers' && (
                    <SuppliersPage suppliers={suppliers} />
                  )}
                  {activePage === 'abc-xyz' && (
                    <AbcXyzPage analytics={analytics} items={items} />
                  )}
                  {activePage === 'analytics-kpi' && (
                    <AnalyticsKpiPage analytics={analytics} items={items} />
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </main>
        </div>

        {/* Slide-over Drawerlar */}
        <TransactionModal
          isOpen={txDrawerOpen}
          items={items}
          initialItemId={txInitialItemId}
          initialType={txInitialType}
          onClose={() => setTxDrawerOpen(false)}
          onSubmit={handleCreateTransaction}
        />

        <ItemModal
          isOpen={itemDrawerOpen}
          editingItem={editingItem}
          onClose={() => {
            setItemDrawerOpen(false)
            setEditingItem(null)
          }}
          onSubmit={handleSaveItem}
        />

        {/* Ctrl + K Tezkor Qidiruv (Command Palette) */}
        <CommandPalette
          isOpen={commandOpen}
          items={items}
          onClose={() => setCommandOpen(false)}
          onNavigate={handleNavigate}
          onQuickTransaction={(itemId, type) => openQuickTransaction(itemId, type)}
        />

        {/* Sonner Toast bildirishnomalari */}
        <Toaster position="bottom-right" richColors closeButton />
      </div>
    </MotionConfig>
  )
}

export default App
