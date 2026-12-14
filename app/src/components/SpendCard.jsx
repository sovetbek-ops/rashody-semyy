// Показывает сумму, статью, дату и непустой комментарий одной траты.
function SpendCard({ amount, category, date, comment = '' }) {
  const formattedAmount = typeof amount === 'number' && Number.isSafeInteger(amount) && amount >= 0
    ? `${amount.toLocaleString('ru-RU')} ₸`
    : 'Неверная сумма'
  const formattedDate = date.split('-').reverse().join('.')
  const trimmedComment = comment.trim()

  return (
    <article className="min-w-0 rounded-lg border border-outline-variant bg-surface-container p-4 shadow-level-1 md:p-6">
      <h2 className="text-title font-semibold text-on-surface wrap-anywhere">{category}</h2>
      <p className="mt-2 text-title font-bold text-primary tabular-nums wrap-anywhere">{formattedAmount}</p>
      <time dateTime={date} className="mt-2 block text-body-small text-on-surface-variant">{formattedDate}</time>
      {trimmedComment !== '' && (
        <p className="mt-4 text-body text-on-surface-variant whitespace-pre-wrap wrap-anywhere">{trimmedComment}</p>
      )}
    </article>
  )
}

export default SpendCard
