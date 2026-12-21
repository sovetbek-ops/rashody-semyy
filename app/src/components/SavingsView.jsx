import { Button } from './ui/button.jsx'
import GoalCard from './GoalCard.jsx'

// Показывает все цели за всё время и создание новой цели без вымышленных данных.
function SavingsView({ savings, today, busy, onCreate, onAction }) {
  return <section aria-labelledby="savings-goals-title" className="grid min-w-0 gap-4">
    <h2 id="savings-goals-title" className="text-title font-bold">Финансовые цели</h2>
    <Button type="button" onClick={onCreate} disabled={busy || !savings} className="min-h-12 justify-self-start px-4">Создать цель</Button>
    <p className="text-body-small text-muted-foreground">Снятие не создаёт обычную трату. Покупку при необходимости запишите отдельно.</p>
    {!savings ? <p>Накопления недоступны: —</p> : !savings.goals.length ? <p>Пока нет целей</p> : <ul className="grid min-w-0 gap-6">{savings.goals.map((goal) => <li key={goal.id} className="min-w-0"><GoalCard goal={goal} today={today} busy={busy} onAction={onAction} /></li>)}</ul>}
  </section>
}

export default SavingsView
