import { useRef } from 'react'
import FinanceDialog from './FinanceDialog.jsx'
import FormField from './FormField.jsx'
import MoneyInput from './MoneyInput.jsx'
import { Input } from './ui/input.jsx'
import { Button } from './ui/button.jsx'
import { frequencies } from '../lib/payments.js'
import { displayDate, validDate } from '../lib/finance.js'

// Показывает управляемые поля дохода или нового обязательства.
function PaymentFormDialog({ open, income, editing, draft, onChange, onSubmit, onClose, errors, message, conflict, busy, returnFocus }) {
  const initial = useRef(null)
  const prefix = income ? 'income' : 'obligation'
  return (
    <FinanceDialog open={open} onClose={onClose} title={income ? editing ? 'Изменить доход' : 'Добавить доход' : 'Добавить обязательство'} description={income ? 'Укажите источник, сумму и дату поступления.' : 'Сначала проверьте сроки и резерв, затем подтвердите создание.'} initialFocus={initial} returnFocus={returnFocus} busy={busy}>
      <form onSubmit={onSubmit} noValidate className="grid min-w-0 gap-4">
        <fieldset disabled={busy} className="grid min-w-0 gap-4">
          <FormField id={`${prefix}-name`} label={income ? 'Источник' : 'Название'} error={errors.name}><Input ref={initial} type="text" value={draft.name} onChange={(event) => onChange({ ...draft, name: event.target.value })} required className="min-h-12" /></FormField>
          <FormField id={`${prefix}-amount`} label="Сумма, ₸" error={errors.amount}><MoneyInput value={draft.amount} onValueChange={(amount) => onChange({ ...draft, amount })} required /></FormField>
          <FormField id={`${prefix}-date`} label={income ? 'Дата' : 'Первый срок'} error={errors.date} hint={validDate(draft.date) ? displayDate(draft.date) : ''}><Input type="date" value={draft.date} onChange={(event) => onChange({ ...draft, date: event.target.value, dateEdited: true })} required className="min-h-12" /></FormField>
          {income ? <FormField id="income-comment" label="Комментарий (необязательно)" error={errors.comment} hint={`${Array.from(draft.comment).length} / 1 000`}><Input type="text" value={draft.comment} onChange={(event) => onChange({ ...draft, comment: event.target.value })} className="min-h-12" /></FormField> : <FormField id="obligation-frequency" label="Повторение" error={errors.frequency}><select value={draft.frequency} onChange={(event) => onChange({ ...draft, frequency: event.target.value })} className="min-h-12 w-full min-w-0 rounded-lg border border-input bg-background px-4 py-2 text-body">{Object.entries(frequencies).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></FormField>}
        </fieldset>
        {(conflict || message) && <p role="alert" className="text-destructive wrap-anywhere">{conflict || message}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" disabled={busy} onClick={onClose} className="min-h-12 px-4">Отмена</Button>
          <Button type="submit" disabled={busy || Boolean(conflict)} className="min-h-12 px-4">{busy ? 'Сохранение…' : income ? editing ? 'Сохранить' : 'Добавить' : 'Проверить платежи'}</Button>
        </div>
      </form>
    </FinanceDialog>
  )
}

export default PaymentFormDialog
