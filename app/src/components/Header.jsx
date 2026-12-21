import { useRef } from 'react'
import { Menu, Moon, Sun } from 'lucide-react'
import { Button } from './ui/button.jsx'

// Показывает шапку, меню разделов и переключатели темы.
function Header({ sections, sectionId, menuOpen, onToggleMenu, onCloseMenu, onNavigate, theme, onThemeChange }) {
  const menuButton = useRef(null)
  // Закрывает меню по Escape и возвращает фокус на кнопку.
  function handleKeyDown(event) {
    if (event.key === 'Escape' && menuOpen) {
      event.preventDefault()
      onCloseMenu()
      menuButton.current?.focus()
    }
  }
  return (
    <header onKeyDown={handleKeyDown} className="border-b border-border bg-card px-4 py-4 md:px-8 md:py-6">
      <div className="flex min-w-0 items-center justify-between gap-2 sm:gap-4">
        <Button ref={menuButton} variant="ghost" onClick={onToggleMenu} aria-expanded={menuOpen} aria-controls="section-menu" className="min-h-12 min-w-0 shrink px-0 text-left whitespace-normal">
          <Menu className="size-6" aria-hidden="true" />
          <span className="min-w-0 text-body-small font-bold wrap-anywhere sm:text-body">Семейные расходы<span className="block text-label font-normal text-muted-foreground">Всё важное — рядом</span></span>
        </Button>
        <div role="group" aria-label="Тема оформления" className="flex shrink-0 gap-2">
          {[{ id: 'light', title: 'Светлая тема', Icon: Sun }, { id: 'dark', title: 'Тёмная тема', Icon: Moon }].map(({ id, title, Icon }) => (
            <Button key={id} variant="outline" onClick={() => onThemeChange(id)} aria-label={title} title={title} aria-pressed={theme.preference === id} className="min-h-12 min-w-12 px-2 aria-pressed:border-primary aria-pressed:bg-secondary aria-pressed:text-secondary-foreground"><Icon className="size-5" aria-hidden="true" /></Button>
          ))}
        </div>
      </div>
      {theme.error && <p role="status" className="mt-4 text-body-small text-destructive">{theme.error}</p>}
      <nav id="section-menu" hidden={!menuOpen} aria-label="Разделы приложения" className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-3">
        {sections.map((section) => <Button key={section.id} variant="ghost" onClick={() => onNavigate(section.id)} aria-current={sectionId === section.id ? 'page' : undefined} className="h-auto min-h-12 min-w-0 w-full px-4 py-2 whitespace-normal wrap-anywhere aria-[current=page]:bg-secondary aria-[current=page]:text-secondary-foreground">{section.title}</Button>)}
      </nav>
    </header>
  )
}

export default Header
