import { useRef, useState } from 'react'

// Показывает управляемые поля и передаёт проверенную трату в App.
function SpendForm({ onAdd }) {
  const [category, setCategory] = useState('')
  const [amount, setAmount] = useState('')
  const [comment, setComment] = useState('')
  const [errors, setErrors] = useState({})
  const categoryRef = useRef(null)
  const amountRef = useRef(null)
  const inputClassName = 'min-h-12 w-full min-w-0 rounded-lg border border-outline bg-surface px-4 py-2 text-body text-on-surface'

  // Проверяет поля, добавляет трату и очищает успешно отправленную форму.
  function handleSubmit(e) {
    e.preventDefault()
    const trimmedCategory = category.trim()
    const trimmedAmount = amount.trim()
    const numericAmount = Number(trimmedAmount)
    const nextErrors = {}

    if (trimmedCategory === '') {
      nextErrors.category = 'Введите категорию.'
    }
    if (trimmedAmount === '' || Number.isNaN(numericAmount) || !Number.isSafeInteger(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Введите целую сумму больше нуля.'
    }

    setErrors(nextErrors)
    if (nextErrors.category) {
      categoryRef.current.focus()
    } else if (nextErrors.amount) {
      amountRef.current.focus()
    } else {
      onAdd({ category: trimmedCategory, amount: numericAmount, comment: comment.trim() })
      setCategory('')
      setAmount('')
      setComment('')
    }
  }

  return (
    <section aria-labelledby="spend-form-title" className="mb-6 min-w-0 rounded-lg border border-outline-variant bg-surface-container p-4 shadow-level-1 md:p-6">
      <h2 id="spend-form-title" className="mb-4 text-title font-semibold text-on-surface">Добавить трату</h2>
      <form onSubmit={handleSubmit} noValidate className="grid gap-4">
        <div className="grid min-w-0 gap-2">
          <label htmlFor="spend-category" className="text-body text-on-surface">Категория</label>
          <input id="spend-category" ref={categoryRef} type="text" required value={category} onChange={(e) => setCategory(e.target.value)} aria-invalid={Boolean(errors.category)} aria-describedby={errors.category ? 'spend-category-error' : undefined} className={inputClassName} />
          {errors.category && <p id="spend-category-error" role="alert" className="text-body-small text-on-surface">{errors.category}</p>}
        </div>
        <div className="grid min-w-0 gap-2">
          <label htmlFor="spend-amount" className="text-body text-on-surface">Сумма, ₸</label>
          <input id="spend-amount" ref={amountRef} type="number" min="1" step="1" required value={amount} onChange={(e) => setAmount(e.target.value)} aria-invalid={Boolean(errors.amount)} aria-describedby={errors.amount ? 'spend-amount-error' : undefined} className={inputClassName} />
          {errors.amount && <p id="spend-amount-error" role="alert" className="text-body-small text-on-surface">{errors.amount}</p>}
        </div>
        <div className="grid min-w-0 gap-2">
          <label htmlFor="spend-comment" className="text-body text-on-surface">Комментарий (необязательно)</label>
          <input id="spend-comment" type="text" value={comment} onChange={(e) => setComment(e.target.value)} className={inputClassName} />
        </div>
        <button type="submit" className="min-h-12 min-w-12 rounded-lg bg-primary px-4 py-2 text-body font-medium text-on-primary">Добавить</button>
      </form>
    </section>
  )
}

export default SpendForm
