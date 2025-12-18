import { formatDate } from '@/utils/date'

const StockMovementsTable = ({ moves, productsMap, onDelete, emptyMessage }) => {
  if (!moves.length) {
    return (
      <div className="p-6 text-center text-sm text-slate-500">
        <p>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
          <tr>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3 text-right">Quantity</th>
            <th className="px-4 py-3">Notes</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white text-sm text-slate-600">
          {moves.map((move) => (
            <tr key={move.id}>
              <td className="px-4 py-3">{formatDate(move.date)}</td>
              <td className="px-4 py-3">{productsMap[move.productId]?.name || 'Unknown'}</td>
              <td className="px-4 py-3 capitalize">{formatMoveType(move)}</td>
              <td className="px-4 py-3 text-right font-semibold">
                {move.type === 'out'
                  ? `-${move.quantity}`
                  : move.type === 'adjustment'
                    ? `${Number(move.quantity) >= 0 ? '+' : ''}${move.quantity}`
                    : `+${move.quantity}`}
              </td>
              <td className="px-4 py-3">{move.notes || '—'}</td>
              <td className="px-4 py-3">
                {onDelete ? (
                  <button
                    type="button"
                    className="rounded-full border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-600 transition hover:border-rose-300"
                    onClick={() => onDelete(move)}
                  >
                    Delete
                  </button>
                ) : (
                  <span className="text-xs text-slate-400">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const formatMoveType = (move) => {
  if (move.type === 'in') return 'Stock in'
  if (move.type === 'out') return move.reason ? `Stock out (${move.reason})` : 'Stock out'
  return move.adjustmentReason
    ? `Adjustment (${move.adjustmentReason})`
    : 'Adjustment'
}

export default StockMovementsTable
