import MetricCard from './MetricCard.jsx'
import FamilyMoney from './FamilyMoney.jsx'
import { formatMoney } from '../lib/summary.js'
import { useState } from 'react'
import { Button } from './ui/button.jsx'
import { overviewDetails } from '../lib/overview.js'
import OverviewAnalytics from './OverviewAnalytics.jsx'
import RecentExpenses from './RecentExpenses.jsx'
import OverviewBudgets from './OverviewBudgets.jsx'

// Показывает текущие месячные показатели из общих расчётов.
function Overview({ daily, summary, now, onNavigate, onAdd }) {
  const [recentExpanded, setRecentExpanded] = useState(true)
  const [budgetsExpanded, setBudgetsExpanded] = useState(true)
  const details = overviewDetails(daily, now)
  const metrics = [
    { label: 'Потрачено', value: formatMoney(summary.spent), note: 'Все статьи месяца' },
    { label: 'Бюджет по лимитам', value: summary.plan === null ? '—' : summary.limitCount ? formatMoney(summary.plan) : 'Не задан', note: `Лимиты: ${summary.limitCount ?? '—'} из ${summary.activeCount ?? '—'}`, emphasis: true },
    { label: 'Остаток по лимитам', value: formatMoney(summary.remaining), note: 'План минус траты месяца' },
    { label: 'Записей за месяц', value: summary.count ?? '—', note: 'По датам трат' },
  ]
  return (
    <section aria-label="Обзор">
      <p className="mb-4 text-body text-muted-foreground">Текущий месяц: {now.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}</p>
      <div role="group" aria-label="Показатели текущего месяца" className="mb-4 grid grid-cols-2 gap-2 md:gap-4 lg:grid-cols-4">{metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}</div>
      {summary.plan !== null && !summary.limitCount && <p className="mb-6 text-body-small text-muted-foreground">Лимиты пока не заданы. Задайте их в разделе «Бюджет».</p>}
      {summary.remaining !== null && summary.remaining < 0n && <p role="status" className="mb-6 rounded-md border border-destructive p-4 text-destructive">Перерасход бюджета: {formatMoney(-summary.remaining)}</p>}
      <FamilyMoney summary={summary} onNavigate={onNavigate} />
      <Button type="button" disabled={!daily} onClick={onAdd} className="mt-6 min-h-12 px-4">Добавить трату</Button>
      <OverviewAnalytics details={details} daily={daily} summary={summary} now={now} onNavigate={onNavigate} />
      <RecentExpenses daily={daily} rows={details.recent} expanded={recentExpanded} onToggle={() => setRecentExpanded((value) => !value)} onNavigate={onNavigate} />
      <OverviewBudgets daily={daily} budgets={details.budgets} expanded={budgetsExpanded} onToggle={() => setBudgetsExpanded((value) => !value)} onNavigate={onNavigate} />
    </section>
  )
}

export default Overview
