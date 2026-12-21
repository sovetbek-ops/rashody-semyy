import { useEffect, useRef, useState } from 'react'
import Header from './components/Header.jsx'
import Greeting from './components/Greeting.jsx'
import AboutProject from './components/AboutProject.jsx'
import FeedbackForm from './components/FeedbackForm.jsx'
import DailyWorkspace from './components/DailyWorkspace.jsx'
import PaymentsWorkspace from './components/PaymentsWorkspace.jsx'
import SavingsWorkspace from './components/SavingsWorkspace.jsx'
import { pendingFinance, readFinance, storageKeys } from './lib/storage.js'
import { calculateSummary } from './lib/summary.js'

const sections = [
  { id: 'overview', title: 'Обзор', description: 'Расходы семьи за текущий месяц.' },
  { id: 'expenses', title: 'Траты', description: 'Записывайте расходы и выбирайте период просмотра.' },
  { id: 'budget', title: 'Бюджет', description: 'Планируйте расходы и следите за лимитами.' },
  { id: 'savings', title: 'Накопления', description: 'Деньги на цели учитываются отдельно от расходов.' },
  { id: 'incomes', title: 'Доходы', description: 'Записывайте поступления и выбирайте период просмотра.' },
  { id: 'obligations', title: 'Обязательные платежи', description: 'Планируйте обязательства и отмечайте оплату.' },
]

// Читает тему и сообщает о недоступности хранилища.
function readTheme() {
  try {
    const saved = localStorage.getItem('family-theme-v1')
    return { preference: ['light', 'dark'].includes(saved) ? saved : 'system', error: '' }
  } catch {
    return { preference: 'system', error: 'Не удалось прочитать тему оформления.' }
  }
}

