import MetricCard from './MetricCard.jsx'
import FamilyMoney from './FamilyMoney.jsx'
import { formatMoney } from '../lib/summary.js'

// Показывает текущие месячные показатели из общих расчётов.
function Overview({ summary, now, onNavigate }) {
  const metrics = [
    { label: 'Потрачено', value: formatMoney(summary.spent), note: 'Все статьи месяца' },
    { label: 'Бюджет по лимитам', value: summary.plan === null ? '—' : summary.limitCount ? formatMoney(summary.plan) : 'Не задан', note: `Лимиты: ${summary.limitCount ?? '—'} из ${summary.activeCount ?? '—'}`, emphasis: true },
    { label: 'Остаток по лимитам', value: formatMoney(summary.remaining), note: 'План минус траты месяца' },
    { label: 'Записей за месяц', value: summary.count ?? '—', note: 'По датам трат' },
  ]
  return (
    <section aria-label="Обзор">
      <p className="mb-4 text-body text-muted-foreground">{now.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}</p>
      <div role="group" aria-label="Показатели текущего месяца" className="mb-4 grid grid-cols-2 gap-2 md:gap-4 lg:grid-cols-4">{metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}</div>
      {summary.plan !== null && !summary.limitCount && <p className="mb-6 text-body-small text-muted-foreground">Лимиты пока не заданы. Задайте их в разделе «Бюджет».</p>}
      {summary.remaining !== null && summary.remaining < 0n && <p role="status" className="mb-6 rounded-md border border-destructive p-4 text-destructive">Перерасход бюджета: {formatMoney(-summary.remaining)}</p>}
      <FamilyMoney summary={summary} onNavigate={onNavigate} />
      <p className="mt-6 text-body-small text-muted-foreground">Диаграммы, последние траты и советы появятся на шаге 5.</p>
    </section>
  )
}

export default Overview
