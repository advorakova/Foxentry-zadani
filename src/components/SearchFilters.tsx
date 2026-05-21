import { useState } from 'react'
import type { ProductFilters } from '../api/types'

interface Props {
  onSearch: (filters: ProductFilters) => void
}

export function SearchFilters({ onSearch }: Props) {
  const [name, setName] = useState('')
  const [minStock, setMinStock] = useState('')
  const [maxStock, setMaxStock] = useState('')
  const [includeInactive, setIncludeInactive] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSearch({
      name: name || undefined,
      minStock: minStock !== '' ? Number(minStock) : undefined,
      maxStock: maxStock !== '' ? Number(maxStock) : undefined,
      includeInactive,
    })
  }

  function handleReset() {
    setName('')
    setMinStock('')
    setMaxStock('')
    setIncludeInactive(false)
    onSearch({})
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-5 mb-6 shadow-sm">
      <div className="flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-48">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
            Název produktu
          </label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Hledat produkt..."
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#e8522a]/30 focus:border-[#e8522a] transition"
          />
        </div>

        <div className="w-36">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
            Min. sklad
          </label>
          <input
            type="number"
            value={minStock}
            onChange={e => setMinStock(e.target.value)}
            min={0}
            placeholder="0"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#e8522a]/30 focus:border-[#e8522a] transition"
          />
        </div>

        <div className="w-36">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
            Max. sklad
          </label>
          <input
            type="number"
            value={maxStock}
            onChange={e => setMaxStock(e.target.value)}
            min={0}
            placeholder="∞"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#e8522a]/30 focus:border-[#e8522a] transition"
          />
        </div>

        <label className="flex items-center gap-2 cursor-pointer pb-2">
          <input
            type="checkbox"
            checked={includeInactive}
            onChange={e => setIncludeInactive(e.target.checked)}
            className="w-4 h-4 accent-[#e8522a]"
          />
          <span className="text-sm text-gray-600">Zobrazit neaktivní</span>
        </label>

        <div className="flex gap-2 pb-0.5">
          <button
            type="submit"
            className="bg-[#e8522a] hover:bg-[#c94420] text-white text-sm font-semibold px-5 py-2 rounded-lg transition"
          >
            Hledat
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg transition"
          >
            Reset
          </button>
        </div>
      </div>
    </form>
  )
}
