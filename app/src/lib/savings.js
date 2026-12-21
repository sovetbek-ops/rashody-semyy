import { goalBalance, localDate, validDate } from './finance.js'
import { amountHint, parseAmount } from './daily.js'

// Читает начальную сумму, разрешая явный ноль и отклоняя пустое поле.
export function parseInitialAmount(value) {
  const normalized = value.trim().replace(/[ \u00a0\u202f]/g, '')
  return /^0+$/.test(normalized) ? 0 : parseAmount(value)
}

// Проверяет поля цели без обрезания длинного текста и неверных сумм.
export function goalErrors(draft, creating = true) {
  const errors = {}
  const name = draft.name.trim()
  if (!name || Array.from(name).length > 100) errors.name = 'Введите название от 1 до 100 символов.'
  if (Array.from(draft.description.trim()).length > 1000) errors.description = 'Описание — не больше 1 000 символов.'
  if (parseAmount(draft.target) === null) errors.target = amountHint
  if (creating && parseInitialAmount(draft.initial) === null) errors.initial = 'Введите целую сумму от 0 до 9 007 199 254 740 991 ₸.'
  if (!validDate(draft.date)) errors.date = 'Укажите корректную желаемую дату.'
  return errors
}

// Передаёт подсказки полям формы и останавливает изменение документа.
function requireFields(errors) {
  if (!Object.keys(errors).length) return
  const error = new Error('Проверьте поля формы.')
  error.fields = errors
  throw error
}

// Создаёт идентификатор, общий для всех целей и операций документа.
function savingsId(saved, reserved = []) {
  const ids = new Set([...saved.goals.flatMap((goal) => [goal.id, ...goal.operations.map((operation) => operation.id)]), ...reserved])
  let id
  do { id = crypto.randomUUID() } while (ids.has(id))
  return id
}

// Строит новый документ накоплений, проверяя свежую цель и согласие на конкретное снятие.
export function changeSavings(saved, command, today = localDate()) {
  if (command.type === 'create') {
    requireFields(goalErrors(command.draft))
    const initial = parseInitialAmount(command.draft.initial)
    const id = savingsId(saved)
    const operations = initial > 0 ? [{ id: savingsId(saved, [id]), type: 'initial', amount: initial, date: today }] : []
    const goal = { id, name: command.draft.name.trim(), description: command.draft.description.trim(), target: parseAmount(command.draft.target), date: command.draft.date, operations }
    return { ...saved, goals: [goal, ...saved.goals] }
  }
  const goal = saved.goals.find((item) => item.id === command.id)
  if (!goal) throw new Error('Цель удалена или недоступна. Закройте окно и выберите другую цель.')
  if (['edit', 'delete'].includes(command.type) && JSON.stringify(goal) !== command.snapshot) throw new Error('Цель изменилась в другой вкладке. Закройте окно и откройте её заново. Введённые поля оставлены.')
  if (command.type === 'delete') return { ...saved, goals: saved.goals.filter((item) => item.id !== command.id) }
  if (command.type === 'edit') {
    requireFields(goalErrors(command.draft, false))
    return { ...saved, goals: saved.goals.map((item) => item.id === goal.id ? { ...item, name: command.draft.name.trim(), description: command.draft.description.trim(), target: parseAmount(command.draft.target), date: command.draft.date } : item) }
  }
  if (!['deposit', 'withdraw'].includes(command.type)) throw new Error('Неизвестное действие. Обновите страницу.')
  const amount = parseAmount(command.amount)
  requireFields(amount === null ? { amount: amountHint } : {})
  const balance = goalBalance(goal)
  const nextBalance = balance + (command.type === 'withdraw' ? -BigInt(amount) : BigInt(amount))
  const confirmation = command.confirmation
  if (command.type === 'withdraw' && confirmation && (confirmation.id !== goal.id || confirmation.amount !== amount || confirmation.snapshot !== JSON.stringify(goal))) throw new Error('Данные изменились. Проверьте новый остаток и нажмите «Снять» заново.')
  if (command.type === 'withdraw' && nextBalance < 0n && !confirmation) {
    const error = new Error('Накопления станут отрицательными. Проверьте сумму и остатки.')
    error.confirmation = { id: goal.id, amount, snapshot: JSON.stringify(goal) }
    throw error
  }
  const operation = { id: savingsId(saved), type: command.type, amount, date: today, ...(command.type === 'withdraw' ? { confirmedNegative: nextBalance < 0n } : {}) }
  return { ...saved, goals: saved.goals.map((item) => item.id === goal.id ? { ...item, operations: [...item.operations, operation] } : item) }
}

// Рассчитывает точные суммы и усечённый процент, ограниченный от нуля до ста.
export function goalProgress(goal, today = localDate()) {
  const balance = goalBalance(goal)
  const target = BigInt(goal.target)
  const achieved = balance >= target
  const tenths = balance <= 0n ? 0n : achieved ? 1000n : balance * 1000n / target
  const percent = `${tenths / 10n}${tenths % 10n ? `,${tenths % 10n}` : ''}%`
  return { balance, remaining: achieved ? 0n : target - balance, excess: achieved ? balance - target : 0n, percent, progress: Number(tenths) / 10, state: achieved ? 'Цель достигнута' : goal.date < today ? 'Срок прошёл' : 'Копим' }
}

// Добавляет остаток после каждой операции и возвращает историю от новых записей к старым.
export function goalHistory(goal) {
  let balance = 0n
  return goal.operations.map((operation) => {
    balance += operation.type === 'withdraw' ? -BigInt(operation.amount) : BigInt(operation.amount)
    return { ...operation, balance }
  }).reverse()
}
