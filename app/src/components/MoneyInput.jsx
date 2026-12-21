import { useEffect, useLayoutEffect, useRef } from 'react'
import { Input } from './ui/input.jsx'
import { maskAmount } from '../lib/moneyInput.js'

// Показывает управляемую сумму с пробелами и сохраняет место курсора.
function MoneyInput({ value, onValueChange, ref, ...props }) {
  const input = useRef(null)
  const selection = useRef(null)
  const composing = useRef(false)

  // Передаёт новое значение родителю и запоминает выделение.
  function change(value, start, end) {
    const next = composing.current ? { value, start, end } : maskAmount(value, start, end)
    selection.current = next
    onValueChange(next.value)
  }

  useLayoutEffect(() => {
    if (selection.current && input.current === document.activeElement) {
      input.current.setSelectionRange(selection.current.start, selection.current.end)
      selection.current = null
    }
  })

  useEffect(() => {
    const field = input.current
    // Удаляет цифру вместе с разделителем, не оставляя курсор на месте.
    function beforeInput(event) {
      if (event.isComposing || !event.cancelable || field.selectionStart !== field.selectionEnd || !/^\d[\d ]*$/.test(field.value)) return
      const cursor = field.selectionStart
      const backward = event.inputType === 'deleteContentBackward' && field.value[cursor - 1] === ' '
      const forward = event.inputType === 'deleteContentForward' && field.value[cursor] === ' '
      if (!backward && !forward) return
      event.preventDefault()
      const start = backward ? cursor - 2 : cursor
      const end = backward ? cursor : cursor + 2
      change(field.value.slice(0, start) + field.value.slice(end), start, start)
    }
    field.addEventListener('beforeinput', beforeInput)
    return () => field.removeEventListener('beforeinput', beforeInput)
  })

  return <Input {...props} ref={(element) => { input.current = element; if (ref) ref.current = element }} type="text" inputMode="numeric" value={value} onChange={(event) => change(event.target.value, event.target.selectionStart, event.target.selectionEnd)} onCompositionStart={() => { composing.current = true }} onCompositionEnd={(event) => { composing.current = false; change(event.target.value, event.target.selectionStart, event.target.selectionEnd) }} className="min-h-12" />
}

export default MoneyInput
