import { articleDayPlan, articlePlanBetween, displayDate, localDate, total, validDate } from './finance.js'

export const amountHint = 'Введите положительную целую сумму до 9 007 199 254 740 991 ₸.'

// Читает целую сумму, оставляя неверный ввод ошибкой, а не другой суммой.
export function parseAmount(value) {
  const normalized = value.trim().replace(/[ \u00a0\u202f]/g, '')
  const amount = Number(normalized)
  if (!/^\d+$/.test(normalized) || Number.isNaN(amount) || !Number.isSafeInteger(amount) || amount <= 0) return null
  return amount
}

// Проверяет название статьи с учётом архива и ограничения в символах.
export function articleErrors(daily, draft, id = null) {
  const name = draft.name.trim()
  const errors = {}
  if (!name || Array.from(name).length > 100) errors.name = 'Введите название от 1 до 100 символов.'
  else if (daily.articles.some((article) => article.id !== id && article.name.trim().toLocaleLowerCase('ru-RU') === name.toLocaleLowerCase('ru-RU'))) errors.name = 'Такая статья уже есть. Выберите другое название или восстановите статью из архива.'
  if (parseAmount(draft.amount) === null) errors.amount = amountHint
  if (!['month', 'week'].includes(draft.period)) errors.period = 'Выберите месяц или неделю.'
  return errors
}

// Проверяет трату и доступность выбранной статьи.
export function expenseErrors(daily, draft) {
  const errors = {}
  if (parseAmount(draft.amount) === null) errors.amount = amountHint
  if (!daily.articles.some((article) => article.id === draft.category && !article.archived)) errors.category = 'Выберите активную статью. Если статей нет, создайте её в бюджете.'
  if (!validDate(draft.date)) errors.date = 'Укажите корректную дату.'
  if (draft.comment.length > 200) errors.comment = 'Комментарий — не больше 200 символов.'
  return errors
}

// Передаёт полевые ошибки обработчику формы без изменения данных.
function rejectFields(errors) {
  if (Object.keys(errors).length) {
    const error = new Error('Проверьте поля формы.')
    error.fields = errors
    throw error
  }
}

// Создаёт идентификатор, не пересекающийся с уже сохранёнными записями.
function uniqueId(records) {
  let id
  do { id = crypto.randomUUID() } while (records.some((record) => record.id === id))
  return id
}

// Проверяет свежие данные и строит новый документ для одного действия пользователя.
export function applyDailyChange(daily, command) {
  if (command.type === 'expense-add') {
    rejectFields(expenseErrors(daily, command.draft))
    const expense = { id: uniqueId(daily.expenses), amount: parseAmount(command.draft.amount), category: command.draft.category, date: command.draft.date, comment: command.draft.comment.trim() }
    return { ...daily, expenses: [expense, ...daily.expenses] }
  }
  if (command.type === 'expense-delete') {
    if (JSON.stringify(daily) !== command.snapshot || !daily.expenses[command.index]) throw new Error('Список изменился. Отмените удаление и выберите трату заново.')
    return { ...daily, expenses: daily.expenses.filter((_, index) => index !== command.index) }
  }
  const article = daily.articles.find((item) => item.id === command.id)
  if (command.id !== null && (!article || JSON.stringify(article) !== command.snapshot)) throw new Error('Статья изменена или удалена в другой вкладке. Отмените действие и откройте статью заново.')
  if (command.type === 'article-save') {
    rejectFields(articleErrors(daily, command.draft, command.id))
    const values = { name: command.draft.name.trim(), limit: parseAmount(command.draft.amount), period: command.draft.period }
    const articles = article ? daily.articles.map((item) => item.id === article.id ? { ...item, ...values } : item) : [...daily.articles, { id: uniqueId(daily.articles), ...values, archived: false }]
    return { ...daily, articles }
  }
  if (!article) throw new Error('Статья недоступна. Откройте бюджет заново.')
  if (command.type === 'article-delete') {
    if (daily.expenses.some((item) => item.category === article.id)) throw new Error('У статьи есть траты. Вместо удаления используйте «В архив».')
    return { ...daily, articles: daily.articles.filter((item) => item.id !== article.id) }
  }
  if (['article-archive', 'article-restore'].includes(command.type)) {
    return { ...daily, articles: daily.articles.map((item) => item.id === article.id ? { ...item, archived: command.type === 'article-archive' } : item) }
  }
  throw new Error('Неизвестное действие. Обновите страницу.')
}

// Возвращает включительные границы быстрого периода по местной дате.
export function periodBounds(period, now = new Date()) {
  if (!period.quick) return period
  if (period.quick === 'all') return { start: '', end: '' }
  const first = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)
  let end = localDate(now)
  if (period.quick === 'month') {
    first.setDate(1)
    end = localDate(new Date(now.getFullYear(), now.getMonth() + 1, 0, 12))
  } else first.setDate(first.getDate() - Number(period.quick) + 1)
  return { start: localDate(first), end }
}

// Сообщает о неверной дате или обратном диапазоне фильтра.
export function periodError(bounds) {
  return bounds.badStart || bounds.badEnd || (bounds.start && !validDate(bounds.start)) || (bounds.end && !validDate(bounds.end)) || (bounds.start && bounds.end && bounds.start > bounds.end) ? 'Проверьте период: дата «С» должна быть не позже даты «По».' : ''
}

// Выбирает записи с их исходными позициями и стабильными ключами для старых данных.
export function expenseRows(daily, bounds) {
  const occurrences = new Map()
  return daily.expenses.map((expense, index) => {
    const signature = JSON.stringify(expense)
    const occurrence = occurrences.get(signature) ?? 0
    occurrences.set(signature, occurrence + 1)
    return { expense, index, key: `${signature}:${occurrence}` }
  }).filter(({ expense }) => (!bounds.start || expense.date >= bounds.start) && (!bounds.end || expense.date <= bounds.end))
}

// Рассчитывает календарные границы месяца и недели с понедельника.
export function budgetCalendar(now) {
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 12)
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 12)
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)
  weekStart.setDate(weekStart.getDate() - (weekStart.getDay() + 6) % 7)
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekEnd.getDate() + 6)
  return { monthStart, monthEnd, weekStart, weekEnd }
}

// Рассчитывает траты, остатки и дневные планы отдельной статьи.
export function articleBudget(article, daily, now) {
  const calendar = budgetCalendar(now)
  const weekly = article.period === 'week'
  const start = localDate(weekly ? calendar.weekStart : calendar.monthStart)
  const end = localDate(weekly ? calendar.weekEnd : calendar.monthEnd)
  const weekStart = weekly || calendar.weekStart >= calendar.monthStart ? calendar.weekStart : calendar.monthStart
  const weekEnd = weekly || calendar.weekEnd <= calendar.monthEnd ? calendar.weekEnd : calendar.monthEnd
  const spent = total(daily.expenses.filter((item) => item.category === article.id && item.date >= start && item.date <= end))
  const limit = article.archived || article.limit === null ? null : BigInt(article.limit)
  return { period: `${weekly ? 'Неделя' : 'Месяц'} · ${displayDate(start)}–${displayDate(end)}`, limit, spent, remaining: limit === null ? null : limit - spent, dayPlan: articleDayPlan(article, now), weekPlan: articlePlanBetween(article, weekStart, weekEnd), weekLabel: `${displayDate(localDate(weekStart))}–${displayDate(localDate(weekEnd))}` }
}
