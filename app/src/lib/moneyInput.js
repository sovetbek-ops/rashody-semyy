// Расставляет пробелы и пересчитывает выделение относительно цифр.
export function maskAmount(value, start = value.length, end = start) {
  if (!/^[\d \u00a0\u202f]*$/.test(value)) return { value, start, end }
  const formatted = value.replace(/[ \u00a0\u202f]/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  // Находит прежнее место курсора в отформатированной строке.
  function position(offset) {
    const digits = value.slice(0, offset).replace(/[ \u00a0\u202f]/g, '').length
    let index = 0
    let seen = 0
    while (index < formatted.length && seen < digits) {
      if (formatted[index] !== ' ') seen += 1
      index += 1
    }
    return index
  }
  return { value: formatted, start: position(start), end: position(end) }
}
