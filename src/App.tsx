import { useCallback, useEffect, useRef, useState } from 'react'
import { createProduct, deleteProduct, getProducts, updateProduct } from './api/products'
import type { Product, ProductFilters } from './api/types'
import { PriceHistoryModal } from './components/PriceHistoryModal'
import { ProductModal } from './components/ProductModal'
import { ProductTable } from './components/ProductTable'
import { SearchFilters } from './components/SearchFilters'
import './styles/App.scss'

function TableSkeleton() {
  const rows = [
    [24, 55], [18, 38], [30, 70], [20, 45], [26, 60],
  ]
  return (
    <div className="product-table">
      <div className="product-table__scroll">
        <table style={{ tableLayout: 'auto', width: '100%' }}>
          <thead>
            <tr>
              {['#', 'Produkt', 'Cena', 'Sklad', 'Stav', 'Akce'].map(h => (
                <th key={h} className="th-actions">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([idW, nameW], i) => (
              <tr key={i} className="skel-row">
                <td><span className="skel" style={{ width: `${idW}px` }} /></td>
                <td><span className="skel" style={{ width: `${nameW}%` }} /></td>
                <td><span className="skel" style={{ width: '5rem' }} /></td>
                <td><span className="skel" style={{ width: '4.5rem' }} /></td>
                <td><span className="skel skel--pill" /></td>
                <td><span className="skel" style={{ width: '7rem' }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [hasLoaded, setHasLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<ProductFilters>({})

  const [editTarget, setEditTarget] = useState<Product | null | 'new'>(null)
  const [historyTarget, setHistoryTarget] = useState<Product | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState(false)

  const deleteDialogRef = useRef<HTMLDivElement>(null)

  const loadProducts = useCallback((f: ProductFilters = filters) => {
    setLoading(true)
    setError(null)
    getProducts(f)
      .then(data => {
        setProducts(data)
        setHasLoaded(true)
      })
      .catch(() => setError('Nepodařilo se načíst produkty.'))
      .finally(() => setLoading(false))
  }, [filters])

  useEffect(() => { loadProducts({}) }, [])

  useEffect(() => {
    if (!deleteTarget) return

    const container = deleteDialogRef.current
    if (!container) return

    const previousFocus = document.activeElement as HTMLElement | null
    const getFocusable = () =>
      Array.from(container.querySelectorAll<HTMLElement>('button:not([disabled])'))

    getFocusable()[0]?.focus()

    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { setDeleteTarget(null); return }
      if (e.key !== 'Tab') return
      const elements = getFocusable()
      if (!elements.length) return
      const first = elements[0]
      const last = elements[elements.length - 1]
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus() }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }

    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('keydown', handleKey)
      previousFocus?.focus()
    }
  }, [deleteTarget])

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
    const targetId = deleteTarget.id
    setDeleting(true)
    try {
      await deleteProduct(targetId)
      setDeleteTarget(null)
      setProducts(prev => prev.map(p => p.id === targetId ? { ...p, isActive: false } : p))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="app-header__inner">
          <div className="app-header__brand">
            <div className="app-header__logo">🦊</div>
            <span className="app-header__brand-name">Lišákův obchod</span>
          </div>
          <button onClick={() => setEditTarget('new')} className="btn-primary">
            + Přidat produkt
          </button>
        </div>
      </header>

      <main className="app-main">
        <div className="app-main__heading">
          <h1 className="app-main__title">Evidence produktů</h1>
          <p className="app-main__count">
            {hasLoaded && `${products.length} ${products.length === 1 ? 'produkt' : products.length >= 2 && products.length <= 4 ? 'produkty' : 'produktů'}`}
          </p>
        </div>

        <SearchFilters onSearch={handleSearch} />

        {!hasLoaded && loading && <TableSkeleton />}

        {hasLoaded && (
          <div
            className="table-area"
            style={{
              opacity: loading ? 0.5 : 1,
              pointerEvents: loading ? 'none' : 'auto',
              transition: 'opacity 0.25s ease',
            }}
          >
            {error && <div className="app-error">{error}</div>}
            <ProductTable
              products={products}
              onEdit={p => setEditTarget(p)}
              onDelete={p => setDeleteTarget(p)}
              onHistory={p => setHistoryTarget(p)}
            />
          </div>
        )}
      </main>

      {editTarget !== null && (
        <ProductModal
          product={editTarget === 'new' ? undefined : editTarget}
          onClose={() => setEditTarget(null)}
          onSave={handleSave}
        />
      )}

      {historyTarget && (
        <PriceHistoryModal product={historyTarget} onClose={() => setHistoryTarget(null)} />
      )}

      {deleteTarget && (
        <div className="delete-dialog__overlay" onClick={() => setDeleteTarget(null)}>
          <div className="delete-dialog__box" ref={deleteDialogRef} onClick={e => e.stopPropagation()}>
            <h2 className="delete-dialog__title">Deaktivovat produkt</h2>
            <p className="delete-dialog__text">
              Opravdu chcete deaktivovat <strong>{deleteTarget.name}</strong>?
              Produkt zůstane v seznamu jako neaktivní.
            </p>
            <div className="delete-dialog__actions">
              <button onClick={handleDelete} disabled={deleting} className="btn-danger">
                {deleting ? 'Deaktivuji…' : 'Deaktivovat'}
              </button>
              <button onClick={() => setDeleteTarget(null)} className="btn-secondary">
                Zrušit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