// Показывает разделы приложения и единые сохранённые итоги.
function App() {
  const [sectionId, setSectionId] = useState('overview')
  const [menuOpen, setMenuOpen] = useState(false)
  const [theme, setTheme] = useState(readTheme)
  const [sources, setSources] = useState(pendingFinance)
  const [now, setNow] = useState(() => new Date())
  const heading = useRef(null)
  const refreshRevision = useRef(0)
  const sourceRevisions = useRef({ daily: 0, incomes: 0, obligations: 0, savings: 0 })
  const section = sections.find((item) => item.id === sectionId)
  const summary = calculateSummary(sources, now)

  useEffect(() => {
    let active = true
    // Перечитывает данные при возвращении, смене дня и сообщениях других вкладок.
    async function refresh() {
      const request = ++refreshRevision.current
      const revisions = { ...sourceRevisions.current }
      setNow(new Date())
      const next = await readFinance()
      if (active && request === refreshRevision.current) {
        setSources((current) => Object.fromEntries(Object.keys(next).map((name) => [name, revisions[name] === sourceRevisions.current[name] ? next[name] : current[name]])))
      }
    }
    // Обрабатывает ключи приложения и очистку хранилища.
    function onStorage(event) {
      if (event.key === null || [...Object.values(storageKeys), 'family-expenses-v1', 'family-budgets-v1'].includes(event.key)) refresh()
      if (event.key === null || event.key === 'family-theme-v1') setTheme(readTheme())
    }
    // Обновляет страницу после возвращения на вкладку.
    function onVisible() {
      if (document.visibilityState === 'visible') refresh()
    }
    refresh()
    const timer = window.setInterval(refresh, 60000)
    window.addEventListener('storage', onStorage)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      active = false
      window.clearInterval(timer)
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    // Применяет выбранную тему либо системное предпочтение.
    function applyTheme() {
      document.documentElement.classList.toggle('dark', theme.preference === 'dark' || (theme.preference === 'system' && media.matches))
    }
    applyTheme()
    media.addEventListener('change', applyTheme)
    return () => media.removeEventListener('change', applyTheme)
  }, [theme.preference])

  // Сохраняет тему и показывает ошибку при недоступной записи.
  function changeTheme(preference) {
    let error = ''
    try {
      localStorage.setItem('family-theme-v1', preference)
    } catch {
      error = 'Тема изменена, но не сохранена. После обновления выбор может сброситься.'
    }
    setTheme({ preference, error })
    setNow(new Date())
  }

  // Меняет раздел без перезагрузки и переводит фокус к заголовку.
  function navigate(id) {
    setSectionId(id)
    setMenuOpen(false)
    setNow(new Date())
    requestAnimationFrame(() => heading.current?.focus())
  }

  // Применяет подтверждённый документ, исключая более старый результат перечитывания.
  function applyDaily(document) {
    sourceRevisions.current.daily += 1
    setSources((current) => ({ ...current, daily: { document, error: '' } }))
    setNow(new Date())
  }

  // Отмечает недоступный источник, сохраняя независимые разделы.
  function markDailyUnreadable(error) {
    sourceRevisions.current.daily += 1
    setSources((current) => ({ ...current, daily: { document: null, error } }))
  }

  // Применяет записанный независимый источник, исключая устаревшее перечитывание.
  function applySource(name, document) {
    sourceRevisions.current[name] += 1
    setSources((current) => ({ ...current, [name]: { document, error: '' } }))
    setNow(new Date())
  }

  // Скрывает недостоверные итоги только недоступного источника.
  function markSourceUnreadable(name, error) {
    sourceRevisions.current[name] += 1
    setSources((current) => ({ ...current, [name]: { document: null, error } }))
  }

  return (
    <div className="mx-auto min-h-screen w-full min-w-0 max-w-360">
      <a href="#main-content" className="absolute left-4 top-2 z-10 -translate-y-32 rounded-sm bg-background p-4 text-primary focus:translate-y-0">К содержимому</a>
      <Header sections={sections} sectionId={sectionId} menuOpen={menuOpen} onToggleMenu={() => setMenuOpen((open) => !open)} onCloseMenu={() => setMenuOpen(false)} onNavigate={navigate} theme={theme} onThemeChange={changeTheme} />
      <main id="main-content" tabIndex={-1} className="min-w-0 px-4 py-8 md:px-8">
        <header className="mb-8">
          <p className="mb-2 text-label font-bold tracking-widest text-primary">СЕМЕЙНЫЕ ФИНАНСЫ</p>
          <h1 id="page-title" ref={heading} tabIndex={-1} className="text-headline font-bold wrap-anywhere">{section.title}</h1>
          {section.description && <p className="mt-2 text-muted-foreground">{section.description}</p>}
        </header>
        <div aria-live="polite" className="grid gap-4">
          {Object.entries(sources).filter(([, source]) => source.error).map(([name, source]) => <p key={name} role="alert" className="mb-4 rounded-md border border-destructive p-4 text-destructive wrap-anywhere">{source.error}</p>)}
        </div>
        <Greeting now={now} />
        <DailyWorkspace sectionId={sectionId} daily={sources.daily.document} summary={summary} now={now} onNavigate={navigate} onNow={() => setNow(new Date())} onSaved={applyDaily} onUnreadable={markDailyUnreadable} />
        <PaymentsWorkspace sectionId={sectionId} incomes={sources.incomes.document} obligations={sources.obligations.document} now={now} summary={summary} onNow={() => setNow(new Date())} onSaved={applySource} onUnreadable={markSourceUnreadable} />
        <SavingsWorkspace sectionId={sectionId} savings={sources.savings.document} now={now} onNow={() => setNow(new Date())} onSaved={applySource} onUnreadable={markSourceUnreadable} />
        <AboutProject />
        <FeedbackForm />
      </main>
      <footer className="border-t border-border px-4 py-6 text-body-small text-muted-foreground md:px-8">Семейные расходы · Данные хранятся в этом браузере</footer>
    </div>
  )
}

export default App
