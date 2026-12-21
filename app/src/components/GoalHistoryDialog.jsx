import { useRef } from 'react'
import FinanceDialog from './FinanceDialog.jsx'
import GoalHistoryRow from './GoalHistoryRow.jsx'
import { Button } from './ui/button.jsx'
import { goalHistory } from '../lib/savings.js'

// Показывает всю историю выбранной цели от последних сохранённых операций к первым.
function GoalHistoryDialog({ open, goal, onClose, returnFocus }) {
  const close = useRef(null)
  const operations = goal ? goalHistory(goal) : []
  return <FinanceDialog open={open} onClose={onClose} title="История цели" description={goal ? goal.name : 'Цель удалена или недоступна'} initialFocus={close} returnFocus={returnFocus}>
    {!goal ? <p role="status">История недоступна: —</p> : !operations.length ? <p>Операций пока нет</p> : <ol className="grid min-w-0 gap-4">{operations.map((operation) => <GoalHistoryRow key={operation.id} operation={operation} />)}</ol>}
    <Button ref={close} type="button" variant="outline" onClick={onClose} className="min-h-12 justify-self-end px-4">Закрыть</Button>
  </FinanceDialog>
}

export default GoalHistoryDialog
