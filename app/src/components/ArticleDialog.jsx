import { useRef } from 'react'
import { Button } from './ui/button.jsx'
import { Input } from './ui/input.jsx'
import FinanceDialog from './FinanceDialog.jsx'
import FormField from './FormField.jsx'
import MoneyInput from './MoneyInput.jsx'

// Показывает создание или изменение статьи, сохраняя введённые значения.
function ArticleDialog({ open, draft, onChange, editing, onSubmit, onClose, errors, message, conflict, busy, returnFocus }) {
  const name = useRef(null)
  return (
    <FinanceDialog open={open} onClose={onClose} title={editing ? 'Изменить статью' : 'Создать статью'} description={editing ? 'Новые настройки пересчитают весь текущий период. Суммы и даты прежних трат сохранятся.' : 'Задайте название и повторяющийся лимит на месяц или неделю.'} initialFocus={name} returnFocus={returnFocus} busy={busy}>
      <form onSubmit={onSubmit} noValidate className="grid min-w-0 gap-4">
        <fieldset disabled={busy} className="grid min-w-0 gap-4">
          <FormField id="article-name" label="Название" error={errors.name} hint="От 1 до 100 символов."><Input ref={name} type="text" value={draft.name} onChange={(event) => onChange({ ...draft, name: event.target.value })} className="min-h-12" required /></FormField>
          <FormField id="article-amount" label="Лимит, ₸" error={errors.amount}><MoneyInput value={draft.amount} onValueChange={(amount) => onChange({ ...draft, amount })} required /></FormField>
          <FormField id="article-period" label="Период" error={errors.period}><select value={draft.period} onChange={(event) => onChange({ ...draft, period: event.target.value })} className="min-h-12 w-full min-w-0 rounded-lg border border-input bg-background px-4 py-2 text-body"><option value="month">Месяц</option><option value="week">Неделя</option></select></FormField>
        </fieldset>
        {(conflict || message) && <p role="alert" className="text-body-small text-destructive wrap-anywhere">{conflict || message}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" disabled={busy} onClick={onClose} className="min-h-12 px-4">Отмена</Button>
          <Button type="submit" disabled={busy || Boolean(conflict)} className="min-h-12 px-4">{busy ? 'Сохранение…' : 'Сохранить'}</Button>
        </div>
      </form>
    </FinanceDialog>
  )
}

export default ArticleDialog
