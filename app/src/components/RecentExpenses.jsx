import { Button } from './ui/button.jsx'
import { Card, CardContent } from './ui/card.jsx'
import { displayDate } from '../lib/finance.js'
import { formatMoney } from '../lib/summary.js'

// Показывает до пяти последних добавленных трат и управление сворачиванием.
function RecentExpenses({ daily, rows, expanded, onToggle, onNavigate }) {
  return (
    <Card className="my-6 min-w-0 rounded-lg shadow-level-1"><CardContent className="min-w-0 px-4 md:px-6">
      <header className="flex min-w-0 flex-wrap items-center justify-between gap-4"><h2 className="text-title font-bold wrap-anywhere">Последние траты месяца</h2><Button type="button" variant="outline" className="min-h-12 px-4" aria-controls="overview-recent" aria-expanded={expanded} onClick={onToggle}>{expanded ? 'Свернуть' : 'Развернуть'}</Button></header>
      <div id="overview-recent" hidden={!expanded}>
        <p className="my-4 text-body-small text-muted-foreground">До пяти последних добавленных записей за текущий месяц.</p>
        {!daily ? <p>Последние записи недоступны: —</p> : !rows.length ? <p className="text-muted-foreground">В этом месяце трат пока нет</p> : <ul>{rows.map(({ expense, key }) => <li key={key} className="grid min-w-0 gap-2 border-t py-4 sm:grid-cols-2"><strong className="wrap-anywhere">{daily.articles.find((article) => article.id === expense.category)?.name}</strong><strong className="wrap-anywhere sm:text-right">{formatMoney(BigInt(expense.amount))}</strong><time dateTime={expense.date} className="text-body-small text-muted-foreground sm:col-span-2">{displayDate(expense.date)}</time>{expense.comment && <p className="whitespace-pre-wrap text-body-small text-muted-foreground wrap-anywhere sm:col-span-2">{expense.comment}</p>}</li>)}</ul>}
      </div>
      <Button type="button" variant="outline" className="mt-4 min-h-12 px-4" onClick={() => onNavigate('expenses')}>Все траты →</Button>
    </CardContent></Card>
  )
}

export default RecentExpenses
