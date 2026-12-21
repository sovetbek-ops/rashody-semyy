import { Card, CardContent } from './ui/card.jsx'
import { Badge } from './ui/badge.jsx'
import { Button } from './ui/button.jsx'
import { displayDate } from '../lib/finance.js'
import { goalProgress } from '../lib/savings.js'
import { formatMoney } from '../lib/summary.js'

const actions = [['deposit', 'Пополнить'], ['withdraw', 'Снять'], ['history', 'История'], ['edit', 'Изменить'], ['delete', 'Удалить']]

// Показывает цель, её точный остаток, срок, прогресс и доступные действия.
function GoalCard({ goal, today, busy, onAction }) {
  const progress = goalProgress(goal, today)
  const values = [['Целевая сумма', BigInt(goal.target)], ['Накоплено', progress.balance], ['Осталось', progress.remaining]]
  return <Card className="min-w-0 rounded-lg shadow-level-1"><CardContent className="grid min-w-0 gap-4 p-4 md:p-6">
    <h3 className="text-title font-bold wrap-anywhere">{goal.name}</h3>
    {goal.description && <p className="whitespace-pre-wrap text-muted-foreground wrap-anywhere">{goal.description}</p>}
    <dl className="grid min-w-0 gap-4 sm:grid-cols-3">{values.map(([label, amount]) => <div key={label} className="min-w-0 rounded-md bg-muted p-4"><dt className="text-body-small text-muted-foreground">{label}</dt><dd className="mt-2 text-title font-bold tabular-nums wrap-anywhere">{formatMoney(amount)}</dd></div>)}</dl>
    <p className="font-bold text-primary">Выполнено: {progress.percent}</p>
    <div role="progressbar" aria-label={`Прогресс цели «${goal.name}»`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.progress} aria-valuetext={progress.percent} className="h-2 overflow-hidden rounded-sm bg-border"><div style={{ width: `${progress.progress}%` }} className="h-full rounded-sm bg-primary" /></div>
    <p className="wrap-anywhere">Желаемая дата: <time dateTime={goal.date}>{displayDate(goal.date)}</time></p>
    <Badge variant="secondary" className="max-w-full whitespace-normal">{progress.state}</Badge>
    {progress.excess > 0n && <p className="wrap-anywhere">Сверх цели: {formatMoney(progress.excess)}</p>}
    {progress.balance < 0n && <p className="text-destructive wrap-anywhere">Отрицательный остаток: {formatMoney(-progress.balance)}</p>}
    <div className="flex flex-wrap gap-2">{actions.map(([type, label]) => <Button key={type} type="button" variant="outline" disabled={busy} onClick={() => onAction(goal, type)} className="min-h-12 max-w-full px-4 whitespace-normal">{label}</Button>)}</div>
  </CardContent></Card>
}

export default GoalCard
