import { useEffect, useState } from 'react'
import type { Product } from '../api/types'

interface Props {
  product?: Product
  onClose: () => void
  onSave: (data: { name: string; price: number; stockQuantity: number }) => Promise<void>
}

export function ProductModal({ product, onClose, onSave }: Props) {
  const [name, setName] = useState(product?.name ?? '')
  const [price, setPrice] = useState(product?.price.toString() ?? '')
  const [stock, setStock] = useState(product?.stockQuantity.toString() ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await onSave({ name, price: Number(price), stockQuantity: Number(stock) })
      onClose()
    } catch {
      setError('Nepodařilo se uložit produkt.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">
            {product ? 'Upravit produkt' : 'Nový produkt'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition text-xl leading-none">×</button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
              Název
            </label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              required
              minLength={2}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#e8522a]/30 focus:border-[#e8522a] transition"
              placeholder="Název produktu"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
              Cena (Kč)
            </label>
            <input
              type="number"
              value={price}
              onChange={e => setPrice(e.target.value)}
              required
              min={0}
              step="0.01"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#e8522a]/30 focus:border-[#e8522a] transition"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
              Počet na skladě
            </label>
            <input
              type="number"
              value={stock}
              onChange={e => setStock(e.target.value)}
              required
              min={0}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#e8522a]/30 focus:border-[#e8522a] transition"
              placeholder="0"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-3 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-[#e8522a] hover:bg-[#c94420] disabled:opacity-60 text-white text-sm font-semibold py-2.5 rounded-lg transition"
            >
              {saving ? 'Ukládám…' : 'Uložit'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium py-2.5 rounded-lg transition"
            >
              Zrušit
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
