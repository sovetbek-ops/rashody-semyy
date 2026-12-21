import { articleDayPlan, localDate, total } from './finance.js'
import { articleBudget, expenseRows, periodBounds } from './daily.js'

// Возвращает постоянный цвет статьи из общей темы.
export function articleColor(id) {
  const colors = ['var(--color-chart-pink)', 'var(--color-chart-purple)', 'var(--color-chart-blue)', 'var(--color-chart-amber)']
  let hash = 0
  for (const character of id) hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  return colors[hash % colors.length]
}

// Преобразует отношение целых сумм в ограниченный процент для диаграммы.
export function chartPercent(amount, maximum) {
  return maximum > 0n ? Number(amount * 1000000n / maximum) / 10000 : 0
}

// Собирает точные дневные суммы, статьи и последние добавленные траты месяца.
export function overviewDetails(daily, now) {
  const month = localDate(now).slice(0, 7)
  const count = new Date(now.getFullYear(), now.getMonth() + 1, 0, 12).getDate()
  const expenses = daily?.expenses.filter((expense) => expense.date.startsWith(`${month}-`)) ?? []
  const days = Array.from({ length: count }, (_, index) => {
    const date = `${month}-${String(index + 1).padStart(2, '0')}`
    return { date, amount: daily ? total(expenses.filter((expense) => expense.date === date)) : null }
  })
  const categories = daily?.articles.map((article) => ({ ...article, amount: total(expenses.filter((expense) => expense.category === article.id)), color: articleColor(article.id) })) ?? []
  const plans = daily?.articles.map((article) => articleDayPlan(article, now)).filter((plan) => plan !== null) ?? []
  const dayPlan = daily && plans.length ? plans.reduce((sum, plan) => sum + plan, 0n) : null
  const maximum = days.reduce((result, day) => day.amount !== null && day.amount > result ? day.amount : result, 0n)
  const budgets = daily?.articles.filter((article) => !article.archived).map((article) => ({ article, ...articleBudget(article, daily, now) })) ?? []
  return { days, categories, dayPlan, maximum, todaySpent: days[now.getDate() - 1].amount, budgets, recent: daily ? expenseRows(daily, periodBounds({ quick: 'month' }, now)).slice(0, 5) : [] }
}
