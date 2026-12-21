import { useRef, useState } from 'react'
import IncomesView from './IncomesView.jsx'
import ObligationsView from './ObligationsView.jsx'
import PaymentFormDialog from './PaymentFormDialog.jsx'
import ObligationActionDialog from './ObligationActionDialog.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import { changeIncome, changeObligation, frequencies, obligationDates, obligationSnapshot, paymentErrors } from '../lib/payments.js'
import { updateSource } from '../lib/storage.js'
import { displayDate, localDate, total } from '../lib/finance.js'
import { formatMoney } from '../lib/summary.js'

const emptyIncome = { name: '', amount: '', date: '', dateEdited: false, comment: '' }
const emptyObligation = { name: '', amount: '', date: '', dateEdited: false, frequency: 'once' }

// Сохраняет черновики и управляет независимыми доходами и обязательными платежами.
function PaymentsWorkspace({ sectionId, incomes, obligations, now, summary, onNow, onSaved, onUnreadable }) {
  const [dialog, setDialog] = useState(null)
  const [incomeDraft, setIncomeDraft] = useState(emptyIncome)
  const [obligationDraft, setObligationDraft] = useState(emptyObligation)
  const [editing, setEditing] = useState({ id: null, snapshot: null })
  const [action, setAction] = useState(null)
  const [paidDraft, setPaidDraft] = useState({ date: '', edited: false })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)
  const returnFocus = useRef(null)
  const today = localDate(now)
  const income = { ...incomeDraft, date: incomeDraft.dateEdited ? incomeDraft.date : today }
  const obligation = { ...obligationDraft, date: obligationDraft.dateEdited ? obligationDraft.date : today }
  const paidDate = paidDraft.edited ? paidDraft.date : today
  const incomeConflict = !incomes ? 'Доходы недоступны. Обновите страницу.' : editing.id !== null && JSON.stringify(incomes.records.find((record) => record.id === editing.id)) !== editing.snapshot ? 'Доход изменён или удалён. Закройте окно и откройте запись заново.' : ''
  const obligationConflict = !obligations ? 'Платежи недоступны. Обновите страницу.' : !action ? '' : action.type === 'create' ? action.month !== today.slice(0, 7) ? 'Начался новый месяц. Вернитесь к форме и проверьте число платежей заново.' : '' : obligationSnapshot(obligations, action.ruleId, action.type === 'delete' ? null : action.id) !== action.snapshot ? 'Платёж изменён или появились новые повторения. Закройте подтверждение и откройте его заново.' : ''

  // Запоминает кнопку открытия и сбрасывает сообщения прежней попытки.
  function open(type) {
    if (pending.current) return false
    returnFocus.current = document.activeElement
    setDialog(type)
    setErrors({})
    setMessage('')
    setStatus('')
    onNow()
    return true
  }

  // Закрывает окно без потери незаписанных полей.
  function close() {
    if (!pending.current) setDialog(null)
  }

  // Ставит курсор в первое поле с подсказкой.
  function focusError(form) {
    requestAnimationFrame(() => form?.querySelector('[aria-invalid="true"]')?.focus())
  }

  // Открывает доход, сохраняя незавершённую правку той же версии записи.
  function openIncome(record = null) {
    if (!incomes || !open('income')) return
    if (record && (record.id !== editing.id || JSON.stringify(record) !== editing.snapshot)) setIncomeDraft({ ...record, amount: String(record.amount), dateEdited: true })
    else if (!record && editing.id !== null) setIncomeDraft(emptyIncome)
    setEditing({ id: record?.id ?? null, snapshot: record ? JSON.stringify(record) : null })
  }

  // Открывает подтверждение удаления только выбранного дохода.
  function deleteIncome(record) {
    if (!open('income-delete')) return
    setAction({ type: 'delete', id: record.id, snapshot: JSON.stringify(record), title: 'Удалить доход?', description: `${record.name} · ${formatMoney(BigInt(record.amount))} · ${displayDate(record.date)}. Восстановить доход нельзя.` })
  }

  // Выполняет одну запись и оставляет форму открытой при любой ошибке.
  async function commit(source, command, form) {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setMessage('')
    setStatus('')
    onNow()
    try {
      const next = await updateSource(source, (current) => {
        const fresh = command.draft && !command.draft.dateEdited && command.type !== 'create' ? { ...command, draft: { ...command.draft, date: localDate() } } : command
        return source === 'incomes' ? changeIncome(current, fresh) : changeObligation(current, fresh.type === 'pay' && !paidDraft.edited ? { ...fresh, date: localDate() } : fresh)
      })
      onSaved(source, next)
      setDialog(null)
      setStatus(source === 'incomes' ? command.type === 'delete' ? 'Доход удалён' : 'Доход сохранён' : command.type === 'create' ? 'Платежи созданы' : command.type === 'delete' ? 'Обязательство удалено' : command.type === 'pay' ? 'Платёж оплачен' : 'Оплата отменена')
      if (source === 'incomes' && command.type !== 'delete') {
        setIncomeDraft(emptyIncome)
        setEditing({ id: null, snapshot: null })
      }
      if (source === 'obligations' && command.type === 'create') setObligationDraft(emptyObligation)
    } catch (error) {
      if (error.currentDocument) onSaved(source, error.currentDocument)
      if (error.unreadable) onUnreadable(source, error.message)
      setMessage(error.message)
      setErrors(error.fields ?? {})
      focusError(form)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  // Проверяет доход перед сохранением с актуальной местной датой.
  function submitIncome(event) {
    event.preventDefault()
    if (pending.current || dialog !== 'income' || incomeConflict) return
    const draft = { ...incomeDraft, date: incomeDraft.dateEdited ? incomeDraft.date : localDate() }
    const nextErrors = paymentErrors(draft, true)
    setErrors(nextErrors)
    setMessage('')
    onNow()
    if (Object.keys(nextErrors).length) focusError(event.currentTarget)
    else void commit('incomes', { type: 'save', ...editing, draft }, event.currentTarget)
  }

  // Готовит предварительный список сроков и резерва без записи в хранилище.
  function previewObligation(event) {
    event.preventDefault()
    if (pending.current || dialog !== 'obligation' || !obligations) return
    const draft = { ...obligationDraft, date: obligationDraft.dateEdited ? obligationDraft.date : localDate() }
    const nextErrors = paymentErrors(draft)
    setErrors(nextErrors)
    setMessage('')
    onNow()
    if (Object.keys(nextErrors).length) { focusError(event.currentTarget); return }
    const dates = obligationDates(draft.date, draft.frequency)
    // Фиксирует показанную дату, чтобы подтверждение не меняло условия незаметно.
    setObligationDraft({ ...draft, dateEdited: true })
    setAction({ type: 'create', draft: { ...draft, dateEdited: true }, month: localDate().slice(0, 7), title: 'Создать платежи?', description: `${draft.name.trim()} · ${frequencies[draft.frequency]}. Сроки: ${displayDate(dates[0])}${dates.length > 1 ? ` — ${displayDate(dates.at(-1))}` : ''}. Платежей: ${dates.length}. Сумма для резерва: ${formatMoney(BigInt(draft.amount.replace(/\s/g, '')) * BigInt(dates.length))}.` })
    setDialog('obligation-preview')
  }

  // Запрашивает оплату, отмену оплаты или удаление правила и всех его платежей.
  function openObligationAction(payment, type) {
    if (!obligations || !open('obligation-action')) return
    const rule = obligations.rules.find((item) => item.id === payment.ruleId)
    const payments = obligations.payments.filter((item) => item.ruleId === rule.id)
    setPaidDraft({ date: '', edited: false })
    setAction({ type, id: payment.id, ruleId: rule.id, snapshot: obligationSnapshot(obligations, rule.id, type === 'delete' ? null : payment.id), title: type === 'delete' ? 'Удалить обязательство?' : type === 'pay' ? 'Оплатить платёж?' : 'Отменить оплату?', label: type === 'delete' ? 'Удалить' : type === 'pay' ? 'Оплатить' : 'Отменить оплату', description: type === 'delete' ? `${rule.name} · ${frequencies[rule.frequency]}. Платежей: ${payments.length}. Не оплачено: ${formatMoney(total(payments.filter((item) => item.status === 'unpaid')))}. Оплачено: ${formatMoney(total(payments.filter((item) => item.status === 'paid')))}. Все платежи и правило будут удалены без восстановления. Новых повторений не будет. Это исправление учёта, а не возврат денег.` : `${rule.name} · ${formatMoney(BigInt(payment.amount))} · срок ${displayDate(payment.date)}.${type === 'pay' ? ' Оплата учтётся в деньгах семьи. Добавлять её в траты не нужно.' : ` Оплачен ${displayDate(payment.paidDate)}. Сумма вернётся в резерв и уйдёт из оплат месяца фактической оплаты.`}` })
  }

  // Отправляет подтверждённое действие с фактической местной датой оплаты.
  function submitAction(event) {
    event.preventDefault()
    if (pending.current || dialog !== 'obligation-action' || obligationConflict) return
    void commit('obligations', { ...action, date: paidDraft.edited ? paidDraft.date : localDate() }, event.currentTarget)
  }

  return <div hidden={!['incomes', 'obligations'].includes(sectionId)}>
    {!globalThis.navigator?.locks?.request && <p className="mb-4 text-body-small text-muted-foreground">Для надёжного сохранения вводите данные только в одной вкладке.</p>}
    <p role="status" className="mb-4 text-primary empty:hidden wrap-anywhere">{status}</p>
    {!dialog && message && <p role="alert" className="mb-4 text-destructive wrap-anywhere">{message}</p>}
    <div hidden={sectionId !== 'incomes'}><IncomesView incomes={incomes} now={now} summary={summary} busy={busy} onAdd={() => openIncome()} onEdit={openIncome} onDelete={deleteIncome} onNow={onNow} /></div>
    <div hidden={sectionId !== 'obligations'}><ObligationsView obligations={obligations} now={now} summary={summary} busy={busy} onAdd={() => open('obligation')} onAction={openObligationAction} onNow={onNow} /></div>
    <PaymentFormDialog open={dialog === 'income'} income editing={editing.id !== null} draft={income} onChange={setIncomeDraft} onSubmit={submitIncome} onClose={close} errors={errors} message={message} conflict={incomeConflict} busy={busy} returnFocus={returnFocus} />
    <PaymentFormDialog open={dialog === 'obligation'} draft={obligation} onChange={setObligationDraft} onSubmit={previewObligation} onClose={close} errors={errors} message={message} conflict={!obligations ? obligationConflict : ''} busy={busy} returnFocus={returnFocus} />
    <ConfirmDialog open={dialog === 'income-delete'} title={action?.title ?? ''} description={action?.description ?? ''} label="Удалить" onClose={close} onConfirm={() => { if (dialog === 'income-delete') void commit('incomes', action) }} busy={busy} returnFocus={returnFocus} message={message} conflict={!incomes ? 'Доходы недоступны.' : dialog === 'income-delete' && JSON.stringify(incomes.records.find((record) => record.id === action?.id)) !== action?.snapshot ? 'Доход изменён или удалён. Откройте подтверждение заново.' : ''} />
    <ConfirmDialog open={dialog === 'obligation-preview'} title={action?.title ?? ''} description={action?.description ?? ''} label="Создать платежи" onClose={() => { if (!pending.current) { setDialog('obligation'); setMessage('') } }} onConfirm={() => { if (dialog === 'obligation-preview' && !obligationConflict) void commit('obligations', action) }} busy={busy} returnFocus={returnFocus} message={message} conflict={obligationConflict} />
    <ObligationActionDialog open={dialog === 'obligation-action'} action={action} date={paidDate} onDate={(date) => setPaidDraft({ date, edited: true })} today={today} onSubmit={submitAction} onClose={close} busy={busy} errors={errors} message={message} conflict={obligationConflict} returnFocus={returnFocus} />
  </div>
}

export default PaymentsWorkspace
