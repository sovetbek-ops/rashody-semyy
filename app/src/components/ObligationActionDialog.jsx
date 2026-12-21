import { useRef } from 'react'
import FinanceDialog from './FinanceDialog.jsx'
import FormField from './FormField.jsx'
import { Input } from './ui/input.jsx'
import { Button } from './ui/button.jsx'
import { displayDate, validDate } from '../lib/finance.js'

// Запрашивает согласие на оплату, отмену оплаты или удаление, начиная с отмены.
function ObligationActionDialog({ open, action, date, onDate, today, onSubmit, onClose, busy, errors, message, conflict, returnFocus }) {
  const cancel = useRef(null)
  return <FinanceDialog open={open} onClose={onClose} title={action?.title ?? 'Подтверждение'} description={action?.description ?? ''} initialFocus={cancel} returnFocus={returnFocus} busy={busy}>
    <form onSubmit={onSubmit} noValidate className="grid min-w-0 gap-4">
      {action?.type === 'pay' && <FormField id="obligation-paid-date" label="Фактическая дата оплаты" error={errors.date} hint={validDate(date) ? displayDate(date) : ''}><Input type="date" value={date} max={today} onChange={(event) => onDate(event.target.value)} disabled={busy} className="min-h-12" /></FormField>}
      {(conflict || message) && <p role="alert" className="text-destructive wrap-anywhere">{conflict || message}</p>}
      <div className="flex flex-wrap justify-end gap-2"><Button ref={cancel} type="button" variant="outline" disabled={busy} onClick={onClose} className="min-h-12 px-4">Отмена</Button><Button type="submit" variant={action?.type === 'delete' ? 'destructive' : 'default'} disabled={busy || Boolean(conflict)} className="min-h-12 max-w-full px-4 whitespace-normal">{busy ? 'Сохранение…' : action?.label}</Button></div>
    </form>
  </FinanceDialog>
}

export default ObligationActionDialog
