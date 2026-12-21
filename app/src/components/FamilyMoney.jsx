import MetricCard from './MetricCard.jsx'
import { Button } from './ui/button.jsx'
import { Card, CardContent } from './ui/card.jsx'
import { formatMoney } from '../lib/summary.js'

// Показывает одинаковое распределение денег семьи в обзоре и бюджете.
function FamilyMoney({ summary, onNavigate }) {
  const family = [
    ['Доходы месяца', summary.income], ['Распределено и потрачено', summary.allocated],
    ['Осталось в повседневном плане', summary.unspent], ['Оплачено обязательных', summary.paid],
    ['Резерв обязательств', summary.reserved], ['В накоплениях', summary.saved],
  ]
  return (
    <Card className="rounded-lg shadow-level-1">
      <CardContent className="p-4 md:p-8">
        <h2 className="text-title font-bold">Деньги семьи</h2>
        <p className="mt-2 text-body-small text-muted-foreground">Доходы и траты — за месяц. Резерв — все созданные неоплаченные платежи. Накопления — положительные остатки целей за всё время.</p>
        <div className="my-6 grid grid-cols-2 gap-4">{family.map(([label, value]) => <MetricCard key={label} label={label} value={formatMoney(value)} />)}</div>
        <dl className="rounded-lg bg-primary p-4 text-primary-foreground md:p-6"><dt className="text-body-small">Свободный остаток</dt><dd aria-live="polite" className="mt-2 text-headline font-bold tabular-nums wrap-anywhere">{formatMoney(summary.available)}</dd></dl>
        {summary.available === null && <p role="status" className="mt-4 text-body-small">Часть данных недоступна. Свободный остаток неизвестен.</p>}
        {summary.available !== null && summary.available < 0n && <p role="status" className="mt-4 text-destructive">Не хватает для распределения: {formatMoney(-summary.available)}</p>}
        {onNavigate && <Button variant="outline" onClick={() => onNavigate('budget')} className="mt-4 min-h-12 max-w-full px-4 whitespace-normal">Управлять бюджетом →</Button>}
      </CardContent>
    </Card>
  )
}

export default FamilyMoney
