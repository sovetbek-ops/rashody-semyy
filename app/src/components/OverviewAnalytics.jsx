import { Button } from './ui/button.jsx'
import { Card, CardContent } from './ui/card.jsx'
import { displayDate, localDate } from '../lib/finance.js'
import { formatMoney } from '../lib/summary.js'
import { chartPercent } from '../lib/overview.js'

// Показывает дневной ориентир, график по дням и кольцо статей с точными суммами.
function OverviewAnalytics({ details, daily, summary, now, onNavigate }) {
  const { dayPlan, todaySpent, days, maximum, categories } = details
  let accumulated = 0n
  const segments = categories.map((category) => {
    const start = chartPercent(accumulated, summary.spent ?? 0n)
    accumulated += category.amount
    return { ...category, start, length: chartPercent(accumulated, summary.spent ?? 0n) - start }
  })
  return (
    <div className="my-6 grid min-w-0 gap-4 lg:grid-cols-2">
      <Card className="min-w-0 rounded-lg shadow-level-1"><CardContent className="min-w-0 px-4 md:px-6">
        <h2 className="text-title font-bold">Расходы по дням</h2>
        <p className="my-4 text-muted-foreground"><time dateTime={localDate(now)}>Сегодня: {displayDate(localDate(now))}</time></p>
        <dl className="grid gap-4">
          <div><dt>Ориентир на сегодня</dt><dd className="text-title font-bold wrap-anywhere">{!daily ? '—' : dayPlan === null ? 'Ориентир не задан' : formatMoney(dayPlan)}</dd></div>
          <div><dt>Потрачено сегодня</dt><dd className="font-bold wrap-anywhere">{formatMoney(todaySpent)}</dd></div>
        </dl>
        {dayPlan !== null && todaySpent !== null && <p className={`mt-4 wrap-anywhere ${todaySpent > dayPlan ? 'text-destructive' : 'text-primary'}`}>{todaySpent > dayPlan ? `Выше дневного ориентира на ${formatMoney(todaySpent - dayPlan)}. Это превышение за день. Остаток месяца показан в бюджете по лимитам.` : `Осталось на сегодня: ${formatMoney(dayPlan - todaySpent)}`}</p>}
        <p className="my-4 text-body-small text-muted-foreground">{!daily ? 'Часть данных недоступна. Дневное сравнение пока невозможно.' : dayPlan === null ? 'Задайте активные лимиты в бюджете, чтобы видеть дневной ориентир.' : 'Ориентир — по активным лимитам. Потрачено — по всем обычным тратам. Превышение не уменьшает ориентир следующего дня.'}</p>
        {daily && dayPlan === null && <Button type="button" variant="outline" className="min-h-12 px-4" onClick={() => onNavigate('budget')}>Задать лимиты</Button>}
        <p className="my-4 text-body-small text-muted-foreground">Каждый столбец — день месяца. Максимум за день: {daily ? formatMoney(maximum) : '—'}</p>
        {daily && <><div aria-hidden="true" className="grid h-48 items-end gap-px border-b border-border" style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}>{days.map((day) => <div key={day.date} className={`flex h-full min-w-0 flex-col justify-end ${day.date === localDate(now) ? 'bg-secondary ring-1 ring-primary' : ''}`}><div className="min-w-0 rounded-t-sm bg-primary" style={{ height: `${chartPercent(day.amount, maximum)}%` }} /></div>)}</div><div aria-hidden="true" className="mt-2 grid text-label text-muted-foreground" style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}>{days.map((day, index) => <span key={day.date} className="min-w-0 text-center first:text-left last:text-right">{index === 0 || index === days.length - 1 || ((index + 1) % 5 === 0 && index < days.length - 3) ? index + 1 : ''}</span>)}</div></>}
        {daily && maximum === 0n && <p className="mt-4 text-muted-foreground">В этом месяце трат пока нет</p>}
        <details className="mt-4"><summary className="flex min-h-12 cursor-pointer items-center py-2 font-semibold text-primary">Точные суммы по дням</summary><dl>{days.map((day) => <div key={day.date} className="grid min-w-0 grid-cols-2 gap-2 border-t py-4 text-body-small"><dt><time dateTime={day.date}>{displayDate(day.date)}</time></dt><dd className="text-right font-semibold wrap-anywhere">{formatMoney(day.amount)}</dd></div>)}</dl></details>
      </CardContent></Card>
      <Card className="min-w-0 rounded-lg shadow-level-1"><CardContent className="min-w-0 px-4 md:px-6">
        <h2 className="text-title font-bold">По статьям за месяц</h2>
        {!daily ? <p className="mt-4">Распределение недоступно: —</p> : <>
          <svg aria-hidden="true" focusable="false" viewBox="0 0 120 120" className="mx-auto my-6 h-auto w-48 max-w-full -rotate-90 fill-none stroke-12"><circle cx="60" cy="60" r="46" className="stroke-border" />{segments.filter((segment) => segment.length > 0).map((segment) => <circle key={segment.id} cx="60" cy="60" r="46" pathLength="100" stroke={segment.color} strokeDasharray={`${segment.length} ${100 - segment.length}`} strokeDashoffset={-segment.start} />)}</svg>
          {summary.spent === 0n && <p className="text-muted-foreground">В этом месяце трат пока нет</p>}
          <dl>{categories.map((category) => <div key={category.id} className="min-w-0 border-t py-4"><dt className="flex items-center gap-2 text-body-small wrap-anywhere"><span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: category.color }} />{category.name}{category.archived ? ' · В архиве' : ''}</dt><dd className="mt-2 font-bold wrap-anywhere">{formatMoney(category.amount)}<span aria-hidden="true" className="mt-2 block h-2 overflow-hidden rounded-sm bg-muted"><span className="block h-full" style={{ backgroundColor: category.color, width: `${chartPercent(category.amount, summary.spent)}%` }} /></span></dd></div>)}</dl>
        </>}
      </CardContent></Card>
    </div>
  )
}

export default OverviewAnalytics
