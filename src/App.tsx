import { useCallback, useEffect, useState } from 'react'
import { createProduct, deleteProduct, getProducts, updateProduct } from './api/products'
import type { Product, ProductFilters } from './api/types'
import { PriceHistoryModal } from './components/PriceHistoryModal'
import { ProductModal } from './components/ProductModal'
import { ProductTable } from './components/ProductTable'
import { SearchFilters } from './components/SearchFilters'

export default function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<ProductFilters>({})

  const [editTarget, setEditTarget] = useState<Product | null | 'new'>(null)
  const [historyTarget, setHistoryTarget] = useState<Product | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadProducts = useCallback((f: ProductFilters = filters) => {
    setLoading(true)
    setError(null)
    getProducts(f)
      .then(setProducts)
      .catch(() => setError('Nepodařilo se načíst produkty.'))
      .finally(() => setLoading(false))
  }, [filters])

  useEffect(() => { loadProducts({}) }, [])

  function handleSearch(f: ProductFilters) {
    setFilters(f)
    loadProducts(f)
  }

  async function handleSave(data: { name: string; price: number; stockQuantity: number }) {
    if (editTarget === 'new') {
      await createProduct(data)
    } else if (editTarget) {
      await updateProduct(editTarget.id, data)
    }
    loadProducts()
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteProduct(deleteTarget.id)
      setDeleteTarget(null)
      loadProducts()
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f8f9fb]">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#e8522a] rounded-lg flex items-center justify-center text-white font-bold text-sm">
              🦊
            </div>
            <span className="font-semibold text-gray-900 text-base">Lišákův obchod</span>
          </div>
          <button
            onClick={() => setEditTarget('new')}
            className="bg-[#e8522a] hover:bg-[#c94420] text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
          >
            + Přidat produkt
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Evidence produktů</h1>
          <p className="text-sm text-gray-500 mt-1">
            {!loading && `${products.length} produktů`}
          </p>
        </div>

        <SearchFilters onSearch={handleSearch} />

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-16 text-center">
            <p className="text-gray-400 text-sm">Načítám produkty…</p>
          </div>
        ) : (
          <ProductTable
            products={products}
            onEdit={p => setEditTarget(p)}
            onDelete={p => setDeleteTarget(p)}
            onHistory={p => setHistoryTarget(p)}
          />
        )}
      </main>

      {/* Create / Edit modal */}
      {editTarget !== null && (
        <ProductModal
          product={editTarget === 'new' ? undefined : editTarget}
          onClose={() => setEditTarget(null)}
          onSave={handleSave}
        />
      )}

      {/* Price history modal */}
      {historyTarget && (
        <PriceHistoryModal product={historyTarget} onClose={() => setHistoryTarget(null)} />
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm px-6 py-6">
            <h2 className="text-base font-semibold text-gray-900 mb-2">Odebrat produkt</h2>
            <p className="text-sm text-gray-500 mb-5">
              Opravdu chcete odebrat <strong>{deleteTarget.name}</strong>? Produkt bude deaktivován.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white text-sm font-semibold py-2.5 rounded-lg transition"
              >
                {deleting ? 'Odebírám…' : 'Odebrat'}
              </button>
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium py-2.5 rounded-lg transition"
              >
                Zrušit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
