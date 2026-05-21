import { useState } from 'react'
import type { Product } from '../api/types'
import { useFocusTrap } from '../hooks/useFocusTrap'
import '../styles/ProductModal.scss'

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

  const trapRef = useFocusTrap<HTMLDivElement>(onClose)

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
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
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal product-modal" ref={trapRef} onClick={e => e.stopPropagation()}>
        <div className="modal__header">
          <h2 className="modal__title">
            {product ? 'Upravit produkt' : 'Nový produkt'}
          </h2>
          <button onClick={onClose} className="modal__close">×</button>
        </div>

        <form onSubmit={handleSubmit} className="product-modal__form">
          <div className="form-group">
            <div className="form-label-row">
              <label className="form-label">Název</label>
              <span className={`form-counter${name.length >= 45 ? ' form-counter--warn' : ''}${name.length === 50 ? ' form-counter--limit' : ''}`}>
                {name.length}/50
              </span>
            </div>
            <input
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
              required
              minLength={2}
              maxLength={50}
              className="form-input"
              placeholder="Název produktu"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Cena (Kč)</label>
            <input
              type="number"
              value={price}
              onChange={e => setPrice(e.target.value)}
              required
              min={0}
              step="0.01"
              className="form-input"
              placeholder="0.00"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Počet na skladě</label>
            <input
              type="number"
              value={stock}
              onChange={e => setStock(e.target.value)}
              required
              min={0}
              className="form-input"
              placeholder="0"
            />
          </div>

          {error && <p className="product-modal__error">{error}</p>}

          <div className="modal__actions">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Ukládám…' : 'Uložit'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary">
              Zrušit
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
