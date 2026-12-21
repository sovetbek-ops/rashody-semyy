import { useEffect, useRef, useState } from 'react'
import { Button } from './ui/button.jsx'
import { Input } from './ui/input.jsx'
import { Card, CardContent } from './ui/card.jsx'
import FormField from './FormField.jsx'
import { formatFeedbackPhone, getFeedbackEmailError, getFeedbackMessageError, getFeedbackNameError, getFeedbackPhoneCaret, getFeedbackPhoneError, getFeedbackPhoneInputError } from '../lib/feedback.js'

const empty = { name: '', email: '', phone: '', message: '' }
const validators = { name: getFeedbackNameError, email: getFeedbackEmailError, phone: getFeedbackPhoneError, message: getFeedbackMessageError }

// Проверяет обратную связь локально, не сохраняя и не отправляя контакты.
function FeedbackForm() {
  const [draft, setDraft] = useState(empty)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const [phoneAttempt, setPhoneAttempt] = useState('')
  const phone = useRef(null)
  const nameOverflow = useRef(false)
  const remaining = Math.max(0, 400 - Array.from(draft.message.trim()).length)

  // Меняет одно поле и перепроверяет только его прежнюю ошибку.
  function change(field, value) {
    setDraft((current) => ({ ...current, [field]: value }))
    setStatus('')
    const overflow = field === 'name' && nameOverflow.current && value.length === 80
    if (field === 'name') nameOverflow.current = false
    setErrors((current) => ({ ...current, [field]: overflow ? 'Имя — не больше 80 символов.' : current[field] ? validators[field](value) : '' }))
  }

  // Отклоняет неверную замену телефона и оставляет ошибку до допустимого ввода.
  function applyPhone(value, position) {
    const error = getFeedbackPhoneInputError(value)
    setStatus('')
    if (error) {
      setPhoneAttempt(error)
      setErrors((current) => ({ ...current, phone: error }))
      return
    }
    const formatted = formatFeedbackPhone(value)
    const digitCount = value.slice(0, position).replace(/\D/g, '').length
    change('phone', formatted)
    setPhoneAttempt('')
    requestAnimationFrame(() => {
      const caret = getFeedbackPhoneCaret(formatted, digitCount)
      phone.current?.setSelectionRange(caret, caret)
    })
  }

  // Проверяет вставку телефона целиком с учётом выделенного фрагмента.
  function pastePhone(event) {
    event.preventDefault()
    const input = event.currentTarget
    const text = event.clipboardData.getData('text')
    applyPhone(draft.phone.slice(0, input.selectionStart) + text + draft.phone.slice(input.selectionEnd), input.selectionStart + text.length)
  }

  // Удаляет ближайшую цифру телефона, пропуская символы маски.
  function deletePhone(event) {
    if (!['Backspace', 'Delete'].includes(event.key) || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    const input = event.currentTarget
    let start = input.selectionStart
    let end = input.selectionEnd
    if (start === end && event.key === 'Backspace') {
      while (start > 0 && !/[0-9]/.test(draft.phone[start - 1])) start -= 1
      if (start > 0) start -= 1
    } else if (start === end) {
      while (end < draft.phone.length && !/[0-9]/.test(draft.phone[end])) end += 1
      if (end < draft.phone.length) end += 1
    }
    applyPhone(draft.phone.slice(0, start) + draft.phone.slice(end), start)
  }

  useEffect(() => {
    const input = phone.current
    // Обрабатывает отменяемый ввод телефона, включая удаление с экранной клавиатуры.
    function beforeInput(event) {
      if (!event.cancelable || event.isComposing) return
      if (event.inputType.startsWith('insert') && typeof event.data === 'string') {
        event.preventDefault()
        applyPhone(draft.phone.slice(0, input.selectionStart) + event.data + draft.phone.slice(input.selectionEnd), input.selectionStart + event.data.length)
      } else if (['deleteContentBackward', 'deleteContentForward'].includes(event.inputType)) {
        deletePhone({ key: event.inputType === 'deleteContentBackward' ? 'Backspace' : 'Delete', currentTarget: input, preventDefault: () => event.preventDefault() })
      }
    }
    input.addEventListener('beforeinput', beforeInput)
    return () => input.removeEventListener('beforeinput', beforeInput)
  })

  // Предупреждает о попытке превысить ограничение имени при наборе или вставке.
  function checkNameLength(event, text) {
    const input = event.currentTarget
    if (typeof text === 'string' && input.value.length - (input.selectionEnd - input.selectionStart) + text.length > 80) {
      nameOverflow.current = true
      setStatus('')
      setErrors((current) => ({ ...current, name: 'Имя — не больше 80 символов.' }))
    }
  }

  // Показывает все ошибки, фокусирует первую либо очищает успешно проверенную форму.
  function submit(event) {
    event.preventDefault()
    setStatus('')
    const next = Object.fromEntries(Object.keys(empty).map((field) => [field, validators[field](draft[field], field === 'phone' ? phoneAttempt : undefined)]))
    setErrors(next)
    if (Object.values(next).some(Boolean)) {
      const field = Object.keys(empty).find((name) => next[name])
      event.currentTarget.elements.namedItem(`feedback-${field}`)?.focus()
    } else {
      setDraft(empty)
      setPhoneAttempt('')
      setStatus('Спасибо, сообщение получено')
    }
  }

  return (
    <Card className="mt-6 min-w-0 rounded-lg shadow-level-1"><CardContent className="min-w-0 px-4 md:px-6">
      <h2 className="text-title font-bold">Обратная связь</h2>
      <p className="my-4 text-body-small text-muted-foreground">Форма проверяет ввод на этом устройстве. Отправки и сохранения контактов нет. Обязательно только имя.</p>
      <form noValidate onSubmit={submit} className="grid min-w-0 gap-4 md:grid-cols-2">
        <FormField id="feedback-name" label="Имя" error={errors.name}><Input name="feedback-name" type="text" value={draft.name} maxLength={80} required placeholder="Введите имя" onBeforeInput={(event) => checkNameLength(event, event.data)} onPaste={(event) => checkNameLength(event, event.clipboardData.getData('text'))} onChange={(event) => change('name', event.target.value)} className="min-h-12" /></FormField>
        <FormField id="feedback-email" label="E-mail" error={errors.email}><Input name="feedback-email" type="email" value={draft.email} placeholder="name@example.com" onChange={(event) => change('email', event.target.value)} className="min-h-12" /></FormField>
        <FormField id="feedback-phone" label="Номер" error={errors.phone}><Input ref={phone} name="feedback-phone" type="tel" value={draft.phone} placeholder="+7(ххх) ххх хх хх" onChange={(event) => applyPhone(event.target.value, event.target.selectionStart)} onKeyDown={deletePhone} onPaste={pastePhone} className="min-h-12" /></FormField>
        <div className="min-w-0 md:col-span-2"><FormField id="feedback-message" label="Сообщение" error={errors.message} hint={`Осталось ${remaining} из 400`}><textarea name="feedback-message" value={draft.message} maxLength={400} rows={4} placeholder="Напишите ваше предложение или вопрос..." onChange={(event) => change('message', event.target.value)} className="min-h-24 w-full min-w-0 resize-y rounded-md border border-input bg-background px-4 py-2" /></FormField></div>
        <Button type="submit" className="min-h-12 justify-self-start px-4">Отправить</Button>
      </form>
      <p role="status" className="mt-4 text-primary empty:hidden wrap-anywhere">{status}</p>
    </CardContent></Card>
  )
}

export default FeedbackForm
