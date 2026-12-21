import { Card, CardContent } from './ui/card.jsx'
import { Button } from './ui/button.jsx'
import { Badge } from './ui/badge.jsx'
import { articleBudget } from '../lib/daily.js'
import { formatMoney } from '../lib/summary.js'
import { displayDate, localDate } from '../lib/finance.js'

// Показывает период, планы и действия одной статьи бюджета.
function ArticleCard({ article, daily, now, busy, onEdit, onAction }) {
  const stats = articleBudget(article, daily, now)
  const hasExpenses = daily.expenses.some((expense) => expense.category === article.id)
  const values = [
    ['Текущий лимит', article.archived ? 'В архиве' : stats.limit === null ? 'Не задан' : formatMoney(stats.limit)],
    ['Потрачено за период', formatMoney(stats.spent)], ['Осталось', formatMoney(stats.remaining)],
    [`План на сегодня (${displayDate(localDate(now))})`, formatMoney(stats.dayPlan)],
    [`План недели (${stats.weekLabel})`, formatMoney(stats.weekPlan)],
  ]
  return (
    <Card className="min-w-0 rounded-lg shadow-level-1">
      <CardContent className="min-w-0 px-4 md:px-6">
        <h3 className="text-title font-bold wrap-anywhere">{article.name}</h3>
        <p className="mt-2 text-body-small text-muted-foreground wrap-anywhere">{stats.period}</p>
        {article.archived && <><Badge variant="secondary" className="mt-2">В архиве</Badge><p className="mt-2 text-body-small">Сохранённый лимит: {formatMoney(article.limit === null ? null : BigInt(article.limit))} · {article.period === 'week' ? 'Неделя' : 'Месяц'}</p></>}
        <dl className="my-4 grid gap-4">
          {values.map(([label, value]) => <div key={label} className="grid min-w-0 gap-2 sm:grid-cols-2"><dt className="text-body-small text-muted-foreground wrap-anywhere">{label}</dt><dd className="font-semibold tabular-nums wrap-anywhere">{value}</dd></div>)}
        </dl>
        {stats.remaining !== null && stats.remaining < 0n && <p role="status" className="mb-4 text-destructive wrap-anywhere">Перерасход: {formatMoney(-stats.remaining)}</p>}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => onEdit(article)} disabled={busy} className="min-h-12 px-4">Изменить</Button>
          <Button type="button" variant="outline" onClick={() => onAction(article, article.archived ? 'restore' : 'archive')} disabled={busy} className="min-h-12 px-4">{article.archived ? 'Восстановить' : 'В архив'}</Button>
          <Button type="button" variant="destructive" onClick={() => onAction(article, 'delete')} disabled={busy || hasExpenses} aria-describedby={`article-delete-hint-${article.id}`} className="min-h-12 px-4">Удалить</Button>
        </div>
        {hasExpenses && <p id={`article-delete-hint-${article.id}`} className="mt-2 text-body-small text-muted-foreground">Есть траты. Статью с тратами удалить нельзя; её можно убрать в архив.</p>}
      </CardContent>
    </Card>
  )
}

export default ArticleCard
