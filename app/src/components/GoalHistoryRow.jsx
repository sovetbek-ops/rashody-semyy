import { displayDate } from '../lib/finance.js'
import { formatMoney } from '../lib/summary.js'

const operationNames = { initial: 'Начальная сумма', deposit: 'Пополнение', withdraw: 'Снятие' }

// Показывает вид операции, её дату, знак суммы и точный остаток после записи.
function GoalHistoryRow({ operation }) {
  return <li className="grid min-w-0 gap-2 rounded-lg border border-border bg-muted p-4 wrap-anywhere">
    <time dateTime={operation.date} className="text-body-small text-muted-foreground">{displayDate(operation.date)}</time>
    <p className="font-bold tabular-nums">{operationNames[operation.type]}: {operation.type === 'withdraw' ? '−' : '+'}{formatMoney(BigInt(operation.amount))}</p>
    <p className="tabular-nums">Остаток: {formatMoney(operation.balance)}</p>
    {operation.type === 'withdraw' && operation.confirmedNegative === true && <p className="text-body-small text-destructive">Снятие в минус подтверждено</p>}
  </li>
}

export default GoalHistoryRow
