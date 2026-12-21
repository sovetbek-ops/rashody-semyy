import { useState } from 'react'
import { Button } from './ui/button.jsx'

const tips = [
  'Записывайте расходы сразу после покупки.',
  'Планируйте обязательные платежи заранее.',
  'Проверяйте семейный бюджет каждую неделю.',
  'Сравнивайте расходы за текущий и прошлый месяцы.',
  'Откладывайте часть дохода на семейные цели.',
  'Мой совет обсуждайте семейные расходы вместе и планируйте бюджет всей семьёй',
]

// Показывает приветствие по местному часу и шесть советов по кругу.
function Greeting({ now }) {
  const [tipIndex, setTipIndex] = useState(() => Math.floor(Math.random() * tips.length))
  const hour = now.getHours()
  return (
    <section aria-label="Совет дня" className="mb-8 grid min-w-0 gap-4 rounded-lg bg-muted p-4 md:p-6">
      <p className="text-title font-bold text-primary">{hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер'}</p>
      <p aria-live="polite" className="wrap-anywhere">Совет дня: {tips[tipIndex]}</p>
      <Button type="button" variant="outline" className="min-h-12 justify-self-start px-4" onClick={() => setTipIndex((index) => (index + 1) % tips.length)}>Ещё совет</Button>
    </section>
  )
}

export default Greeting
