// Показывает заголовок страницы и непустой подзаголовок из props.
function Header({ title, subtitle = 'Учись React!' }) {
  const trimmedSubtitle = subtitle.trim()

  return (
    <header className="mb-6">
      <h1 className="text-headline font-bold text-on-surface wrap-anywhere">{title}</h1>
      {trimmedSubtitle !== '' && (
        <p className="mt-2 text-body text-on-surface-variant wrap-anywhere">{trimmedSubtitle}</p>
      )}
    </header>
  )
}

export default Header
