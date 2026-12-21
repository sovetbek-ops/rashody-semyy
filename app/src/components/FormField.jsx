import { cloneElement } from 'react'
import { Label } from './ui/label.jsx'

// Связывает подпись, поле, подсказку и сообщение об ошибке.
function FormField({ id, label, error, hint, children }) {
  return (
    <div className="grid min-w-0 gap-2">
      <Label htmlFor={id} className="leading-normal">{label}</Label>
      {cloneElement(children, { id, 'aria-invalid': Boolean(error), 'aria-describedby': `${id}-hint ${id}-error` })}
      <p id={`${id}-hint`} className="text-body-small text-muted-foreground empty:hidden wrap-anywhere">{hint}</p>
      <p id={`${id}-error`} role={error ? 'alert' : undefined} className="text-body-small text-destructive empty:hidden wrap-anywhere">{error}</p>
    </div>
  )
}

export default FormField
