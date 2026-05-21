import { useEffect, useRef, useState } from 'react'
import type { ProductFilters } from '../api/types'
import '../styles/SearchFilters.scss'

interface Props {
  onSearch: (filters: ProductFilters) => void
}

export function SearchFilters({ onSearch }: Props) {
  const [name, setName] = useState('')
  const [minStock, setMinStock] = useState('')
  const [maxStock, setMaxStock] = useState('')
  const [includeInactive, setIncludeInactive] = useState(false)

  const onSearchRef = useRef(onSearch)
  onSearchRef.current = onSearch

  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    const timer = setTimeout(() => {
      onSearchRef.current({
        name: name || undefined,
        minStock: minStock !== '' ? Number(minStock) : undefined,
        maxStock: maxStock !== '' ? Number(maxStock) : undefined,
        includeInactive: includeInactive || undefined,
      })
    }, 400)
    return () => clearTimeout(timer)
  }, [name, minStock, maxStock, includeInactive])

  return (
    <div className="filters">
      <div className="filters__row">
        <div className="filters__field">
          <label className="form-label">Název produktu</label>
          <div className="filters__input-wrap">
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Hledat produkt…"
              className="form-input"
            />
            {name && (
              <button
                type="button"
                className="filters__clear"
                onClick={() => setName('')}
                aria-label="Smazat hledaný text"
              >
                ×
              </button>
            )}
          </div>
        </div>

        <div className="filters__field filters__field--narrow">
          <label className="form-label">Min. sklad</label>
          <input
            type="number"
            value={minStock}
            onChange={e => setMinStock(e.target.value)}
            min={0}
            placeholder="0"
            className="form-input"
          />
        </div>

        <div className="filters__field filters__field--narrow">
          <label className="form-label">Max. sklad</label>
          <input
            type="number"
            value={maxStock}
            onChange={e => setMaxStock(e.target.value)}
            min={0}
            placeholder="∞"
            className="form-input"
          />
        </div>

        <label className="filters__checkbox-group">
          <input
            type="checkbox"
            checked={includeInactive}
            onChange={e => setIncludeInactive(e.target.checked)}
          />
          <span>Zobrazit neaktivní</span>
        </label>
      </div>
    </div>
  )
}
