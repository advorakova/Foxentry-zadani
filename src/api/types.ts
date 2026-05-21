export interface Product {
  id: number
  name: string
  price: number
  stockQuantity: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface PriceHistoryEntry {
  id: number
  productId: number
  oldPrice: number
  newPrice: number
  changedAt: string
}

export interface ProductFilters {
  name?: string
  minStock?: number
  maxStock?: number
  includeInactive?: boolean
}

export interface CreateProductPayload {
  name: string
  price: number
  stockQuantity: number
}

export type UpdateProductPayload = Partial<CreateProductPayload>
