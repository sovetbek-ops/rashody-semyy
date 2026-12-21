import { useRef } from 'react'
import FinanceDialog from './FinanceDialog.jsx'
import FormField from './FormField.jsx'
import MoneyInput from './MoneyInput.jsx'
import { Input } from './ui/input.jsx'
import { Button } from './ui/button.jsx'
import { displayDate, validDate } from '../lib/finance.js'
import { formatMoney } from '../lib/summary.js'

// Показывает создание или правку цели, оставляя накопленный баланс только для чтения.
function GoalFormDialog({ open, editing, draft, onChange, balance, errors, message, conflict, busy, onSubmit, onClose, returnFocus }) {
  const name = useRef(null)
  return <FinanceDialog open={open} onClose={onClose} title={editing ? 'Изменить цель' : 'Новая цель'} description="Задайте сумму и желаемую дату. Деньги и история сохраняются в этом браузере." initialFocus={name} returnFocus={returnFocus} busy={busy}>
    <form onSubmit={onSubmit} noValidate className="grid min-w-0 gap-4">
      <fieldset disabled={busy} className="grid min-w-0 gap-4">
        <FormField id="goal-name" label="Название" error={errors.name}><Input ref={name} type="text" value={draft.name} onChange={(event) => onChange({ ...draft, name: event.target.value })} required className="min-h-12" /></FormField>
        <FormField id="goal-description" label="Описание (необязательно)" error={errors.description} hint={`${Array.from(draft.description).length} / 1 000`}><textarea value={draft.description} onChange={(event) => onChange({ ...draft, description: event.target.value })} rows={3} className="min-h-24 w-full min-w-0 resize-y rounded-lg border border-input bg-background px-4 py-2 text-body" /></FormField>
        <FormField id="goal-target" label="Целевая сумма, ₸" error={errors.target}><MoneyInput value={draft.target} onValueChange={(target) => onChange({ ...draft, target })} required /></FormField>
        {editing ? <div className="rounded-md bg-muted p-4"><p className="font-bold wrap-anywhere">Накоплено: {formatMoney(balance)}</p><p className="mt-2 text-body-small text-muted-foreground">Изменяйте через пополнение или снятие</p></div> : <FormField id="goal-initial" label="Уже накоплено, ₸" error={errors.initial}><MoneyInput value={draft.initial} onValueChange={(initial) => onChange({ ...draft, initial })} required /></FormField>}
        <FormField id="goal-date" label="Желаемая дата" error={errors.date} hint={validDate(draft.date) ? displayDate(draft.date) : ''}><Input type="date" value={draft.date} onChange={(event) => onChange({ ...draft, date: event.target.value })} required className="min-h-12" /></FormField>
      </fieldset>
      {(conflict || message) && <p role="alert" className="text-destructive wrap-anywhere">{conflict || message}</p>}
      <div className="flex flex-wrap justify-end gap-2"><Button type="button" variant="outline" disabled={busy} onClick={onClose} className="min-h-12 px-4">Отмена</Button><Button type="submit" disabled={busy || Boolean(conflict)} className="min-h-12 px-4">{busy ? 'Сохранение…' : editing ? 'Сохранить' : 'Создать'}</Button></div>
    </form>
  </FinanceDialog>
}

export default GoalFormDialog
