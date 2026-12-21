import { useState } from 'react'
import { Button } from './ui/button.jsx'
import MetricCard from './MetricCard.jsx'
import PeriodControls from './PeriodControls.jsx'
import SpendCard from './SpendCard.jsx'
import { expenseRows, periodBounds, periodError } from '../lib/daily.js'
import { total } from '../lib/finance.js'
import { formatMoney } from '../lib/summary.js'

// Показывает историю, независимый период и суммы по всем статьям, включая архив.
function ExpensesView({ daily, summary, now, busy, onAdd, onDelete, onCreateArticle, onNow }) {
  const [period, setPeriod] = useState({ quick: 'all', start: '', end: '' })
  const [selection, setSelection] = useState(null)
  const bounds = periodBounds(period, now)
  const error = periodError(bounds)
  const rows = daily && !error ? expenseRows(daily, bounds) : []
  const snapshot = daily ? JSON.stringify(daily) : null
  const selectedIndex = selection?.snapshot === snapshot ? selection.index : null
  const periodTotal = daily && !error ? total(rows.map(({ expense }) => expense)) : null
  const articles = daily?.articles ?? []
  const active = articles.filter((article) => !article.archived)
  const totals = new Map(articles.map((article) => [article.id, 0n]))
  rows.forEach(({ expense }) => totals.set(expense.category, totals.get(expense.category) + BigInt(expense.amount)))

  // Меняет период, сбрасывая выбор удаляемой записи и уточняя местную дату.
  function changePeriod(next) {
    setPeriod(next)
    setSelection(null)
    onNow()
  }

  return (
    <section aria-label="Траты">
      <div className="mb-4 grid gap-4 sm:grid-cols-2"><MetricCard label="Потрачено за месяц" value={formatMoney(summary.spent)} /><MetricCard label="Итого за период" value={formatMoney(periodTotal)} /></div>
      <Button type="button" disabled={!daily || busy} onClick={onAdd} className="min-h-12 px-4">Добавить трату</Button>
      {daily && !active.length && <div className="mt-4"><p className="mb-2 text-body-small text-muted-foreground">Сначала создайте статью в бюджете.</p><Button type="button" variant="outline" onClick={onCreateArticle} disabled={busy} className="min-h-12 px-4">Создать статью</Button></div>}
      <PeriodControls period={period} bounds={bounds} error={error} onChange={changePeriod} />
      <section aria-labelledby="expenses-by-article" className="mb-8">
        <h2 id="expenses-by-article" className="text-title font-bold">По статьям</h2>
        <p className="my-2 text-body-small text-muted-foreground">За выбранный период, включая архивные статьи.</p>
        {!daily ? <p>Статьи недоступны: —</p> : !articles.length ? <p>Статей пока нет.</p> : <dl className="grid gap-2">{articles.map((article) => <div key={article.id} className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,auto)] gap-4 border-b border-border py-2"><dt className="wrap-anywhere">{article.name}{article.archived ? ' · В архиве' : ''}</dt><dd className="font-semibold tabular-nums wrap-anywhere">{formatMoney(error ? null : totals.get(article.id))}</dd></div>)}</dl>}
      </section>
      <section aria-labelledby="expense-history-title">
        <h2 id="expense-history-title" className="mb-4 text-title font-bold">История трат</h2>
        <Button type="button" variant="destructive" disabled={!daily || busy || selectedIndex === null || !rows.some((row) => row.index === selectedIndex)} onClick={() => onDelete(selectedIndex)} className="mb-4 min-h-12 max-w-full px-4 whitespace-normal">Удалить выбранную трату</Button>
        {!daily ? <p>Не удалось прочитать траты: —</p> : error ? <p>Исправьте период, чтобы увидеть траты.</p> : !rows.length ? <p className="text-muted-foreground">За выбранный период трат пока нет.</p> : <ul className="grid min-w-0 gap-4">{rows.map(({ expense, index, key }) => <li key={key} className="min-w-0"><SpendCard expense={expense} category={articles.find((article) => article.id === expense.category)?.name ?? 'Статья недоступна'} selected={selectedIndex === index} onSelect={() => setSelection({ index, snapshot })} disabled={busy} index={index} /></li>)}</ul>}
      </section>
    </section>
  )
}

export default ExpensesView
