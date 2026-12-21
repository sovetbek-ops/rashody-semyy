import MetricCard from './MetricCard.jsx'
import { Button } from './ui/button.jsx'
import { Card, CardContent } from './ui/card.jsx'
import { formatMoney } from '../lib/summary.js'

// Показывает доступные месячные показатели и распределение денег семьи.
function Overview({ summary, now, onNavigate }) {
  const metrics = [
    { label: 'Потрачено', value: formatMoney(summary.spent), note: 'Все статьи месяца' },
    { label: 'Бюджет по лимитам', value: summary.plan === null ? '—' : summary.limitCount ? formatMoney(summary.plan) : 'Не задан', note: `Лимиты: ${summary.limitCount ?? '—'} из ${summary.activeCount ?? '—'}`, emphasis: true },
    { label: 'Остаток по лимитам', value: formatMoney(summary.remaining), note: 'План минус траты месяца' },
    { label: 'Записей за месяц', value: summary.count ?? '—', note: 'По датам трат' },
  ]
  const family = [
    ['Доходы месяца', summary.income], ['Распределено и потрачено', summary.allocated],
    ['Осталось в повседневном плане', summary.unspent], ['Оплачено обязательных', summary.paid],
    ['Резерв обязательств', summary.reserved], ['В накоплениях', summary.saved],
  ]
  return (
    <section aria-label="Обзор">
      <p className="mb-4 text-body text-muted-foreground">{now.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}</p>
      <div role="group" aria-label="Показатели текущего месяца" className="mb-4 grid grid-cols-2 gap-2 md:gap-4 lg:grid-cols-4">
        {metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
      </div>
      {summary.plan !== null && !summary.limitCount && <p className="mb-6 text-body-small text-muted-foreground">Лимиты пока не заданы. Управление статьями появится на шаге 2.</p>}
      {summary.remaining !== null && summary.remaining < 0n && <p role="status" className="mb-6 rounded-md border border-destructive p-4 text-destructive">Перерасход бюджета: {formatMoney(-summary.remaining)}</p>}
      <Card className="rounded-lg shadow-level-1">
        <CardContent className="p-4 md:p-8">
          <h2 className="text-title font-bold">Деньги семьи</h2>
          <p className="mt-2 text-body-small text-muted-foreground">Доходы и траты — за месяц. Резерв — все созданные неоплаченные платежи. Накопления — положительные остатки целей за всё время.</p>
          <div className="my-6 grid grid-cols-2 gap-4">
            {family.map(([label, value]) => <MetricCard key={label} label={label} value={formatMoney(value)} />)}
          </div>
          <dl className="rounded-lg bg-primary p-4 text-primary-foreground md:p-6">
            <dt className="text-body-small">Свободный остаток</dt>
            <dd aria-live="polite" className="mt-2 text-headline font-bold tabular-nums wrap-anywhere">{formatMoney(summary.available)}</dd>
          </dl>
          {summary.available === null && <p role="status" className="mt-4 text-body-small">Часть данных недоступна. Свободный остаток неизвестен.</p>}
          {summary.available !== null && summary.available < 0n && <p role="status" className="mt-4 text-destructive">Не хватает для распределения: {formatMoney(-summary.available)}</p>}
          <Button variant="outline" onClick={() => onNavigate('budget')} className="mt-4 min-h-12 max-w-full px-4 whitespace-normal">Управлять бюджетом →</Button>
        </CardContent>
      </Card>
      <p className="mt-6 text-body-small text-muted-foreground">Диаграммы, последние траты и советы появятся на шаге 5.</p>
    </section>
  )
}

export default Overview
