import { useEffect, useRef } from 'react'
import FinanceDialog from './FinanceDialog.jsx'
import FormField from './FormField.jsx'
import MoneyInput from './MoneyInput.jsx'
import { Button } from './ui/button.jsx'
import { goalBalance } from '../lib/finance.js'
import { parseAmount } from '../lib/daily.js'
import { formatMoney } from '../lib/summary.js'

// Показывает текущий и будущий остатки и отдельное согласие на каждое снятие в минус.
function GoalOperationDialog({ open, goal, type, amount, onAmount, confirmation, onCancelConfirmation, onConfirm, onSubmit, onClose, errors, message, busy, returnFocus }) {
  const amountField = useRef(null)
  const cancel = useRef(null)
  const balance = goal ? goalBalance(goal) : null
  const parsed = parseAmount(amount)
  const next = balance !== null && parsed !== null ? balance + (type === 'withdraw' ? -BigInt(parsed) : BigInt(parsed)) : null
  const conflict = !goal ? 'Цель недоступна. Закройте окно и выберите другую цель.' : ''

  useEffect(() => {
    if (open) (confirmation ? cancel : amountField).current?.focus()
  }, [open, confirmation])

  return <FinanceDialog open={open} onClose={onClose} title={confirmation ? 'Снять в минус?' : type === 'withdraw' ? 'Снять с цели' : 'Пополнить цель'} description={goal ? goal.name : 'Цель недоступна'} initialFocus={confirmation ? cancel : amountField} returnFocus={returnFocus} busy={busy}>
    <form onSubmit={onSubmit} noValidate className="grid min-w-0 gap-4">
      <FormField id="goal-operation-amount" label="Сумма, ₸" error={errors.amount}><MoneyInput ref={amountField} value={amount} onValueChange={onAmount} disabled={busy || Boolean(confirmation)} required /></FormField>
      <dl className="grid gap-4 rounded-md bg-muted p-4"><div><dt className="text-body-small text-muted-foreground">Текущий остаток</dt><dd className="mt-2 font-bold tabular-nums wrap-anywhere">{formatMoney(balance)}</dd></div><div><dt className="text-body-small text-muted-foreground">После операции</dt><dd className="mt-2 font-bold tabular-nums wrap-anywhere">{formatMoney(next)}</dd></div></dl>
      {confirmation && <p role="alert" className="text-destructive wrap-anywhere">Накопления станут отрицательными. Снятие {formatMoney(BigInt(confirmation.amount))} требует отдельного согласия. Оно действует только для этой суммы и показанного остатка.</p>}
      {(conflict || message) && <p role="alert" className="text-destructive wrap-anywhere">{conflict || message}</p>}
      {confirmation ? <div className="flex flex-wrap justify-end gap-2"><Button ref={cancel} type="button" variant="outline" disabled={busy} onClick={onCancelConfirmation} className="min-h-12 px-4">Отмена</Button><Button type="button" variant="destructive" disabled={busy || Boolean(conflict)} onClick={onConfirm} className="min-h-12 px-4">{busy ? 'Сохранение…' : 'Снять в минус'}</Button></div> : <div className="flex flex-wrap justify-end gap-2"><Button type="button" variant="outline" disabled={busy} onClick={onClose} className="min-h-12 px-4">Отмена</Button><Button type="submit" disabled={busy || Boolean(conflict)} className="min-h-12 px-4">{busy ? 'Сохранение…' : type === 'withdraw' ? 'Снять' : 'Пополнить'}</Button></div>}
    </form>
  </FinanceDialog>
}

export default GoalOperationDialog
