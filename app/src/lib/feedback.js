// Возвращает ошибку имени или пустую строку для допустимого значения.
export function getFeedbackNameError(value) {
  const name = value.trim();
  if (name === "") {
    return "Введите имя.";
  } else if (Array.from(name).length > 80) {
    return "Имя — не больше 80 символов.";
  } else if (!/^\p{L}+(?:[ -]\p{L}+)*$/u.test(name)) {
    return "В имени допустимы только буквы, одиночные пробелы и дефисы между буквами.";
  } else if (Array.from(name.replace(/[ -]/g, "")).length < 2) {
    return "Имя должно содержать минимум две буквы.";
  } else {
    return "";
  }
}

// Возвращает первую ошибку E-mail или пустую строку для допустимого значения.
export function getFeedbackEmailError(value) {
  const email = value.trim();
  if (email === "") {
    return "";
  } else if (Array.from(email).length > 250) {
    return "E-mail — не больше 250 символов.";
  } else if (/\s/u.test(email)) {
    return "Введите E-mail без пробелов.";
  } else if (/\p{Script=Cyrillic}/u.test(email)) {
    return "Введите E-mail без кириллицы.";
  } else if (!/^[a-z0-9_%+-]+(?:\.[a-z0-9_%+-]+)*@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(email)) {
    return "Введите E-mail в формате name@example.com.";
  } else {
    return "";
  }
}

// Возвращает ошибку недопустимых символов или лишних цифр телефона.
export function getFeedbackPhoneInputError(value) {
  const phone = value.trim();
  if (!/^\+?[0-9() ]*$/.test(phone)) {
    return "В телефоне допустимы только цифры и знаки маски +7(ххх) ххх хх хх.";
  } else if (phone.replace(/\D/g, "").length > 11) {
    return "В телефоне должно быть не больше 11 цифр.";
  } else {
    return "";
  }
}

// Проверяет полный телефон, сохраняя ошибку отклонённой попытки ввода.
export function getFeedbackPhoneError(value, feedbackPhoneAttemptError = "") {
  const phone = value.trim();
  const inputError = getFeedbackPhoneInputError(phone);
  if (feedbackPhoneAttemptError !== "") {
    return feedbackPhoneAttemptError;
  } else if (inputError !== "") {
    return inputError;
  } else if (phone !== "" && !/^7[0-9]{10}$/.test(phone.replace(/\D/g, ""))) {
    return "Введите телефон в формате +7(ххх) ххх хх хх.";
  } else {
    return "";
  }
}

// Оформляет введённые цифры без подмены первой цифры и без заполнения пустого поля.
export function formatFeedbackPhone(value) {
  const digits = value.replace(/\D/g, "");
  if (digits === "") return value.trim() === "" ? "" : "+";
  let formatted = "+" + digits[0];
  if (digits.length > 1) formatted += "(" + digits.slice(1, 4);
  if (digits.length >= 4) formatted += ") ";
  if (digits.length > 4) formatted += digits.slice(4, 7);
  if (digits.length > 7) formatted += " " + digits.slice(7, 9);
  if (digits.length > 9) formatted += " " + digits.slice(9, 11);
  return formatted;
}

// Находит положение курсора после заданного количества цифр маски.
export function getFeedbackPhoneCaret(value, digitCount) {
  let passedDigits = 0;
  for (let index = 0; index < value.length; index += 1) {
    if (/[0-9]/.test(value[index])) passedDigits += 1;
    if (passedDigits === digitCount && /[0-9]/.test(value[index])) {
      let position = index + 1;
      while (position < value.length && !/[0-9]/.test(value[position])) position += 1;
      return position;
    }
  }
  return digitCount === 0 ? Math.min(1, value.length) : value.length;
}

// Возвращает ошибку длины сообщения или пустую строку для допустимого значения.
export function getFeedbackMessageError(value) {
  const message = value.trim();
  if (Array.from(message).length > 400) {
    return "Сообщение — не больше 400 символов.";
  } else {
    return "";
  }
}
