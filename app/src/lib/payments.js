import { localDate, validDate } from './finance.js'
import { amountHint, parseAmount } from './daily.js'

export const frequencies = { once: 'Один раз', monthly: 'Каждый месяц', quarterly: 'Каждые 3 месяца', yearly: 'Каждый год' }

// Проверяет общие поля дохода или обязательства, не изменяя введённое.
export function paymentErrors(draft, income = false) {
  const errors = {}
  const name = draft.name.trim()
  if (!name || Array.from(name).length > 100) errors.name = 'Введите название от 1 до 100 символов.'
  if (parseAmount(draft.amount) === null) errors.amount = amountHint
  if (!validDate(draft.date)) errors.date = 'Укажите корректную дату.'
  if (income && Array.from(draft.comment.trim()).length > 1000) errors.comment = 'Комментарий — не больше 1 000 символов.'
  if (!income && !Object.hasOwn(frequencies, draft.frequency)) errors.frequency = 'Выберите периодичность.'
  return errors
}

// Передаёт ошибки полей форме и останавливает запись.
function requireFields(errors) {
  if (!Object.keys(errors).length) return
  const error = new Error('Проверьте поля формы.')
  error.fields = errors
  throw error
}

// Создаёт свободный идентификатор среди правил и записей.
function createId(records) {
  let id
  do { id = crypto.randomUUID() } while (records.some((record) => record.id === id))
  return id
}

// Добавляет, изменяет или удаляет доход после проверки свежей записи.
export function changeIncome(current, command) {
  const record = current.records.find((item) => item.id === command.id)
  if (command.id !== null && (!record || JSON.stringify(record) !== command.snapshot)) throw new Error('Доход изменён или удалён. Закройте окно и откройте запись заново.')
  if (command.type === 'delete') return { ...current, records: current.records.filter((item) => item.id !== command.id) }
  requireFields(paymentErrors(command.draft, true))
  const values = { name: command.draft.name.trim(), amount: parseAmount(command.draft.amount), date: command.draft.date, comment: command.draft.comment.trim() }
  return { ...current, records: record ? current.records.map((item) => item.id === command.id ? { ...item, ...values } : item) : [{ id: createId(current.records), ...values }, ...current.records] }
}

// Вычисляет сроки от исходного дня до конца местного месяца, включая будущий первый платёж.
export function obligationDates(date, frequency, today = localDate()) {
  if (!validDate(date) || !validDate(today) || !Object.hasOwn(frequencies, frequency)) throw new Error('Проверьте дату и периодичность.')
  const dates = [date]
  if (frequency === 'once') return dates
  const interval = { monthly: 1, quarterly: 3, yearly: 12 }[frequency]
  const [year, month, day] = date.split('-').map(Number)
  const [currentYear, currentMonth] = today.split('-').map(Number)
  const lastMonth = currentYear * 12 + currentMonth - 1
  for (let target = year * 12 + month - 1 + interval; target <= lastMonth; target += interval) {
    const targetYear = Math.floor(target / 12)
    const targetMonth = target % 12 + 1
    const leap = targetYear % 4 === 0 && (targetYear % 100 !== 0 || targetYear % 400 === 0)
    const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    dates.push(`${String(targetYear).padStart(4, '0')}-${String(targetMonth).padStart(2, '0')}-${String(Math.min(day, days[targetMonth - 1])).padStart(2, '0')}`)
  }
  return dates
}

// Добавляет пропущенные сроки, учитывая уже оплаченные платежи и возврат часов назад.
export function synchronizeObligations(current, today = localDate()) {
  const occurrences = new Set(current.payments.map((payment) => `${payment.ruleId}:${payment.date}`))
  const records = [...current.rules, ...current.payments]
  const added = []
  current.rules.forEach((rule) => {
    obligationDates(rule.date, rule.frequency, today).forEach((date) => {
      if (occurrences.has(`${rule.id}:${date}`)) return
      const payment = { id: createId(records), ruleId: rule.id, amount: rule.amount, date, status: 'unpaid', paidDate: null }
      records.push(payment)
      added.push(payment)
      occurrences.add(`${rule.id}:${date}`)
    })
  })
  return added.length ? { ...current, payments: [...current.payments, ...added] } : current
}

// Фиксирует правило и его платежи для удаления либо выбранную оплату для изменения статуса.
export function obligationSnapshot(current, ruleId, paymentId = null) {
  return JSON.stringify([current.rules.find((rule) => rule.id === ruleId), paymentId === null ? current.payments.filter((payment) => payment.ruleId === ruleId) : current.payments.find((payment) => payment.id === paymentId)])
}

// Проверяет полноту расписания без создания временных платежей.
export function obligationScheduleReady(current, today = localDate()) {
  const occurrences = new Set(current.payments.map((payment) => `${payment.ruleId}:${payment.date}`))
  return current.rules.every((rule) => obligationDates(rule.date, rule.frequency, today).every((date) => occurrences.has(`${rule.id}:${date}`)))
}

// Атомарно создаёт обязательство, меняет оплату или удаляет все его повторения.
export function changeObligation(current, command, today = localDate()) {
  const updated = synchronizeObligations(current, today)
  if (command.type === 'create') {
    requireFields(paymentErrors(command.draft))
    if (command.month !== today.slice(0, 7)) throw new Error('Начался новый месяц. Вернитесь к форме и проверьте число платежей заново.')
    const rule = { id: createId([...updated.rules, ...updated.payments]), name: command.draft.name.trim(), amount: parseAmount(command.draft.amount), date: command.draft.date, frequency: command.draft.frequency }
    return synchronizeObligations({ ...updated, rules: [...updated.rules, rule] }, today)
  }
  const paymentId = command.type === 'delete' ? null : command.id
  if (!updated.rules.some((rule) => rule.id === command.ruleId) || obligationSnapshot(updated, command.ruleId, paymentId) !== command.snapshot) throw new Error('Платёж изменён или появились новые повторения. Закройте подтверждение и откройте его заново.')
  if (command.type === 'delete') return { ...updated, rules: updated.rules.filter((rule) => rule.id !== command.ruleId), payments: updated.payments.filter((payment) => payment.ruleId !== command.ruleId) }
  const payment = updated.payments.find((item) => item.id === command.id && item.ruleId === command.ruleId)
  if (!payment || (command.type === 'pay' ? payment.status !== 'unpaid' : command.type !== 'unpay' || payment.status !== 'paid')) throw new Error('Статус платежа изменился. Откройте запись заново.')
  if (command.type === 'pay') requireFields(!validDate(command.date) || command.date > today ? { date: 'Укажите существующую дату не позже сегодняшней.' } : {})
  return { ...updated, payments: updated.payments.map((item) => item.id === command.id ? { ...item, status: command.type === 'pay' ? 'paid' : 'unpaid', paidDate: command.type === 'pay' ? command.date : null } : item) }
}
