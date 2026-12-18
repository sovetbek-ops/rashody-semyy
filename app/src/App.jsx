import SpendCard from './components/SpendCard.jsx'
import './App.css'
import { useState } from 'react'
import Header from './components/Header.jsx'

const expenses = [
  { id: 1, amount: 5000, category: 'Продукты', date: '2026-12-14', comment: 'Покупки на неделю' },
  { id: 2, amount: 2500, category: 'Транспорт', date: '2026-12-13', comment: '' },
  { id: 3, amount: 12000, category: 'Дом', date: '2026-12-12', comment: 'Товары для дома' },
]

// Показывает учебный список трат в карточках.
function App() {
  const [showExpenses, setShowExpenses] = useState(true)

  // Переключает видимость списка трат.
  function toggleExpenses() {
    setShowExpenses((isVisible) => !isVisible)
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
      <Header title="расходы и траты на React" subtitle="я учусь React!" />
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
                amount={expense.amount}
                category={expense.category}
                date={expense.date}
                comment={expense.comment}
              />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
