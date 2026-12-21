import { Card, CardContent } from './ui/card.jsx'
import { Badge } from './ui/badge.jsx'
import { Button } from './ui/button.jsx'
import { frequencies } from '../lib/payments.js'
import { displayDate } from '../lib/finance.js'
import { formatMoney } from '../lib/summary.js'

// Показывает срок, статус и действия отдельного обязательного платежа.
function ObligationCard({ payment, rule, today, busy, onAction }) {
  return <Card className="min-w-0 rounded-lg shadow-level-1"><CardContent className="grid min-w-0 gap-4 p-4 md:p-6">
    <h3 className="text-title font-bold wrap-anywhere">{rule.name}</h3>
    <p className="font-bold tabular-nums wrap-anywhere">{formatMoney(BigInt(payment.amount))}</p>
    <p className="wrap-anywhere">Срок: {displayDate(payment.date)} · {frequencies[rule.frequency]}</p>
    <Badge variant="secondary" className="max-w-full whitespace-normal">{payment.status === 'paid' ? `Оплачен ${displayDate(payment.paidDate)}` : payment.date < today ? 'Не оплачен · Просрочен' : 'Не оплачен'}</Badge>
    <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" disabled={busy} onClick={() => onAction(payment, payment.status === 'paid' ? 'unpay' : 'pay')} className="min-h-12 max-w-full px-4 whitespace-normal">{payment.status === 'paid' ? 'Отменить оплату' : 'Оплатить'}</Button><Button type="button" variant="outline" disabled={busy} onClick={() => onAction(payment, 'delete')} className="min-h-12 px-4">Удалить</Button></div>
  </CardContent></Card>
}

export default ObligationCard
