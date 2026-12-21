import { Card, CardContent } from './ui/card.jsx'
import { displayDate } from '../lib/finance.js'
import { formatMoney } from '../lib/summary.js'

// Показывает трату и доступный выбор записи для подтверждаемого удаления.
function SpendCard({ expense, category, selected, onSelect, disabled, index }) {
  return (
    <Card className="min-w-0 rounded-lg shadow-level-1">
      <CardContent className="min-w-0 px-4 md:px-6">
        <div className="flex min-w-0 items-start gap-2">
          <label className="flex min-h-12 min-w-12 cursor-pointer items-center justify-center"><input type="radio" name="selected-expense" checked={selected} onChange={onSelect} disabled={disabled} aria-label={`Выбрать трату: ${category}, ${formatMoney(BigInt(expense.amount))}, ${displayDate(expense.date)}, запись ${index + 1}`} className="size-6 accent-primary" /></label>
          <div className="min-w-0 flex-1">
            <h3 className="text-title font-semibold wrap-anywhere">{category}</h3>
            <p className="mt-2 text-title font-bold text-primary tabular-nums wrap-anywhere">{formatMoney(BigInt(expense.amount))}</p>
            <time dateTime={expense.date} className="mt-2 block text-body-small text-muted-foreground">{displayDate(expense.date)}</time>
            {expense.comment && <p className="mt-4 text-body-small text-muted-foreground whitespace-pre-wrap wrap-anywhere">{expense.comment}</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default SpendCard
