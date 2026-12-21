import { useRef } from 'react'
import FinanceDialog from './FinanceDialog.jsx'
import { Button } from './ui/button.jsx'

// Запрашивает подтверждение, сначала фокусируя безопасную отмену.
function ConfirmDialog({ open, title, description, label, onConfirm, onClose, returnFocus, busy, message, conflict }) {
  const cancel = useRef(null)
  return (
    <FinanceDialog open={open} onClose={onClose} title={title} description={description} initialFocus={cancel} returnFocus={returnFocus} busy={busy}>
      {(conflict || message) && <p role="alert" className="text-body-small text-destructive wrap-anywhere">{conflict || message}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <Button ref={cancel} type="button" variant="outline" disabled={busy} onClick={onClose} className="min-h-12 px-4">Отмена</Button>
        <Button type="button" variant="destructive" disabled={busy || Boolean(conflict)} onClick={onConfirm} className="min-h-12 px-4">{busy ? 'Сохранение…' : label}</Button>
      </div>
    </FinanceDialog>
  )
}

export default ConfirmDialog
