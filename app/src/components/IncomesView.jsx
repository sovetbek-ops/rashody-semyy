import { useState } from 'react'
import { Button } from './ui/button.jsx'
import MetricCard from './MetricCard.jsx'
import PeriodControls from './PeriodControls.jsx'
import IncomeCard from './IncomeCard.jsx'
import { periodBounds, periodError } from '../lib/daily.js'
import { total } from '../lib/finance.js'
import { formatMoney } from '../lib/summary.js'

// Показывает историю доходов с собственным периодом, независимым от трат.
function IncomesView({ incomes, now, summary, busy, onAdd, onEdit, onDelete, onNow }) {
  const [period, setPeriod] = useState({ quick: 'all', start: '', end: '' })
  const bounds = periodBounds(period, now)
  const error = periodError(bounds)
  const records = incomes && !error ? incomes.records.filter((record) => (!bounds.start || record.date >= bounds.start) && (!bounds.end || record.date <= bounds.end)) : []
  return <section aria-label="Доходы">
    <div className="mb-4 grid gap-4 sm:grid-cols-2"><MetricCard label="Доходы месяца" value={formatMoney(summary.income)} /><MetricCard label="Итого за период" value={formatMoney(incomes && !error ? total(records) : null)} /></div>
    <Button type="button" disabled={busy || !incomes} onClick={onAdd} className="min-h-12 px-4">Добавить доход</Button>
    <PeriodControls prefix="income" title="Период доходов" period={period} bounds={bounds} error={error} onChange={(next) => { setPeriod(next); onNow() }} />
    <h2 className="mb-4 text-title font-bold">История доходов</h2>
    <p className="mb-4 text-muted-foreground">Записей: {incomes && !error ? records.length : '—'}</p>
    {!incomes ? <p>Доходы недоступны: —</p> : error ? <p>Исправьте период, чтобы увидеть доходы.</p> : !records.length ? <p>За выбранный период доходов пока нет.</p> : <ul className="grid min-w-0 gap-4">{records.map((record) => <li key={record.id} className="min-w-0"><IncomeCard record={record} busy={busy} onEdit={onEdit} onDelete={onDelete} /></li>)}</ul>}
  </section>
}

export default IncomesView
