import { Button } from './ui/button.jsx'
import MetricCard from './MetricCard.jsx'
import ArticleCard from './ArticleCard.jsx'
import FamilyMoney from './FamilyMoney.jsx'
import { formatMoney } from '../lib/summary.js'

// Показывает общий бюджет, активные статьи и архив.
function BudgetView({ daily, summary, now, busy, onCreate, onEdit, onAction }) {
  const active = daily?.articles.filter((article) => !article.archived) ?? []
  const archive = daily?.articles.filter((article) => article.archived) ?? []
  const metrics = [
    { label: 'Бюджет по лимитам', value: !daily ? '—' : summary.limitCount ? formatMoney(summary.plan) : 'Не задан', note: `Лимиты: ${summary.limitCount ?? '—'} из ${summary.activeCount ?? '—'}` },
    { label: 'Потрачено', value: formatMoney(summary.spent) },
    { label: 'Остаток по лимитам', value: formatMoney(summary.remaining) },
  ]
  return (
    <section aria-label="Бюджет">
      <p className="mb-4 text-muted-foreground">{now.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}</p>
      <div role="group" aria-label="Итоги бюджета месяца" className="mb-4 grid gap-4 sm:grid-cols-3">{metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}</div>
      <p className="mb-4 text-body-small text-muted-foreground">Общий план включает части недель внутри месяца. Из него вычитаются все обычные траты месяца, включая архивные статьи и статьи без лимита.</p>
      {summary.remaining !== null && summary.remaining < 0n && <p role="status" className="mb-4 text-destructive">Перерасход бюджета: {formatMoney(-summary.remaining)}</p>}
      <Button type="button" disabled={!daily || busy} onClick={onCreate} className="mb-6 min-h-12 px-4">Создать статью</Button>
      <section aria-labelledby="budget-articles-title" className="mb-8">
        <h2 id="budget-articles-title" className="mb-4 text-title font-bold">Статьи</h2>
        {!daily ? <p>Статьи недоступны: —</p> : !active.length ? <p className="text-muted-foreground">Активных статей пока нет. Создайте статью для записи трат.</p> : <div className="grid min-w-0 gap-4 lg:grid-cols-2">{active.map((article) => <ArticleCard key={article.id} article={article} daily={daily} now={now} busy={busy} onEdit={onEdit} onAction={onAction} />)}</div>}
      </section>
      {archive.length > 0 && <section aria-labelledby="budget-archive-title" className="mb-8"><h2 id="budget-archive-title" className="mb-4 text-title font-bold">Архив</h2><div className="grid min-w-0 gap-4 lg:grid-cols-2">{archive.map((article) => <ArticleCard key={article.id} article={article} daily={daily} now={now} busy={busy} onEdit={onEdit} onAction={onAction} />)}</div></section>}
      <FamilyMoney summary={summary} />
    </section>
  )
}

export default BudgetView
