import { useState } from 'react'
import { Button } from './ui/button.jsx'
import FormField from './FormField.jsx'
import MetricCard from './MetricCard.jsx'
import ObligationCard from './ObligationCard.jsx'
import { localDate } from '../lib/finance.js'
import { formatMoney } from '../lib/summary.js'

// Показывает расписание, старые долги и отдельный доступ к истории оплат.
function ObligationsView({ obligations, now, summary, busy, onAdd, onAction, onNow }) {
  const [filter, setFilter] = useState('current')
  const today = localDate(now)
  const month = today.slice(0, 7)
  const payments = (obligations?.payments ?? []).filter((payment) => filter === 'all' || (filter === 'paid' ? payment.status === 'paid' : filter === 'unpaid' ? payment.status === 'unpaid' : payment.date.startsWith(month) || (payment.status === 'unpaid' && payment.date < `${month}-01`))).sort((first, second) => Number(first.status === 'paid') - Number(second.status === 'paid') || first.date.localeCompare(second.date))
  return <section aria-label="Обязательные платежи">
    <div className="mb-4 grid gap-4 sm:grid-cols-2"><MetricCard label="Резерв обязательств" value={formatMoney(summary.reserved)} /><MetricCard label="Оплачено за месяц" value={formatMoney(summary.paid)} /></div>
    <Button type="button" disabled={busy || !obligations} onClick={onAdd} className="min-h-12 px-4">Добавить обязательство</Button>
    <p className="my-4 text-body-small text-muted-foreground">Удаление убирает обязательство целиком: все оплаты и долги, включая будущие повторения. Новые платежи по нему больше не создаются.</p>
    <FormField id="obligation-filter" label="Показать"><select value={filter} onChange={(event) => { setFilter(event.target.value); onNow() }} className="min-h-12 w-full min-w-0 rounded-lg border border-input bg-background px-4 py-2"><option value="current">Этот месяц и прошлые долги</option><option value="unpaid">Неоплаченные</option><option value="paid">Оплаченные</option><option value="all">Все платежи</option></select></FormField>
    <h2 className="my-4 text-title font-bold">Расписание платежей</h2>
    <p className="mb-4 text-muted-foreground">Записей: {obligations ? payments.length : '—'}</p>
    {!obligations ? <p>Платежи недоступны: —</p> : !payments.length ? <p>{obligations.payments.length ? 'Нет платежей для этого списка' : 'Пока нет обязательных платежей'}</p> : <ul className="grid min-w-0 gap-4">{payments.map((payment) => <li key={payment.id} className="min-w-0"><ObligationCard payment={payment} rule={obligations.rules.find((rule) => rule.id === payment.ruleId)} today={today} busy={busy} onAction={onAction} /></li>)}</ul>}
  </section>
}

export default ObligationsView
