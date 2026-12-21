import { useEffect, useRef, useState } from 'react'
import SavingsView from './SavingsView.jsx'
import GoalFormDialog from './GoalFormDialog.jsx'
import GoalOperationDialog from './GoalOperationDialog.jsx'
import GoalHistoryDialog from './GoalHistoryDialog.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import { changeSavings, goalErrors } from '../lib/savings.js'
import { amountHint, parseAmount } from '../lib/daily.js'
import { goalBalance, localDate } from '../lib/finance.js'
import { formatMoney } from '../lib/summary.js'
import { updateSource } from '../lib/storage.js'

const emptyGoal = { name: '', description: '', target: '', initial: '0', date: '' }
const successMessages = { create: 'Цель создана', edit: 'Цель изменена', delete: 'Цель удалена', deposit: 'Пополнение сохранено', withdraw: 'Снятие сохранено' }

// Хранит черновики и согласия целей и выполняет изменения через общую очередь накоплений.
function SavingsWorkspace({ sectionId, savings, now, onNow, onSaved, onUnreadable }) {
  const [dialog, setDialog] = useState(null)
  const [draft, setDraft] = useState(emptyGoal)
  const [selection, setSelection] = useState({ id: null, snapshot: null })
  const [operationType, setOperationType] = useState('deposit')
  const [amount, setAmount] = useState('')
  const [confirmation, setConfirmation] = useState(null)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)
  const returnFocus = useRef(null)
  const goal = savings?.goals.find((item) => item.id === selection.id) ?? null
  const editing = selection.id !== null
  const conflict = !savings ? 'Накопления недоступны. Обновите страницу.' : editing && (!goal || JSON.stringify(goal) !== selection.snapshot) ? 'Цель изменена или удалена. Закройте окно и откройте её заново. Введённые поля оставлены.' : ''
  const balance = goal ? goalBalance(goal) : null
  const deletionDescription = goal ? `${goal.name} · Целевая сумма: ${formatMoney(BigInt(goal.target))} · Накоплено: ${formatMoney(balance)}. Восстановить цель и историю нельзя. ${balance > 0n ? `Свободный остаток семьи увеличится на ${formatMoney(balance)}, потому что цель перестанет учитываться в накоплениях.` : 'Свободный остаток семьи не изменится.'} Это удаление учёта, а не доход или снятие денег.` : 'Цель удалена или недоступна.'

  useEffect(() => {
    if (confirmation && (!goal || JSON.stringify(goal) !== confirmation.snapshot)) {
      setConfirmation(null)
      setMessage('Данные изменились. Проверьте новый остаток и нажмите «Снять» заново.')
    }
  }, [goal, confirmation])

  // Открывает окно и запоминает кнопку для возврата фокуса.
  function open(type) {
    if (pending.current || !savings) return false
    returnFocus.current = document.activeElement
    setDialog(type)
    setErrors({})
    setMessage('')
    setStatus('')
    setConfirmation(null)
    onNow()
    return true
  }

  // Закрывает окно по явной отмене и очищает его незаписанный ввод.
  function close() {
    if (pending.current) return
    setDialog(null)
    setDraft(emptyGoal)
    setAmount('')
    setConfirmation(null)
    setErrors({})
    setMessage('')
  }

  // Начинает новую цель с нулевой начальной суммой и пустой желаемой датой.
  function createGoal() {
    if (!open('goal')) return
    setSelection({ id: null, snapshot: null })
    setDraft(emptyGoal)
  }

  // Открывает действие только выбранной цели, сохраняя снимок для правки и удаления.
  function goalAction(item, type) {
    const nextDialog = { edit: 'goal', delete: 'delete', history: 'history', deposit: 'operation', withdraw: 'operation' }[type]
    if (!nextDialog || !open(nextDialog)) return
    setSelection({ id: item.id, snapshot: JSON.stringify(item) })
    if (type === 'edit') setDraft({ name: item.name, description: item.description, target: String(item.target), initial: '', date: item.date })
    if (['deposit', 'withdraw'].includes(type)) {
      setOperationType(type)
      setAmount('')
    }
  }

  // Переводит фокус в первое поле с подсказкой.
  function focusError(form) {
    requestAnimationFrame(() => form?.querySelector('[aria-invalid="true"]')?.focus())
  }

  // Перечитывает накопления под блокировкой и сохраняет целиком без ложного успеха.
  async function commit(command, form) {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setMessage('')
    setStatus('')
    onNow()
    try {
      const next = await updateSource('savings', (current) => changeSavings(current, command))
      onSaved('savings', next)
      setDialog(null)
      setDraft(emptyGoal)
      setAmount('')
      setConfirmation(null)
      setErrors({})
      setStatus(successMessages[command.type])
    } catch (error) {
      if (error.currentDocument) onSaved('savings', error.currentDocument)
      if (error.unreadable) onUnreadable('savings', error.message)
      setConfirmation(error.confirmation ?? null)
      setMessage(error.confirmation ? '' : error.message)
      setErrors(error.fields ?? {})
      focusError(form)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  // Проверяет создание или правку цели, сохраняя все поля при неверном вводе.
  function submitGoal(event) {
    event.preventDefault()
    if (pending.current || dialog !== 'goal' || conflict) return
    const nextErrors = goalErrors(draft, !editing)
    setErrors(nextErrors)
    setMessage('')
    onNow()
    if (Object.keys(nextErrors).length) focusError(event.currentTarget)
    else void commit({ type: editing ? 'edit' : 'create', ...selection, draft }, event.currentTarget)
  }

  // Проверяет сумму и запрашивает отдельное согласие, если свежий остаток станет отрицательным.
  function submitOperation(event) {
    event.preventDefault()
    if (pending.current || dialog !== 'operation' || confirmation || !goal) return
    const nextErrors = parseAmount(amount) === null ? { amount: amountHint } : {}
    setErrors(nextErrors)
    setMessage('')
    onNow()
    if (Object.keys(nextErrors).length) focusError(event.currentTarget)
    else void commit({ type: operationType, id: selection.id, amount }, event.currentTarget)
  }

  // Отменяет только согласие на минус, оставляя сумму для повторной проверки.
  function cancelConfirmation() {
    if (pending.current) return
    setConfirmation(null)
    setMessage('')
  }

  return <div hidden={sectionId !== 'savings'}>
    {!globalThis.navigator?.locks?.request && <p className="mb-4 text-body-small text-muted-foreground">Для надёжного сохранения вводите данные только в одной вкладке.</p>}
    <p role="status" className="mb-4 text-primary empty:hidden wrap-anywhere">{status}</p>
    {!dialog && message && <p role="alert" className="mb-4 text-destructive wrap-anywhere">{message}</p>}
    <SavingsView savings={savings} today={localDate(now)} busy={busy} onCreate={createGoal} onAction={goalAction} />
    <GoalFormDialog open={dialog === 'goal'} editing={editing} draft={draft} onChange={setDraft} balance={goal ? goalBalance(goal) : null} errors={errors} message={message} conflict={conflict} busy={busy} onSubmit={submitGoal} onClose={close} returnFocus={returnFocus} />
    <GoalOperationDialog open={dialog === 'operation'} goal={goal} type={operationType} amount={amount} onAmount={setAmount} confirmation={confirmation} onCancelConfirmation={cancelConfirmation} onConfirm={() => { if (dialog === 'operation' && confirmation) void commit({ type: 'withdraw', id: selection.id, amount, confirmation }) }} onSubmit={submitOperation} onClose={confirmation ? cancelConfirmation : close} errors={errors} message={message} busy={busy} returnFocus={returnFocus} />
    <GoalHistoryDialog open={dialog === 'history'} goal={goal} onClose={close} returnFocus={returnFocus} />
    <ConfirmDialog open={dialog === 'delete'} title="Удалить цель и всю её историю?" description={deletionDescription} label="Удалить цель" onConfirm={() => { if (dialog === 'delete' && !conflict) void commit({ type: 'delete', ...selection }) }} onClose={close} returnFocus={returnFocus} busy={busy} message={message} conflict={conflict} />
  </div>
}

export default SavingsWorkspace
