import { Card, CardContent } from './ui/card.jsx'

// Описывает проект и показывает существующие ссылку и локальный QR-код.
function AboutProject() {
  return (
    <Card className="mt-8 min-w-0 rounded-lg shadow-level-1"><CardContent className="min-w-0 px-4 md:px-6">
      <h2 className="text-title font-bold">О проекте</h2>
      <p className="my-4">Семейные расходы помогают учитывать покупки, планировать бюджет, обязательные платежи и накопления. Данные остаются в этом браузере.</p>
      <a href="https://github.com/sovetbek-ops/rashody-semyy" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 max-w-full items-center rounded-md border border-primary px-4 py-2 font-semibold text-primary underline wrap-anywhere">Проект на GitHub ↗</a>
      <section aria-labelledby="about-contact-title" className="mt-6 grid justify-items-center gap-4 rounded-lg bg-muted p-4 text-center">
        <h3 id="about-contact-title" className="text-title font-bold">Есть вопросы или предложения?</h3>
        <p>Отсканируйте QR-код для связи с автором в WhatsApp.</p>
        <img src="/images/whatsapp-qr.jpeg" alt="QR-код для связи с автором приложения в WhatsApp" width="1024" height="1024" loading="lazy" className="h-auto w-48 max-w-full rounded-md bg-qr-surface p-2" />
      </section>
    </CardContent></Card>
  )
}

export default AboutProject
