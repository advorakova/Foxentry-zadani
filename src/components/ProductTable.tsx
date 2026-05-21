import { useMemo, useRef, useState } from 'react'
import type { Product } from '../api/types'
import '../styles/ProductTable.scss'

type SortKey = 'id' | 'name' | 'price' | 'stockQuantity' | 'isActive'
type SortDir = 'asc' | 'desc'

interface Props {
  products: Product[]
  onEdit: (product: Product) => void
  onDelete: (product: Product) => void
  onHistory: (product: Product) => void
}

const MIN_COL = 50

export function ProductTable({ products, onEdit, onDelete, onHistory }: Props) {
  const [sortKey, setSortKey] = useState<SortKey | null>(null)
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [colWidths, setColWidths] = useState<number[] | null>(null)
  const [resizingCol, setResizingCol] = useState<number | null>(null)

  const theadRef = useRef<HTMLTableSectionElement>(null)

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  function startResize(colIdx: number, e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()

    const ths = theadRef.current?.querySelectorAll<HTMLTableCellElement>('th')
    if (!ths) return
    const widths = Array.from(ths).map(th => th.offsetWidth)

    const startX = e.clientX
    const startWidth = widths[colIdx]

    setResizingCol(colIdx)
    setColWidths([...widths])

    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'

    function onMove(ev: MouseEvent) {
      const newWidth = Math.max(MIN_COL, startWidth + ev.clientX - startX)
      setColWidths(prev => {
        if (!prev) return prev
        const next = [...prev]
        next[colIdx] = newWidth
        return next
      })
    }

    function onUp() {
      setResizingCol(null)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }

    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }

  const sorted = useMemo(() => {
    if (!sortKey) return products
    return [...products].sort((a, b) => {
      let cmp = 0
      switch (sortKey) {
        case 'id':            cmp = a.id - b.id; break
        case 'name':          cmp = a.name.localeCompare(b.name, 'cs'); break
        case 'price':         cmp = a.price - b.price; break
        case 'stockQuantity': cmp = a.stockQuantity - b.stockQuantity; break
        case 'isActive':      cmp = (b.isActive ? 1 : 0) - (a.isActive ? 1 : 0); break
      }
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [products, sortKey, sortDir])

  function thBtn(key: SortKey, align?: 'left' | 'center') {
    return ['th-sort', align && `th-sort--${align}`, sortKey === key ? `th-sort--${sortDir}` : '']
      .filter(Boolean).join(' ')
  }

  function handle(colIdx: number) {
    return (
      <span
        className={`col-resize${resizingCol === colIdx ? ' col-resize--active' : ''}`}
        onMouseDown={e => startResize(colIdx, e)}
      />
    )
  }

  if (sorted.length === 0) {
    return <div className="product-table product-table--empty">Žádné produkty nenalezeny.</div>
  }

  const tableClass = `product-table__table${colWidths ? ' product-table__table--fixed' : ''}`

  return (
    <div className="product-table">
      <div className="product-table__scroll">
        <table
          className={tableClass}
          style={colWidths ? { tableLayout: 'fixed' } : { tableLayout: 'auto', width: '100%' }}
        >
          {colWidths && (
            <colgroup>
              {colWidths.map((w, i) => <col key={i} style={{ width: `${w}px` }} />)}
            </colgroup>
          )}
          <thead ref={theadRef}>
            <tr>
              <th>
                <button className={thBtn('id')} onClick={() => handleSort('id')}>
                  # <span className="th-sort__icon" />
                </button>
                {handle(0)}
              </th>
              <th>
                <button className={thBtn('name', 'left')} onClick={() => handleSort('name')}>
                  Produkt <span className="th-sort__icon" />
                </button>
                {handle(1)}
              </th>
              <th>
                <button className={thBtn('price')} onClick={() => handleSort('price')}>
                  Cena <span className="th-sort__icon" />
                </button>
                {handle(2)}
              </th>
              <th>
                <button className={thBtn('stockQuantity')} onClick={() => handleSort('stockQuantity')}>
                  Sklad <span className="th-sort__icon" />
                </button>
                {handle(3)}
              </th>
              <th>
                <button className={thBtn('isActive', 'center')} onClick={() => handleSort('isActive')}>
                  Stav <span className="th-sort__icon" />
                </button>
                {handle(4)}
              </th>
              <th className="th-actions">Akce</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(p => (
              <tr key={p.id} className={!p.isActive ? 'product-table__row--inactive' : ''}>
                <td className="td-id">{p.id}</td>
                <td>
                  <span className="product-name">
                    {p.name}
                    <span className="product-name__id">#{p.id}</span>
                  </span>
                </td>
                <td data-label="Cena" className="td-price">{p.price.toFixed(2)} Kč</td>
                <td data-label="Sklad">
                  <span className={`stock-count${p.stockQuantity === 0 ? ' stock-count--empty' : p.stockQuantity < 10 ? ' stock-count--low' : ''}`}>
                    {p.stockQuantity.toLocaleString('cs-CZ')} ks
                  </span>
                </td>
                <td data-label="Stav">
                  {p.isActive ? (
                    <span className="status-badge status-badge--active" title="Aktivní">
                      <span className="status-badge__dot" />
                      <span className="status-badge__label">Aktivní</span>
                    </span>
                  ) : (
                    <span className="status-badge status-badge--inactive" title="Neaktivní">
                      <span className="status-badge__dot" />
                      <span className="status-badge__label">Neaktivní</span>
                    </span>
                  )}
                </td>
                <td>
                  <div className="row-actions">
                    <button onClick={() => onHistory(p)} title="Historie cen" className="btn-row btn-row--history">
                      Historie
                    </button>
                    {p.isActive && (
                      <>
                        <button onClick={() => onEdit(p)} title="Upravit" className="btn-row btn-row--edit">
                          Upravit
                        </button>
                        <button onClick={() => onDelete(p)} title="Deaktivovat" className="btn-row btn-row--remove">
                          Odebrat
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
