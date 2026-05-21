import type {
  Product,
  PriceHistoryEntry,
  ProductFilters,
  CreateProductPayload,
  UpdateProductPayload,
} from './types'

const BASE = '/api/products'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) throw new Error(`Request failed: ${res.status}`)
  return res.json() as Promise<T>
}

export function getProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const params = new URLSearchParams()
  if (filters.name) params.set('name', filters.name)
  if (filters.minStock !== undefined) params.set('minStock', String(filters.minStock))
  if (filters.maxStock !== undefined) params.set('maxStock', String(filters.maxStock))
  if (filters.includeInactive !== undefined)
    params.set('includeInactive', String(filters.includeInactive))
  const qs = params.toString()
  return request<Product[]>(`${BASE}${qs ? `?${qs}` : ''}`)
}

export function getProduct(id: number): Promise<Product> {
  return request<Product>(`${BASE}/${id}`)
}

export function createProduct(data: CreateProductPayload): Promise<Product> {
  return request<Product>(BASE, { method: 'POST', body: JSON.stringify(data) })
}

export function updateProduct(id: number, data: UpdateProductPayload): Promise<Product> {
  return request<Product>(`${BASE}/${id}`, { method: 'PATCH', body: JSON.stringify(data) })
}

export function deleteProduct(id: number): Promise<void> {
  return request<void>(`${BASE}/${id}`, { method: 'DELETE' })
}

export function getPriceHistory(id: number): Promise<PriceHistoryEntry[]> {
  return request<PriceHistoryEntry[]>(`${BASE}/${id}/price-history`)
}
