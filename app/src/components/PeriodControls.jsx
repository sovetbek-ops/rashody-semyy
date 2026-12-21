import { Button } from './ui/button.jsx'
import { Input } from './ui/input.jsx'
import FormField from './FormField.jsx'
import { displayDate } from '../lib/finance.js'

const periods = [{ id: '1', label: 'Сутки' }, { id: '7', label: '7 дней' }, { id: '14', label: '14 дней' }, { id: 'month', label: 'Месяц' }, { id: 'all', label: 'Все' }]

// Показывает быстрые периоды и независимые ручные границы списка трат.
function PeriodControls({ period, bounds, error, onChange, prefix = 'expense', title = 'Период трат' }) {
  // Переключает ручную границу, сохраняя другую видимую дату.
  function changeBoundary(name, event) {
    onChange({ ...bounds, quick: null, [name]: event.target.value, [name === 'start' ? 'badStart' : 'badEnd']: event.target.validity.badInput })
  }
  return (
    <section aria-labelledby={`${prefix}-period-title`} className="my-6 rounded-lg border border-border p-4 md:p-6">
      <h2 id={`${prefix}-period-title`} className="mb-4 text-title font-bold">{title}</h2>
      <div role="group" aria-label="Быстрый период" className="mb-4 flex flex-wrap gap-2">
        {periods.map((item) => <Button key={item.id} type="button" variant="outline" aria-pressed={period.quick === item.id} onClick={() => onChange({ quick: item.id, start: '', end: '' })} className="min-h-12 px-4 aria-pressed:bg-secondary aria-pressed:text-secondary-foreground">{item.label}</Button>)}
      </div>
      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        <FormField id={`${prefix}-period-start`} label="С" error={error}><Input type="date" value={bounds.start} onChange={(event) => changeBoundary('start', event)} className="min-h-12" /></FormField>
        <FormField id={`${prefix}-period-end`} label="По" error={error}><Input type="date" value={bounds.end} onChange={(event) => changeBoundary('end', event)} className="min-h-12" /></FormField>
      </div>
      {!error && <p className="mt-4 text-body-small text-muted-foreground">{[bounds.start ? `С ${displayDate(bounds.start)}` : '', bounds.end ? `По ${displayDate(bounds.end)}` : ''].filter(Boolean).join(' · ') || 'Все даты'}</p>}
    </section>
  )
}

export default PeriodControls
