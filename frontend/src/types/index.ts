export type StockStatus = 'NORMAL' | 'LOW' | 'CRITICAL'
export type AbcClass = 'A' | 'B' | 'C'
export type XyzClass = 'X' | 'Y' | 'Z'
export type TransactionType = 'IN' | 'OUT' | 'ADJUST'
export type PageKey =
  | 'dashboard'
  | 'inventory'
  | 'zones'
  | 'stocktake'
  | 'transactions'
  | 'procurement'
  | 'suppliers'
  | 'abc-xyz'
  | 'analytics-kpi'

export interface Item {
  id: number
  sku: string
  name: string
  category: string
  unit: string
  current_stock: number
  min_stock: number
  safety_stock: number
  unit_price: number
  annual_usage_qty: number
  abc_class: AbcClass
  xyz_class: XyzClass
  daily_usage_avg: number
  zone_code: string
  bin_location: string
  supplier_name: string
  lead_time_days: number
  updated_at: string
  stock_status: StockStatus
  total_value: number
  annual_consumption_value: number
}

export interface ItemPayload {
  sku: string
  name: string
  category: string
  unit: string
  current_stock: number
  min_stock: number
  safety_stock: number
  unit_price: number
  annual_usage_qty: number
  xyz_class: XyzClass
  daily_usage_avg: number
  zone_code: string
  bin_location: string
  supplier_name: string
  lead_time_days: number
}

export interface StockTransaction {
  id: number
  item_id: number
  item_sku: string
  item_name: string
  item_unit: string
  type: TransactionType
  quantity: number
  unit_price: number
  total_amount: number
  reference_doc: string
  batch_code: string
  note: string
  created_at: string
}

export interface TransactionPayload {
  item_id: number
  type: TransactionType
  quantity: number
  unit_price?: number
  reference_doc?: string
  batch_code?: string
  note?: string
}

export interface ProcurementItem {
  item_id: number
  sku: string
  name: string
  category: string
  unit: string
  abc_class: AbcClass
  stock_status: StockStatus
  current_stock: number
  min_stock: number
  safety_stock: number
  recommended_qty: number
  unit_price: number
  estimated_cost: number
  supplier_name: string
  lead_time_days: number
}

export interface ProcurementResponse {
  items: ProcurementItem[]
  total_items: number
  critical_count: number
  low_count: number
  total_estimated_cost: number
}

export interface AbcDistributionEntry {
  abc_class: AbcClass
  label: string
  count: number
  stock_value: number
  annual_value: number
  share_percent: number
}

export interface StockMovementDay {
  date: string
  label: string
  in_qty: number
  out_qty: number
  in_value: number
  out_value: number
}

export interface DashboardData {
  total_stock_value: number
  total_skus: number
  critical_count: number
  low_count: number
  normal_count: number
  monthly_turnover_value: number
  abc_distribution: AbcDistributionEntry[]
  stock_movements: StockMovementDay[]
  critical_items: Item[]
  recent_transactions: StockTransaction[]
}

export interface ZoneSummary {
  zone_code: string
  item_count: number
  capacity_slots: number
  occupancy_percent: number
  total_value: number
  critical_count: number
  items: Item[]
}

export interface InventoryAuditEntry {
  item_id: number
  actual_stock: number
  note?: string
}

export interface InventoryAuditRequest {
  reference_doc?: string
  entries: InventoryAuditEntry[]
}

export interface InventoryAuditResponse {
  adjusted_count: number
  unchanged_count: number
  transactions: StockTransaction[]
}

export interface SupplierSummary {
  supplier_name: string
  sku_count: number
  avg_lead_time_days: number
  critical_count: number
  low_count: number
  total_stock_value: number
  items: Item[]
}

export interface AbcXyzCell {
  code: string
  abc_class: AbcClass
  xyz_class: XyzClass
  count: number
  total_value: number
  annual_value: number
  items: Item[]
}

export interface SlowMovingItem {
  item_id: number
  sku: string
  name: string
  category: string
  abc_class: AbcClass
  xyz_class: XyzClass
  current_stock: number
  unit: string
  total_value: number
  days_without_out: number
  last_movement_at: string | null
}

export interface AnalyticsKpiResponse {
  inventory_turnover: number
  avg_storage_days: number
  total_stock_value: number
  annual_consumption_value: number
  matrix: AbcXyzCell[]
  slow_moving_items: SlowMovingItem[]
}
