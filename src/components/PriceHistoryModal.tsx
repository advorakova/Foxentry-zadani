import { useEffect, useState } from 'react'
import { getPriceHistory } from '../api/products'
import type { PriceHistoryEntry, Product } from '../api/types'
import { useFocusTrap } from '../hooks/useFocusTrap'
import '../styles/PriceHistoryModal.scss'

interface Props {
  product: Product
  onClose: () => void
}

export function PriceHistoryModal({ product, onClose }: Props) {
  const [history, setHistory] = useState<PriceHistoryEntry[]>([])
  const [loading, setLoading] = useState(true)

  const trapRef = useFocusTrap<HTMLDivElement>(onClose)

  useEffect(() => {
    getPriceHistory(product.id)
      .then(setHistory)
      .finally(() => setLoading(false))
  }, [product.id])

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal history-modal" ref={trapRef} onClick={e => e.stopPropagation()}>
        <div className="modal__header">
          <div>
            <h2 className="modal__title">Historie cen</h2>
            <p className="modal__subtitle">{product.name}</p>
          </div>
          <button onClick={onClose} className="modal__close">×</button>
        </div>

        <div className="history-modal__body">
          {loading && <p className="history-modal__empty">Načítám…</p>}

          {!loading && history.length === 0 && (
            <p className="history-modal__empty">Žádné záznamy o změnách ceny.</p>
          )}

          {!loading && history.length > 0 && (
            <table className="history-table">
              <thead>
                <tr>
                  <th>Datum</th>
                  <th>Stará cena</th>
                  <th>Nová cena</th>
                  <th>Změna</th>
                </tr>
              </thead>
              <tbody>
                {history.map(entry => {
                  const diff = entry.newPrice - entry.oldPrice
                  return (
                    <tr key={entry.id}>
                      <td>
                        {new Date(entry.changedAt).toLocaleDateString('cs-CZ', {
                          day: '2-digit', month: '2-digit', year: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </td>
                      <td>{entry.oldPrice.toFixed(2)} Kč</td>
                      <td>{entry.newPrice.toFixed(2)} Kč</td>
                      <td>
                        <span className={`price-diff${diff >= 0 ? ' price-diff--up' : ' price-diff--down'}`}>
                          {diff >= 0 ? '+' : ''}{diff.toFixed(2)} Kč
                        </span>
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
