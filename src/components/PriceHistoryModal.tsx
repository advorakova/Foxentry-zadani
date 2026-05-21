import { useEffect, useState } from 'react'
import { getPriceHistory } from '../api/products'
import type { PriceHistoryEntry, Product } from '../api/types'

interface Props {
  product: Product
  onClose: () => void
}

export function PriceHistoryModal({ product, onClose }: Props) {
  const [history, setHistory] = useState<PriceHistoryEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    getPriceHistory(product.id)
      .then(setHistory)
      .finally(() => setLoading(false))
  }, [product.id])

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Historie cen</h2>
            <p className="text-xs text-gray-400 mt-0.5">{product.name}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition text-xl leading-none">×</button>
        </div>

        <div className="px-6 py-4 max-h-96 overflow-y-auto">
          {loading && <p className="text-sm text-gray-400 text-center py-8">Načítám…</p>}
          {!loading && history.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-8">Žádné záznamy o změnách ceny.</p>
          )}
          {!loading && history.length > 0 && (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                  <th className="text-left pb-3">Datum</th>
                  <th className="text-right pb-3">Stará cena</th>
                  <th className="text-right pb-3">Nová cena</th>
                  <th className="text-right pb-3">Změna</th>
                </tr>
              </thead>
              <tbody>
                {history.map(entry => {
                  const diff = entry.newPrice - entry.oldPrice
                  return (
                    <tr key={entry.id} className="border-b border-gray-50 last:border-0">
                      <td className="py-3 text-gray-500">
                        {new Date(entry.changedAt).toLocaleDateString('cs-CZ', {
                          day: '2-digit', month: '2-digit', year: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3 text-right text-gray-500">{entry.oldPrice.toFixed(2)} Kč</td>
                      <td className="py-3 text-right font-medium">{entry.newPrice.toFixed(2)} Kč</td>
                      <td className={`py-3 text-right font-medium ${diff >= 0 ? 'text-red-500' : 'text-green-600'}`}>
                        {diff >= 0 ? '+' : ''}{diff.toFixed(2)} Kč
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
