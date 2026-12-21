import { useRef, useState } from 'react'
import BudgetView from './BudgetView.jsx'
import ExpensesView from './ExpensesView.jsx'
import Overview from './Overview.jsx'
import ArticleDialog from './ArticleDialog.jsx'
import ExpenseDialog from './ExpenseDialog.jsx'
import ConfirmDialog from './ConfirmDialog.jsx'
import { applyDailyChange, articleErrors, expenseErrors } from '../lib/daily.js'
import { displayDate, localDate } from '../lib/finance.js'
import { formatMoney } from '../lib/summary.js'
import { updateDaily } from '../lib/storage.js'

const emptyArticle = { name: '', amount: '', period: 'month' }

// Хранит черновики, диалоги и действия статей и трат между переходами разделов.
function DailyWorkspace({ sectionId, daily, summary, now, onNavigate, onNow, onSaved, onUnreadable }) {
  const [dialog, setDialog] = useState(null)
  const [articleDraft, setArticleDraft] = useState(emptyArticle)
  const [editing, setEditing] = useState({ id: null, snapshot: null })
  const [expenseDraft, setExpenseDraft] = useState({ amount: '', category: '', date: '', dateEdited: false, comment: '' })
  const [action, setAction] = useState(null)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const pending = useRef(false)
  const returnFocus = useRef(null)
  const active = daily?.articles.filter((article) => !article.archived) ?? []
  const expense = { ...expenseDraft, date: expenseDraft.dateEdited ? expenseDraft.date : localDate(now) }
  const articleConflict = !daily ? 'Статьи недоступны. Обновите страницу.' : editing.id !== null && JSON.stringify(daily.articles.find((article) => article.id === editing.id)) !== editing.snapshot ? 'Статья изменена или удалена в другой вкладке. Отмените правку и откройте статью заново.' : ''
  const actionConflict = !daily ? 'Данные недоступны. Обновите страницу.' : !action ? '' : action.type === 'expense-delete' ? JSON.stringify(daily) !== action.snapshot ? 'Список изменился. Отмените удаление и выберите трату заново.' : '' : JSON.stringify(daily.articles.find((article) => article.id === action.id)) !== action.snapshot ? 'Статья изменилась. Отмените действие и откройте статью заново.' : action.type === 'article-delete' && daily.expenses.some((expense) => expense.category === action.id) ? 'У статьи появились траты. Вместо удаления используйте «В архив».' : ''

  // Запоминает кнопку открытия и очищает сообщения прежней попытки.
  function beginDialog(type) {
    if (pending.current || !daily) return false
    returnFocus.current = document.activeElement
    setErrors({})
    setMessage('')
    setStatus('')
    onNow()
    setDialog(type)
    return true
  }

  // Открывает создание статьи либо свежий снимок редактируемой статьи.
  function openArticle(article = null) {
    if (!beginDialog('article')) return
    if (article && (editing.id !== article.id || editing.snapshot !== JSON.stringify(article))) {
      setArticleDraft({ name: article.name, amount: article.limit === null ? '' : String(article.limit).replace(/\B(?=(\d{3})+(?!\d))/g, ' '), period: article.period })
    } else if (!article && editing.id !== null) setArticleDraft(emptyArticle)
    setEditing({ id: article?.id ?? null, snapshot: article ? JSON.stringify(article) : null })
  }

  // Открывает трату, сохраняя выбранную пользователем статью и черновик.
  function openExpense() {
    if (!beginDialog('expense')) return
    if (!expenseDraft.category && active.length) setExpenseDraft((draft) => ({ ...draft, category: active[0].id }))
  }

  // Переводит из пустой формы траты к созданию статьи в бюджете.
  function createFromExpense() {
    setDialog(null)
    onNavigate('budget')
    requestAnimationFrame(() => openArticle())
  }

  // Закрывает окно, сохраняя черновики до успешной записи или перезагрузки.
  function closeDialog() {
    if (!pending.current) setDialog(null)
  }

  // Фокусирует первое поле, под которым появилась подсказка.
  function focusError(form) {
    requestAnimationFrame(() => form?.querySelector('[aria-invalid="true"]')?.focus())
  }

  // Выполняет одну отправку, сохраняя поля и показывая ошибки без ложного успеха.
  async function commit(command, success, form) {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setMessage('')
    setStatus('')
    onNow()
    try {
      const next = await updateDaily((current) => applyDailyChange(current, command.type === 'expense-add' && !command.draft.dateEdited ? { ...command, draft: { ...command.draft, date: localDate() } } : command))
      onSaved(next)
      setDialog(null)
      setStatus(success)
      if (command.type === 'article-save') {
        if (command.id === null) setExpenseDraft((draft) => ({ ...draft, category: next.articles.at(-1).id }))
        setArticleDraft(emptyArticle)
        setEditing({ id: null, snapshot: null })
      }
      if (command.type === 'expense-add') setExpenseDraft((draft) => ({ ...draft, amount: '', comment: '' }))
    } catch (error) {
      if (error.currentDocument) onSaved(error.currentDocument)
      if (error.unreadable) onUnreadable(error.message)
      setMessage(error.message)
      setErrors(error.fields ?? {})
      focusError(form)
    } finally {
      pending.current = false
      setBusy(false)
    }
  }

  // Проверяет статью перед отправкой и передаёт снимок для защиты от устаревшей правки.
  function submitArticle(event) {
    event.preventDefault()
    if (pending.current || dialog !== 'article' || !daily || articleConflict) return
    const nextErrors = articleErrors(daily, articleDraft, editing.id)
    setErrors(nextErrors)
    setMessage('')
    if (Object.keys(nextErrors).length) focusError(event.currentTarget)
    else void commit({ type: 'article-save', ...editing, draft: articleDraft }, editing.id === null ? 'Статья создана' : 'Статья изменена', event.currentTarget)
  }

  // Проверяет трату с сегодняшней местной датой, если дата не менялась вручную.
  function submitExpense(event) {
    event.preventDefault()
    if (pending.current || dialog !== 'expense' || !daily) return
    const draft = { ...expenseDraft, date: expenseDraft.dateEdited ? expenseDraft.date : localDate() }
    onNow()
    const nextErrors = expenseErrors(daily, draft)
    setErrors(nextErrors)
    setMessage('')
    if (Object.keys(nextErrors).length) focusError(event.currentTarget)
    else void commit({ type: 'expense-add', draft }, 'Трата добавлена', event.currentTarget)
  }

  // Запрашивает подтверждение архива или удаления, а восстановление выполняет сразу.
  function articleAction(article, type) {
    if (pending.current || !daily) return
    const command = { type: `article-${type}`, id: article.id, snapshot: JSON.stringify(article) }
    if (type === 'restore') {
      void commit(command, 'Статья восстановлена')
      return
    }
    setAction({ ...command, title: type === 'archive' ? `В архив: «${article.name}»?` : `Удалить статью «${article.name}»?`, description: type === 'archive' ? 'Статья исчезнет из выбора новых трат и текущего плана. Расходы сохранятся в истории и итогах, поэтому общий остаток может уменьшиться. Статью можно восстановить из архива.' : 'У статьи нет трат. После подтверждения восстановить удалённую статью нельзя.', label: type === 'archive' ? 'В архив' : 'Удалить', success: type === 'archive' ? 'Статья в архиве' : 'Статья удалена' })
    beginDialog('confirm')
  }

  // Запоминает позицию траты вместе с полным документом для безопасного удаления дублей.
  function deleteExpense(index) {
    const item = daily?.expenses[index]
    if (!item || !beginDialog('confirm')) return
    const name = daily.articles.find((article) => article.id === item.category)?.name ?? 'Статья недоступна'
    setAction({ type: 'expense-delete', index, snapshot: JSON.stringify(daily), title: 'Удалить трату?', description: `${formatMoney(BigInt(item.amount))} · ${name} · ${displayDate(item.date)}${item.comment ? ` · ${item.comment}` : ''}. Восстановить запись после удаления нельзя.`, label: 'Удалить', success: 'Трата удалена' })
  }

  return (
    <div hidden={!['overview', 'expenses', 'budget'].includes(sectionId)}>
      <div hidden={sectionId !== 'overview'}><Overview daily={daily} summary={summary} now={now} onNavigate={onNavigate} onAdd={openExpense} /></div>
      {!globalThis.navigator?.locks?.request && <p className="mb-4 text-body-small text-muted-foreground">Для надёжного сохранения вводите данные только в одной вкладке.</p>}
      <p role="status" className="mb-4 text-primary empty:hidden wrap-anywhere">{status}</p>
      {!dialog && message && <p role="alert" className="mb-4 text-destructive wrap-anywhere">{message}</p>}
      <div hidden={sectionId !== 'expenses'}><ExpensesView daily={daily} summary={summary} now={now} busy={busy} onAdd={openExpense} onDelete={deleteExpense} onCreateArticle={() => { onNavigate('budget'); requestAnimationFrame(() => openArticle()) }} onNow={onNow} /></div>
      <div hidden={sectionId !== 'budget'}><BudgetView daily={daily} summary={summary} now={now} busy={busy} onCreate={() => openArticle()} onEdit={openArticle} onAction={articleAction} /></div>
      <ArticleDialog open={dialog === 'article'} draft={articleDraft} onChange={setArticleDraft} editing={editing.id !== null} onSubmit={submitArticle} onClose={closeDialog} errors={errors} message={message} conflict={articleConflict} busy={busy} returnFocus={returnFocus} />
      <ExpenseDialog open={dialog === 'expense'} draft={expense} onChange={setExpenseDraft} articles={active} onSubmit={submitExpense} onClose={closeDialog} onCreateArticle={createFromExpense} errors={errors} message={message} busy={busy} returnFocus={returnFocus} readable={Boolean(daily)} />
      <ConfirmDialog open={dialog === 'confirm'} title={action?.title ?? 'Подтверждение'} description={action?.description ?? ''} label={action?.label ?? 'Подтвердить'} onConfirm={() => { if (dialog === 'confirm' && !actionConflict) void commit(action, action.success) }} onClose={closeDialog} returnFocus={returnFocus} busy={busy} message={message} conflict={actionConflict} />
    </div>
  )
}

export default DailyWorkspace
