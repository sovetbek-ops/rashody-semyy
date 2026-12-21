import { Card, CardContent } from './ui/card.jsx'
import { Button } from './ui/button.jsx'
import { displayDate } from '../lib/finance.js'
import { formatMoney } from '../lib/summary.js'

// Показывает поступление с действиями изменения и удаления.
function IncomeCard({ record, busy, onEdit, onDelete }) {
  return <Card className="min-w-0 rounded-lg shadow-level-1"><CardContent className="grid min-w-0 gap-4 p-4 md:p-6">
    <h3 className="text-title font-bold wrap-anywhere">{record.name}</h3>
    <p className="font-bold tabular-nums wrap-anywhere">{formatMoney(BigInt(record.amount))} · {displayDate(record.date)}</p>
    {record.comment && <p className="whitespace-pre-wrap wrap-anywhere">{record.comment}</p>}
    <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" disabled={busy} onClick={() => onEdit(record)} className="min-h-12 px-4">Изменить</Button><Button type="button" variant="outline" disabled={busy} onClick={() => onDelete(record)} className="min-h-12 px-4">Удалить</Button></div>
  </CardContent></Card>
}

export default IncomeCard
