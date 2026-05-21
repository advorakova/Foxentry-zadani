import type { Product } from '../api/types'

interface Props {
  products: Product[]
  onEdit: (product: Product) => void
  onDelete: (product: Product) => void
  onHistory: (product: Product) => void
}

export function ProductTable({ products, onEdit, onDelete, onHistory }: Props) {
  if (products.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-16 text-center">
        <p className="text-gray-400 text-sm">Žádné produkty nenalezeny.</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200">
            <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-5 py-3.5">Produkt</th>
            <th className="text-right text-xs font-semibold text-gray-400 uppercase tracking-wider px-5 py-3.5">Cena</th>
            <th className="text-right text-xs font-semibold text-gray-400 uppercase tracking-wider px-5 py-3.5">Sklad</th>
            <th className="text-center text-xs font-semibold text-gray-400 uppercase tracking-wider px-5 py-3.5">Stav</th>
            <th className="text-right text-xs font-semibold text-gray-400 uppercase tracking-wider px-5 py-3.5">Akce</th>
          </tr>
        </thead>
        <tbody>
          {products.map(p => (
            <tr key={p.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors">
              <td className="px-5 py-4">
                <span className="font-medium text-gray-900">{p.name}</span>
                <span className="ml-2 text-xs text-gray-400">#{p.id}</span>
              </td>
              <td className="px-5 py-4 text-right font-semibold text-gray-900">
                {p.price.toFixed(2)} Kč
              </td>
              <td className="px-5 py-4 text-right">
                <span className={`font-medium ${p.stockQuantity === 0 ? 'text-red-500' : p.stockQuantity < 10 ? 'text-amber-500' : 'text-gray-700'}`}>
                  {p.stockQuantity} ks
                </span>
              </td>
              <td className="px-5 py-4 text-center">
                {p.isActive ? (
                  <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 text-xs font-medium px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    Aktivní
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-500 text-xs font-medium px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                    Neaktivní
                  </span>
                )}
              </td>
              <td className="px-5 py-4 text-right">
                <div className="flex items-center justify-end gap-1">
                  <button
                    onClick={() => onHistory(p)}
                    title="Historie cen"
                    className="text-xs text-gray-400 hover:text-gray-700 px-2 py-1 rounded hover:bg-gray-100 transition"
                  >
                    Historie
                  </button>
                  <button
                    onClick={() => onEdit(p)}
                    title="Upravit"
                    className="text-xs text-[#e8522a] hover:text-[#c94420] px-2 py-1 rounded hover:bg-[#fdf3ef] transition font-medium"
                  >
                    Upravit
                  </button>
                  <button
                    onClick={() => onDelete(p)}
                    title="Odebrat"
                    className="text-xs text-red-500 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition"
                  >
                    Odebrat
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
