import { useRef } from 'react'
import { Button } from './ui/button.jsx'
import { Input } from './ui/input.jsx'
import FinanceDialog from './FinanceDialog.jsx'
import FormField from './FormField.jsx'
import MoneyInput from './MoneyInput.jsx'
import { displayDate, validDate } from '../lib/finance.js'

// Показывает управляемую форму траты с активными статьями и местной датой.
function ExpenseDialog({ open, draft, onChange, articles, onSubmit, onClose, onCreateArticle, errors, message, busy, returnFocus, readable }) {
  const amount = useRef(null)
  return (
    <FinanceDialog open={open} onClose={onClose} title="Добавить трату" description="Запишите сумму, статью и дату расхода." initialFocus={amount} returnFocus={returnFocus} busy={busy}>
      <form onSubmit={onSubmit} noValidate className="grid min-w-0 gap-4">
        <fieldset disabled={busy} className="grid min-w-0 gap-4">
          <FormField id="expense-amount" label="Сумма, ₸" error={errors.amount}><MoneyInput ref={amount} value={draft.amount} onValueChange={(amount) => onChange({ ...draft, amount })} required /></FormField>
          <FormField id="expense-category" label="Статья" error={errors.category} hint={!readable ? 'Статьи недоступны. Обновите страницу.' : !articles.length ? 'Сначала создайте статью в бюджете.' : undefined}><select value={draft.category} onChange={(event) => onChange({ ...draft, category: event.target.value })} disabled={!articles.length || !readable} required className="min-h-12 w-full min-w-0 rounded-lg border border-input bg-background px-4 py-2 text-body"><option value="">Выберите статью</option>{articles.map((article) => <option key={article.id} value={article.id}>{article.name}</option>)}</select></FormField>
          {readable && !articles.length && <Button type="button" variant="outline" onClick={onCreateArticle} className="min-h-12 px-4">Создать статью</Button>}
          <FormField id="expense-date" label="Дата" error={errors.date} hint={validDate(draft.date) ? displayDate(draft.date) : ''}><Input type="date" value={draft.date} onChange={(event) => onChange({ ...draft, date: event.target.value, dateEdited: true })} required className="min-h-12" /></FormField>
          <FormField id="expense-comment" label="Комментарий (необязательно)" error={errors.comment} hint={`${draft.comment.length} / 200`}><Input type="text" maxLength={200} value={draft.comment} onChange={(event) => onChange({ ...draft, comment: event.target.value })} className="min-h-12" /></FormField>
        </fieldset>
        {message && <p role="alert" className="text-body-small text-destructive wrap-anywhere">{message}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" disabled={busy} onClick={onClose} className="min-h-12 px-4">Отмена</Button>
          <Button type="submit" disabled={busy || !readable || !articles.length} className="min-h-12 px-4">{busy ? 'Сохранение…' : 'Добавить'}</Button>
        </div>
      </form>
    </FinanceDialog>
  )
}

export default ExpenseDialog
