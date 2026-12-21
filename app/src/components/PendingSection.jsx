import { Card, CardContent } from './ui/card.jsx'
import { Badge } from './ui/badge.jsx'

// Объясняет, на каком шаге появится ещё не перенесённый раздел.
function PendingSection({ title, step }) {
  return (
    <section aria-label={title}>
      <Card className="rounded-lg shadow-level-1">
        <CardContent className="p-4 md:p-8">
          <Badge variant="secondary">Шаг {step}</Badge>
          <h2 className="mt-4 text-title font-bold">Раздел появится на шаге {step}</h2>
          <p className="mt-2 text-muted-foreground">Сейчас доступны обзор и чтение сохранённых данных. Формы и действия будут перенесены на следующих шагах.</p>
        </CardContent>
      </Card>
    </section>
  )
}

export default PendingSection
