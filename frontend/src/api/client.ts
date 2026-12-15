import type {
  AnalyticsKpiResponse,
  DashboardData,
  InventoryAuditRequest,
  InventoryAuditResponse,
  Item,
  ItemPayload,
  ProcurementResponse,
  StockTransaction,
  SupplierSummary,
  TransactionPayload,
  ZoneSummary,
} from '../types'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  })

  if (!response.ok) {
    let errorMessage = `Server xatosi (${response.status})`
    try {
      const body = await response.json()
      if (typeof body?.detail === 'string') {
        errorMessage = body.detail
      }
    } catch {
      // JSON bo'lmagan xatolik javobini e'tiborsiz qoldirish
    }
    throw new Error(errorMessage)
  }

  return (await response.json()) as T
}

export const apiClient = {
  getDashboard: (): Promise<DashboardData> => request<DashboardData>('/api/dashboard'),

  getItems: (params?: {
    search?: string
    category?: string
    abc_class?: string
    status?: string
  }): Promise<Item[]> => {
    const query = new URLSearchParams()
    if (params?.search) query.set('search', params.search)
    if (params?.category && params.category !== 'ALL') query.set('category', params.category)
    if (params?.abc_class && params.abc_class !== 'ALL') query.set('abc_class', params.abc_class)
    if (params?.status && params.status !== 'ALL') query.set('status', params.status)
    const qs = query.toString()
    return request<Item[]>(`/api/items${qs ? `?${qs}` : ''}`)
  },

  createItem: (payload: ItemPayload): Promise<Item> =>
    request<Item>('/api/items', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateItem: (id: number, payload: Partial<ItemPayload>): Promise<Item> =>
    request<Item>(`/api/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteItem: (id: number): Promise<{ message: string }> =>
    request<{ message: string }>(`/api/items/${id}`, {
      method: 'DELETE',
    }),

  getTransactions: (params?: {
    type?: string
    item_id?: number
  }): Promise<StockTransaction[]> => {
    const query = new URLSearchParams()
    if (params?.type && params.type !== 'ALL') query.set('type', params.type)
    if (params?.item_id !== undefined) query.set('item_id', String(params.item_id))
    const qs = query.toString()
    return request<StockTransaction[]>(`/api/transactions${qs ? `?${qs}` : ''}`)
  },

  createTransaction: (payload: TransactionPayload): Promise<StockTransaction> =>
    request<StockTransaction>('/api/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getProcurement: (): Promise<ProcurementResponse> =>
    request<ProcurementResponse>('/api/procurement'),

  acceptProcurementOrder: (itemId: number): Promise<StockTransaction> =>
    request<StockTransaction>(`/api/procurement/order/${itemId}`, {
      method: 'POST',
    }),

  getZones: (): Promise<ZoneSummary[]> => request<ZoneSummary[]>('/api/zones'),

  submitInventoryAudit: (
    payload: InventoryAuditRequest
  ): Promise<InventoryAuditResponse> =>
    request<InventoryAuditResponse>('/api/inventory-audit', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getSuppliers: (): Promise<SupplierSummary[]> =>
    request<SupplierSummary[]>('/api/suppliers'),

  getAnalyticsKpi: (): Promise<AnalyticsKpiResponse> =>
    request<AnalyticsKpiResponse>('/api/analytics/kpi'),

  resetDemo: (): Promise<{ message: string }> =>
    request<{ message: string }>('/api/demo/reset', {
      method: 'POST',
    }),
}
