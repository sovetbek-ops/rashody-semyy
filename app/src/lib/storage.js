import { localDate, validExpense, validLimits, validateDaily, validateIncomes, validateObligations, validateSavings } from './finance.js'
import { obligationScheduleReady, synchronizeObligations } from './payments.js'

export const storageKeys = {
  daily: 'family-daily-budgets-v1',
  incomes: 'family-incomes-v1',
  obligations: 'family-obligations-v1',
  savings: 'family-savings-v1',
}

const sources = {
  daily: { empty: { version: 1, articles: [], expenses: [], legacyBudgets: {} }, validate: validateDaily, label: 'статьи и траты' },
  incomes: { empty: { version: 1, records: [] }, validate: validateIncomes, label: 'доходы' },
  obligations: { empty: { version: 1, rules: [], payments: [] }, validate: validateObligations, label: 'обязательные платежи' },
  savings: { empty: { version: 1, goals: [] }, validate: validateSavings, label: 'накопления' },
}

// Переносит оба прежних документа одной записью, оставляя оригиналы на месте.
function migrateDaily(storage) {
  const current = storage.getItem(storageKeys.daily)
  if (current !== null) return validateDaily(JSON.parse(current))
  const expenseRaw = storage.getItem('family-expenses-v1')
  const budgetRaw = storage.getItem('family-budgets-v1')
  if (expenseRaw === null && budgetRaw === null) return sources.daily.empty
  const expenses = expenseRaw === null ? [] : JSON.parse(expenseRaw)
  const budgets = budgetRaw === null ? {} : JSON.parse(budgetRaw)
  if (!Array.isArray(expenses) || !expenses.every((item) => validExpense(item) && item.category.trim()) || !validLimits(budgets)) {
    throw new Error('Invalid legacy documents')
  }
  const names = new Set(expenses.map((item) => item.category))
  Object.values(budgets).forEach((limits) => Object.keys(limits).forEach((name) => names.add(name)))
  const month = localDate().slice(0, 7)
  const articles = [...names].map((name, index) => ({
    id: `imported-${index + 1}`, name, period: 'month', archived: false,
    limit: Object.hasOwn(budgets[month] || {}, name) ? budgets[month][name] : null,
  }))
  const ids = new Map(articles.map((article) => [article.name, article.id]))
  const next = validateDaily({ version: 1, articles, expenses: expenses.map((item) => ({ ...item, category: ids.get(item.category) })), legacyBudgets: budgets })
  storage.setItem(storageKeys.daily, JSON.stringify(next))
  return next
}

// Читает источники независимо; миграция перечитывает данные внутри общей очереди.
export async function readFinance(storage, locks = navigator.locks) {
  const entries = await Promise.all(Object.entries(sources).map(async ([name, source]) => {
    try {
      const availableStorage = storage ?? window.localStorage
      let document
      if (name === 'daily') {
        const migrate = () => migrateDaily(availableStorage)
        document = locks?.request ? await locks.request(storageKeys.daily, migrate) : migrate()
      } else if (name === 'obligations') {
        document = await updateSource(name, (current) => synchronizeObligations(current), availableStorage, locks)
      } else {
        const raw = availableStorage.getItem(storageKeys[name])
        document = source.validate(raw === null ? source.empty : JSON.parse(raw))
      }
      return [name, { document, error: '' }]
    } catch {
      return [name, { document: null, error: name === 'obligations' ? 'Не удалось прочитать платежи или сохранить новые повторения. Резерв неизвестен. Исходные данные сохранены. Попробуйте обновить страницу.' : `Не удалось прочитать или перенести ${source.label}. Исходные данные сохранены. Попробуйте обновить страницу.` }]
    }
  }))
  return Object.fromEntries(entries)
}

// Перечитывает независимый источник в общей со старой страницей очереди и сохраняет целиком.
export async function updateSource(name, change, storage, locks = navigator.locks) {
  const source = sources[name]
  // Не заменяет непрочитанный документ и не сообщает об успехе при отказе записи.
  function commit() {
    let availableStorage
    let current
    try {
      availableStorage = storage ?? window.localStorage
      const raw = availableStorage.getItem(storageKeys[name])
      current = source.validate(raw === null ? source.empty : JSON.parse(raw))
    } catch {
      const error = new Error(`Не удалось прочитать ${source.label}. Исходные данные сохранены. Обновите страницу.`)
      error.unreadable = true
      throw error
    }
    let next
    try {
      next = source.validate(change(current))
    } catch (error) {
      error.currentDocument = current
      throw error
    }
    try {
      if (JSON.stringify(next) !== JSON.stringify(current)) availableStorage.setItem(storageKeys[name], JSON.stringify(next))
    } catch {
      const error = new Error('Не удалось сохранить изменения. Введённые поля оставлены. Попробуйте снова.')
      error.unreadable = name === 'obligations' && !obligationScheduleReady(current)
      throw error
    }
    return next
  }
  return locks?.request ? locks.request(storageKeys[name], commit) : commit()
}

// Создаёт состояние ожидания, не выдавая непрочитанные суммы за ноль.
export function pendingFinance() {
  return Object.fromEntries(Object.keys(sources).map((name) => [name, { document: null, error: '' }]))
}

// Перечитывает и изменяет общий документ внутри той же очереди, что и старая страница.
export async function updateDaily(change, storage, locks = navigator.locks) {
  // Сохраняет проверенный результат одной записью, не меняя исходный документ.
  function commit() {
    let availableStorage
    let current
    try {
      availableStorage = storage ?? window.localStorage
      current = migrateDaily(availableStorage)
    } catch {
      const error = new Error('Не удалось прочитать статьи и траты. Исходные данные сохранены. Обновите страницу.')
      error.unreadable = true
      throw error
    }
    let next
    try {
      next = validateDaily(change(current))
    } catch (error) {
      error.currentDocument = current
      throw error
    }
    try {
      availableStorage.setItem(storageKeys.daily, JSON.stringify(next))
    } catch {
      throw new Error('Не удалось сохранить изменения. Введённые поля оставлены. Попробуйте снова.')
    }
    return next
  }
  return locks?.request ? locks.request(storageKeys.daily, commit) : commit()
}
