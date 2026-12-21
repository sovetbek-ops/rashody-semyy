import { articlePlanBetween, goalBalance, localDate, total } from './finance.js'
import { obligationScheduleReady } from './payments.js'

// Форматирует точное целое число либо показывает неизвестную сумму.
export function formatMoney(value) {
  if (value === null) return '—'
  const sign = value < 0n ? '−' : ''
  return `${sign}${String(value < 0n ? -value : value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₸`
}

// Считает единые месячные показатели и распределение денег семьи.
export function calculateSummary(sources, now = new Date()) {
  const month = localDate(now).slice(0, 7)
  const daily = sources.daily.document
  const incomes = sources.incomes.document
  const obligations = sources.obligations.document
  const savings = sources.savings.document
  const expenses = daily?.expenses.filter((item) => item.date.startsWith(`${month}-`))
  const spent = expenses ? total(expenses) : null
  const first = new Date(now.getFullYear(), now.getMonth(), 1, 12)
  const last = new Date(now.getFullYear(), now.getMonth() + 1, 0, 12)
  const active = daily?.articles.filter((article) => !article.archived)
  const limitCount = active?.filter((article) => article.limit !== null).length
  const plan = daily ? daily.articles.reduce((sum, article) => sum + (articlePlanBetween(article, first, last) ?? 0n), 0n) : null
  const income = incomes ? total(incomes.records.filter((item) => item.date.startsWith(`${month}-`))) : null
  const paid = obligations ? total(obligations.payments.filter((item) => item.status === 'paid' && item.paidDate.startsWith(`${month}-`))) : null
  const reserved = obligations && obligationScheduleReady(obligations, localDate(now)) ? total(obligations.payments.filter((item) => item.status === 'unpaid')) : null
  const saved = savings ? savings.goals.reduce((sum, goal) => {
    const balance = goalBalance(goal)
    return sum + (balance > 0n ? balance : 0n)
  }, 0n) : null
  const unspent = plan === null || spent === null ? null : plan > spent ? plan - spent : 0n
  const allocated = [spent, unspent, paid, reserved, saved].includes(null) ? null : spent + unspent + paid + reserved + saved
  const available = income === null || allocated === null ? null : income - allocated
  return { spent, plan, limitCount, activeCount: active?.length, count: expenses?.length, remaining: limitCount > 0 && spent !== null ? plan - spent : null, income, paid, reserved, saved, unspent, allocated, available }
}
