import { Card } from './ui/card.jsx'

// Показывает один показатель, полученный из общих расчётов.
function MetricCard({ label, value, note, emphasis = false }) {
  return (
    <Card className={`min-w-0 rounded-lg shadow-level-1 ${emphasis ? 'bg-secondary text-secondary-foreground' : ''}`}>
      <dl className="flex h-full min-w-0 flex-col gap-2 px-4 md:px-6">
        <dt className="text-body-small font-medium wrap-anywhere">{label}</dt>
        <dd className="m-0 text-metric font-bold tabular-nums wrap-anywhere">{value}</dd>
        {note && <dd className="m-0 mt-auto text-label wrap-anywhere">{note}</dd>}
      </dl>
    </Card>
  )
}

export default MetricCard
