import SpendCard from './components/SpendCard.jsx'
import './App.css'

const expenses = [
  { id: 1, amount: 5000, category: 'Продукты', date: '2026-12-14', comment: 'Покупки на неделю' },
  { id: 2, amount: 2500, category: 'Транспорт', date: '2026-12-13', comment: '' },
  { id: 3, amount: 12000, category: 'Дом', date: '2026-12-12', comment: 'Товары для дома' },
]

// Показывает учебный список трат в карточках.
function App() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 md:px-8">
      <header className="mb-6">
        <h1 className="text-headline font-bold text-on-surface wrap-anywhere">траты на React</h1>
      </header>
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
    </main>
  )
}

export default App
