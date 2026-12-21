import { Button } from './ui/button.jsx'
import { Card, CardContent } from './ui/card.jsx'
import { formatMoney } from '../lib/summary.js'
import { chartPercent } from '../lib/overview.js'

// Показывает текущее состояние активных статей за их неделю или месяц.
function OverviewBudgets({ daily, budgets, expanded, onToggle, onNavigate }) {
  return (
    <Card className="my-6 min-w-0 rounded-lg shadow-level-1"><CardContent className="min-w-0 px-4 md:px-6">
      <header className="flex flex-wrap items-center justify-between gap-4"><h2 className="text-title font-bold">Состояние бюджета</h2><Button type="button" variant="outline" className="min-h-12 px-4" aria-controls="overview-budgets" aria-expanded={expanded} onClick={onToggle}>{expanded ? 'Свернуть' : 'Развернуть'}</Button></header>
      <div id="overview-budgets" hidden={!expanded}>
        <p className="my-4 text-body-small text-muted-foreground">В карточках — текущая неделя или месяц статьи. Общие показатели сверху — за текущий месяц.</p>
        {!daily ? <p>Бюджеты недоступны: —</p> : !budgets.length ? <p>Активных статей пока нет.</p> : <div className="grid min-w-0 gap-4 md:grid-cols-2">{budgets.map((stats) => <section key={stats.article.id} className="min-w-0 rounded-md border p-4"><h3 className="font-bold wrap-anywhere">{stats.article.name}</h3><p className="my-2 text-body-small text-muted-foreground wrap-anywhere">{stats.period}</p><p className="wrap-anywhere">Лимит: {stats.limit === null ? 'Не задан' : formatMoney(stats.limit)}</p><p className="mt-2 wrap-anywhere">Потрачено: {formatMoney(stats.spent)}</p><p className="mt-2 wrap-anywhere">Осталось: {formatMoney(stats.remaining)}</p>{stats.remaining !== null && stats.remaining < 0n && <p className="mt-2 text-destructive wrap-anywhere">Перерасход: {formatMoney(-stats.remaining)}</p>}{stats.limit !== null && <div aria-hidden="true" className="mt-4 h-2 overflow-hidden rounded-sm bg-muted"><div className="h-full bg-primary" style={{ width: `${chartPercent(stats.spent > stats.limit ? stats.limit : stats.spent, stats.limit)}%` }} /></div>}</section>)}</div>}
      </div>
      <Button type="button" variant="outline" className="mt-4 min-h-12 px-4" onClick={() => onNavigate('budget')}>Настроить бюджет →</Button>
    </CardContent></Card>
  )
}

export default OverviewBudgets
