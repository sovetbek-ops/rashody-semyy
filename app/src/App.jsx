import SpendCard from './components/SpendCard.jsx'
import './App.css'
import SpendForm from './components/SpendForm.jsx'
import { useState } from 'react'
import Header from './components/Header.jsx'

// Показывает форму, итог и учебный список трат в карточках.
function App() {
  const [expenses, setExpenses] = useState([
    { id: 1, amount: 5000, category: 'Продукты', date: '2026-12-14', comment: 'Покупки на неделю' },
    { id: 2, amount: 2500, category: 'Транспорт', date: '2026-12-13', comment: '' },
    { id: 3, amount: 12000, category: 'Дом', date: '2026-12-12', comment: 'Товары для дома' },
  ])
  const [showExpenses, setShowExpenses] = useState(true)
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0)

  // Добавляет трату с сегодняшней местной датой в новый массив.
  function addExpense(expense) {
    const today = new Date()
    const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

    setExpenses((currentExpenses) => [
      ...currentExpenses,
      { ...expense, id: currentExpenses.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1, date },
    ])
  }

  // Удаляет трату по её идентификатору из нового массива.
  function deleteExpense(id) {
    setExpenses((currentExpenses) => currentExpenses.filter((expense) => expense.id !== id))
  }

  // Переключает видимость списка трат.
  function toggleExpenses() {
    setShowExpenses((isVisible) => !isVisible)
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
      <Header title="расходы и траты на React" subtitle="я учусь React!" />
      <SpendForm onAdd={addExpense} />
      <p aria-live="polite" className="mb-4 text-title font-bold text-primary wrap-anywhere">
        Итого: {total.toLocaleString('ru-RU')} ₸
      </p>
      <button
        type="button"
        onClick={toggleExpenses}
        aria-expanded={showExpenses}
        className="mb-4 min-h-12 min-w-12 rounded-lg bg-primary px-4 py-2 text-body font-medium text-on-primary"
      >
        {showExpenses ? 'Скрыть расходы и траты' : 'Показать траты'}
      </button>
      {showExpenses && (
        <ul aria-label="Траты" className="grid gap-4">
          {expenses.map((expense) => (
            <li key={expense.id} className="min-w-0">
              <SpendCard
                id={expense.id}
                amount={expense.amount}
                category={expense.category}
                date={expense.date}
                comment={expense.comment}
                onDelete={deleteExpense}
              />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
