"use strict";

const tips = [
  "Записывайте расходы сразу после покупки.",
  "Планируйте обязательные платежи заранее.",
  "Проверяйте семейный бюджет каждую неделю.",
  "Сравнивайте расходы за текущий и прошлый месяцы.",
  "Откладывайте часть дохода на семейные цели.",
  "Мой совет обсуждайте семейные расходы вместе и планируйте бюджет всей семьёй"
];
let tipIndex = 0;

// Показывает приветствие по местному часу и случайный совет о семейных расходах.
function showGreeting() {
  const hour = new Date().getHours();
  let greeting = "";
  if (hour < 12) {
    greeting = "Доброе утро";
  } else if (hour < 18) {
    greeting = "Добрый день";
  } else {
    greeting = "Добрый вечер";
  }

  tipIndex = Math.floor(Math.random() * tips.length);
  document.getElementById("greeting").textContent = greeting;
  document.getElementById("daily-tip").textContent = "Совет дня: " + tips[tipIndex];
}

// Показывает следующий совет, а после последнего возвращается к первому.
function showNextTip() {
  tipIndex = tipIndex + 1;
  if (tipIndex >= tips.length) {
    tipIndex = 0;
  }
  document.getElementById("daily-tip").textContent = "Совет дня: " + tips[tipIndex];
}

showGreeting();
document.getElementById("next-tip").addEventListener("click", showNextTip);

// Показывает количество символов в комментарии и его предел.
function updateCommentCount() {
  const comment = document.getElementById("comment");
  const counter = document.getElementById("comment-count");
  counter.textContent = comment.value.length + " / " + comment.maxLength;
}

document.getElementById("comment").addEventListener("input", updateCommentCount);
updateCommentCount();

// Сворачивает или разворачивает содержимое раздела и обновляет его кнопку.
function toggleSectionContent(event) {
  const button = event.currentTarget;
  const content = document.getElementById(button.getAttribute("aria-controls"));

  if (content.hidden) {
    content.hidden = false;
    button.textContent = "Свернуть";
    button.setAttribute("aria-expanded", "true");
  } else {
    content.hidden = true;
    button.textContent = "Развернуть";
    button.setAttribute("aria-expanded", "false");
  }
}

// Возвращает ошибку имени или пустую строку для допустимого значения.
function getFeedbackNameError(value) {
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

// Показывает ошибку имени и обновляет отметку доступности поля.
function validateFeedbackName() {
  const name = document.getElementById("feedback-name");
  const error = getFeedbackNameError(name.value);
  document.getElementById("feedback-name-error").textContent = error;
  name.setAttribute("aria-invalid", error === "" ? "false" : "true");
  return error === "";
}

// Возвращает первую ошибку E-mail или пустую строку для допустимого значения.
function getFeedbackEmailError(value) {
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

// Показывает ошибку E-mail и обновляет отметку доступности поля.
function validateFeedbackEmail() {
  const email = document.getElementById("feedback-contact");
  const error = getFeedbackEmailError(email.value);
  document.getElementById("feedback-contact-error").textContent = error;
  email.setAttribute("aria-invalid", error === "" ? "false" : "true");
  return error === "";
}

let feedbackPhoneAttemptError = "";
let feedbackPhoneValue = "";
let feedbackPhoneSelectionStart = 0;
let feedbackPhoneSelectionEnd = 0;

// Возвращает ошибку недопустимых символов или лишних цифр телефона.
function getFeedbackPhoneInputError(value) {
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
function getFeedbackPhoneError(value) {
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

// Показывает ошибку телефона и обновляет отметку доступности поля.
function validateFeedbackPhone() {
  const phone = document.getElementById("feedback-phone");
  const error = getFeedbackPhoneError(phone.value);
  document.getElementById("feedback-phone-error").textContent = error;
  phone.setAttribute("aria-invalid", error === "" ? "false" : "true");
  return error === "";
}

// Оформляет введённые цифры без подмены первой цифры и без заполнения пустого поля.
function formatFeedbackPhone(value) {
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
function getFeedbackPhoneCaret(value, digitCount) {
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

// Сохраняет последнее допустимое содержимое телефона и выделение для отмены неверного ввода.
function rememberFeedbackPhone() {
  const phone = document.getElementById("feedback-phone");
  feedbackPhoneValue = phone.value;
  feedbackPhoneSelectionStart = phone.selectionStart;
  feedbackPhoneSelectionEnd = phone.selectionEnd;
}

// Показывает устойчивую ошибку отклонённого ввода без изменения номера.
function rejectFeedbackPhoneInput(error) {
  feedbackPhoneAttemptError = error;
  document.getElementById("feedback-status").textContent = "";
  validateFeedbackPhone();
}

// Применяет допустимую правку телефона и возвращает курсор к редактируемым цифрам.
function applyFeedbackPhone(value, caret) {
  const phone = document.getElementById("feedback-phone");
  const digitCount = value.slice(0, caret).replace(/\D/g, "").length;
  phone.value = formatFeedbackPhone(value);
  const position = getFeedbackPhoneCaret(phone.value, digitCount);
  phone.setSelectionRange(position, position);
  feedbackPhoneAttemptError = "";
  document.getElementById("feedback-status").textContent = "";
  if (document.getElementById("feedback-phone-error").textContent !== "") validateFeedbackPhone();
  rememberFeedbackPhone();
}

// Проверяет замену выделенного фрагмента телефона до изменения поля.
function replaceFeedbackPhone(text) {
  const phone = document.getElementById("feedback-phone");
  const start = phone.selectionStart;
  const value = phone.value.slice(0, start) + text + phone.value.slice(phone.selectionEnd);
  const error = getFeedbackPhoneInputError(value);
  if (error !== "") {
    rejectFeedbackPhoneInput(error);
  } else {
    applyFeedbackPhone(value, start + text.length);
  }
}

// Обрабатывает набор и удаление ближайшей цифры, пропуская знаки оформления маски.
function checkFeedbackPhoneInput(event) {
  const phone = event.currentTarget;
  rememberFeedbackPhone();
  if (event.isComposing || !event.cancelable) return;
  if (event.inputType.startsWith("insert") && typeof event.data === "string") {
    event.preventDefault();
    replaceFeedbackPhone(event.data);
  } else if (event.inputType === "deleteContentBackward" || event.inputType === "deleteContentForward") {
    event.preventDefault();
    let start = phone.selectionStart;
    let end = phone.selectionEnd;
    if (start === end && event.inputType === "deleteContentBackward") {
      while (start > 0 && !/[0-9]/.test(phone.value[start - 1])) start -= 1;
      if (start > 0) start -= 1;
    } else if (start === end) {
      while (end < phone.value.length && !/[0-9]/.test(phone.value[end])) end += 1;
      if (end < phone.value.length) end += 1;
    }
    applyFeedbackPhone(phone.value.slice(0, start) + phone.value.slice(end), start);
  }
}

// Проверяет вставку целиком и сохраняет прежний номер при неверном содержимом.
function pasteFeedbackPhone(event) {
  event.preventDefault();
  rememberFeedbackPhone();
  replaceFeedbackPhone(event.clipboardData.getData("text"));
}

// Обрабатывает ввод без отменяемого beforeinput, включая автозаполнение и вырезание.
function updateFeedbackPhone() {
  const phone = document.getElementById("feedback-phone");
  const error = getFeedbackPhoneInputError(phone.value);
  if (error !== "") {
    phone.value = feedbackPhoneValue;
    phone.setSelectionRange(feedbackPhoneSelectionStart, feedbackPhoneSelectionEnd);
    rejectFeedbackPhoneInput(error);
  } else {
    applyFeedbackPhone(phone.value, phone.selectionStart);
  }
}

// Показывает оставшееся количество символов по правилам проверки сообщения.
function updateFeedbackMessageCount() {
  const message = document.getElementById("feedback-message").value.trim();
  const remaining = Math.max(0, 400 - Array.from(message).length);
  document.getElementById("feedback-message-count").textContent = `Осталось ${remaining} из 400`;
}

// Возвращает ошибку длины сообщения или пустую строку для допустимого значения.
function getFeedbackMessageError(value) {
  const message = value.trim();
  if (Array.from(message).length > 400) {
    return "Сообщение — не больше 400 символов.";
  } else {
    return "";
  }
}

// Показывает ошибку сообщения и обновляет отметку доступности поля.
function validateFeedbackMessage() {
  const message = document.getElementById("feedback-message");
  const error = getFeedbackMessageError(message.value);
  document.getElementById("feedback-message-error").textContent = error;
  message.setAttribute("aria-invalid", error === "" ? "false" : "true");
  return error === "";
}

// Проверяет все четыре поля перед подтверждением и сохраняет ввод при ошибке.
function submitFeedback(event) {
  event.preventDefault();
  const status = document.getElementById("feedback-status");
  status.textContent = "";
  const nameValid = validateFeedbackName();
  const emailValid = validateFeedbackEmail();
  const phoneValid = validateFeedbackPhone();
  const messageValid = validateFeedbackMessage();
  if (nameValid && emailValid && phoneValid && messageValid) {
    status.textContent = "Спасибо, сообщение получено";
    event.currentTarget.reset();
    updateFeedbackMessageCount();
    feedbackPhoneAttemptError = "";
    rememberFeedbackPhone();
  } else if (!nameValid) {
    document.getElementById("feedback-name").focus();
  } else if (!emailValid) {
    document.getElementById("feedback-contact").focus();
  } else if (!phoneValid) {
    document.getElementById("feedback-phone").focus();
  } else {
    document.getElementById("feedback-message").focus();
  }
}

// Убирает старое подтверждение и повторно проверяет исправляемое поле с ошибкой.
function updateFeedback(event) {
  document.getElementById("feedback-status").textContent = "";
  if (event.target.id === "feedback-name" && document.getElementById("feedback-name-error").textContent !== "") {
    validateFeedbackName();
  } else if (event.target.id === "feedback-contact" && document.getElementById("feedback-contact-error").textContent !== "") {
    validateFeedbackEmail();
  } else if (event.target.id === "feedback-message" && document.getElementById("feedback-message-error").textContent !== "") {
    validateFeedbackMessage();
  }
}

// Предупреждает о попытке превысить ограничение длины имени.
function showFeedbackNameLimitWarning() {
  document.getElementById("feedback-status").textContent = "";
  document.getElementById("feedback-name-error").textContent = "Имя — не больше 80 символов.";
}

// Показывает предупреждение перед вводом символов сверх лимита имени.
function checkFeedbackNameInput(event) {
  const name = event.currentTarget;
  if (typeof event.data === "string" && event.inputType.startsWith("insert")) {
    const nextLength = name.value.length - (name.selectionEnd - name.selectionStart) + event.data.length;
    if (nextLength > name.maxLength) {
      event.preventDefault();
      showFeedbackNameLimitWarning();
    }
  }
}

// Ограничивает вставку в имя доступной длиной и предупреждает о лишних символах.
function checkFeedbackNamePaste(event) {
  const name = event.currentTarget;
  const text = event.clipboardData.getData("text");
  const availableLength = name.maxLength - name.value.length + name.selectionEnd - name.selectionStart;
  if (text.length > availableLength) {
    event.preventDefault();
    name.setRangeText(text.slice(0, availableLength), name.selectionStart, name.selectionEnd, "end");
    showFeedbackNameLimitWarning();
  }
}

document.getElementById("feedback-name").addEventListener("beforeinput", checkFeedbackNameInput);
document.getElementById("feedback-name").addEventListener("paste", checkFeedbackNamePaste);
document.getElementById("feedback-phone").addEventListener("beforeinput", checkFeedbackPhoneInput);
document.getElementById("feedback-phone").addEventListener("paste", pasteFeedbackPhone);
document.getElementById("feedback-phone").addEventListener("input", updateFeedbackPhone);
document.getElementById("feedback-form").addEventListener("submit", submitFeedback);
document.getElementById("feedback-form").addEventListener("input", updateFeedback);
document.getElementById("feedback-message").addEventListener("input", updateFeedbackMessageCount);
updateFeedbackMessageCount();

document.getElementById("toggle-recent-expenses").addEventListener("click", toggleSectionContent);
document.getElementById("toggle-overview-budget").addEventListener("click", toggleSectionContent);

// Настройка оформления хранится отдельно от финансовых документов.
// Настраивает выбор и сохранение темы оформления.
(() => {
  const key = "family-theme-v1";
  const choices = document.querySelectorAll("[data-theme-choice]");
  const status = document.getElementById("theme-status");
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  let preference = "system";
  try {
    const saved = localStorage.getItem(key);
    if (["system", "light", "dark"].includes(saved)) preference = saved;
  } catch {
    // Если чтение запрещено, начинаем с темы устройства.
  }
  // Применяет выбранную тему и обновляет кнопки выбора.
  const apply = () => {
    document.documentElement.dataset.theme = preference === "system"
      ? (system.matches ? "dark" : "light") : preference;
    // Отмечает кнопку действующей темы.
    choices.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.themeChoice === document.documentElement.dataset.theme));
    });
  };
  apply();
  system.addEventListener("change", apply);
  // Подключает кнопки темы и сохраняет выбранное оформление.
  choices.forEach((button) => button.addEventListener("click", () => {
    preference = button.dataset.themeChoice;
    apply();
    try {
      localStorage.setItem(key, preference);
      status.hidden = true;
      status.textContent = "";
    } catch {
      status.textContent = "Тема выбрана до закрытия страницы. Сохранить выбор не удалось.";
      status.hidden = false;
    }
  }));
})();

// Настраивает учёт расходов, бюджетов, доходов, платежей и накоплений.
(() => {
  const STORAGE_KEY = "family-expenses-v1";
  const BUDGET_KEY = "family-budgets-v1";
  const DAILY_KEY = "family-daily-budgets-v1";
  const SAVINGS_KEY = "family-savings-v1";
  const INCOME_KEY = "family-incomes-v1";
  const OBLIGATION_KEY = "family-obligations-v1";
  let categories = [];
  let daily = { version: 1, articles: [], expenses: [], legacyBudgets: {} };
  // Возвращает название статьи, находя её по идентификатору.
  const categoryName = (id) => daily.articles.find((article) => article.id === id)?.name || "Статья недоступна";
  // Находит элемент страницы по идентификатору.
  const byId = (id) => document.getElementById(id);

  // Разделяем тысячи, сохраняя позицию выделения относительно цифр.
  ["amount", "article-amount"].forEach((id) => {
    const field = byId(id);
    // Разделяет тысячи пробелами, сохраняя положение выделения.
    const formatInput = () => {
      const value = field.value;
      if (!/^[\d \u00a0\u202f]*$/.test(value)) return;
      const digits = value.replace(/[ \u00a0\u202f]/g, "");
      const formatted = digits.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
      if (value === formatted) return;
      // Вычисляет положение курсора после добавления пробелов.
      const position = (offset) => {
        const count = value.slice(0, offset).replace(/[ \u00a0\u202f]/g, "").length;
        let index = 0;
        let seen = 0;
        while (index < formatted.length && seen < count) {
          if (formatted[index] !== " ") seen++;
          index++;
        }
        return index;
      };
      const start = position(field.selectionStart);
      const end = position(field.selectionEnd);
      const direction = field.selectionDirection;
      field.value = formatted;
      field.setSelectionRange(start, end, direction);
    };
    // Форматирует сумму после завершённого ввода.
    field.addEventListener("input", (event) => {
      if (!event.isComposing) formatInput();
    });
    // Удаляет цифру вместе с соседним разделителем тысяч.
    field.addEventListener("beforeinput", (event) => {
      if (event.isComposing || !event.cancelable || field.selectionStart !== field.selectionEnd ||
          !/^\d[\d ]*$/.test(field.value)) return;
      const cursor = field.selectionStart;
      const backward = event.inputType === "deleteContentBackward" && field.value[cursor - 1] === " ";
      const forward = event.inputType === "deleteContentForward" && field.value[cursor] === " ";
      if (!backward && !forward) return;
      event.preventDefault();
      field.setRangeText("", backward ? cursor - 2 : cursor, backward ? cursor : cursor + 2, "end");
      field.dispatchEvent(new Event("input", { bubbles: true }));
    });
    field.addEventListener("compositionend", formatInput);
  });

  const views = {
    overview: ["Обзор", "Расходы семьи за текущий месяц."],
    expenses: ["Траты", "Записывайте расходы и выбирайте период просмотра."],
    budget: ["Бюджет", "Планируйте расходы и следите за лимитами месяца."],
    savings: ["Накопления", "Деньги на цели учитываются отдельно от расходов"],
    incomes: ["Доходы", "Записывайте поступления семьи из любых источников."],
    obligations: ["Обязательные платежи", "Планируйте обязательные расходы семьи."]
  };

  const menuToggle = byId("menu-toggle");
  const menu = byId("section-menu");
  // Открывает или закрывает меню разделов.
  function setMenuOpen(open) {
    menuToggle.setAttribute("aria-expanded", String(open));
    menu.inert = !open;
    menu.classList.toggle("is-open", open);
  }
  // Переключает состояние меню по нажатию кнопки.
  menuToggle.addEventListener("click", () => {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
  });
  // Закрывает меню клавишей Escape и возвращает фокус на кнопку.
  document.querySelector(".sidebar").addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      event.preventDefault();
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  // Показывает выбранный раздел и переводит фокус на его заголовок или сумму.
  function showView(view, focusAmount = false) {
    if (!views[view]) return;
    setMenuOpen(false);
    refreshData();
    // Скрывает все разделы, кроме выбранного.
    Object.keys(views).forEach((name) => { byId(`view-${name}`).hidden = name !== view; });
    // Отмечает текущий раздел в навигации.
    document.querySelectorAll(".nav-button").forEach((button) => {
      if (button.dataset.view === view) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
    byId("page-title").textContent = views[view][0];
    byId("page-description").textContent = views[view][1];
    (focusAmount ? byId("amount") : byId("page-title")).focus();
  }

  // Подключает переходы по кнопкам разделов.
  document.querySelectorAll("[data-view]").forEach((button) => {
    // Открывает раздел, указанный на кнопке.
    button.addEventListener("click", () => showView(button.dataset.view));
  });
  // Подключает кнопки быстрого добавления траты.
  document.querySelectorAll("[data-open-expense]").forEach((button) => {
    // Открывает раздел трат и переводит фокус на сумму.
    button.addEventListener("click", () => showView("expenses", true));
  });
  const form = byId("expense-form");
  const start = byId("period-start");
  const end = byId("period-end");
  let expenses = [];
  let storageReadable = false;
  let selectedExpense = null;
  let savedSnapshot = null;
  let activePeriod = "all";
  let budgetsReadable = false;
  let expenseWritePending = false;
  let editArticleId = null;
  let editArticleSnapshot = null;
  let editArticleConflict = false;
  let articleAction = null;
  let dateEdited = false;
  let renderedExpenses = [];
  let renderedSelection = null;
  let renderedStorageReadable = true;
  let renderedExpenseNames = "";
  let savings = { version: 1, goals: [] };
  let savingsReadable = true;
  let savingsWritePending = false;
  let renderedSavings = null;
  let renderedSavingsDay = "";
  let depositGoalId = null;
  let historyGoalId = null;
  let withdrawGoalId = null;
  let withdrawConfirmation = null;
  let withdrawNotice = "";
  let editGoalId = null;
  let editSnapshot = null;
  let editConflict = false;
  let deleteGoalId = null;
  let deleteSnapshot = null;
  let deleteConflict = false;
  let incomes = { version: 1, records: [] };
  let incomesReadable = true;
  let incomeWritePending = false;
  let renderedIncomes = null;
  let incomeActivePeriod = "all";
  let incomeDateEdited = false;
  const incomeStart = byId("income-period-start");
  const incomeEnd = byId("income-period-end");
  const incomeFields = ["income-name", "income-amount", "income-date", "income-comment"];
  const incomeEditFields = ["income-edit-name", "income-edit-amount", "income-edit-date", "income-edit-comment"];
  let incomeEditId = null;
  let incomeEditSnapshot = null;
  let incomeEditConflict = false;
  let incomeDeleteId = null;
  let incomeDeleteSnapshot = null;
  let incomeDeleteConflict = false;

  // Обновляет доступность удаления дохода и сообщение о конфликте.
  function renderIncomeDelete() {
    // Находит доход, выбранный для удаления.
    const record = incomesReadable ? incomes.records.find((item) => item.id === incomeDeleteId) : null;
    if (incomeDeleteId !== null && incomesReadable && (!record || JSON.stringify(record) !== incomeDeleteSnapshot)) {
      incomeDeleteConflict = true;
    }
    byId("confirm-income-delete").disabled = incomeWritePending || !incomesReadable || incomeDeleteConflict;
    byId("cancel-income-delete").disabled = incomeWritePending;
    byId("income-delete-state").textContent = incomeDeleteId === null ? "" : !incomesReadable
      ? "Доходы недоступны. Удаление приостановлено. Попробуйте обновить страницу."
      : incomeDeleteConflict ? record
        ? "Доход изменился. Откройте удаление заново и проверьте данные."
        : "Этот доход уже удалён. Повторное удаление недоступно."
      : "";
  }

  // Закрывает подтверждение удаления дохода и очищает его состояние.
  function closeIncomeDelete() {
    const id = incomeDeleteId;
    incomeDeleteId = null;
    incomeDeleteSnapshot = null;
    incomeDeleteConflict = false;
    byId("income-delete-editor").hidden = true;
    byId("income-delete-name").textContent = "";
    byId("income-delete-details").textContent = "";
    byId("income-delete-comment").textContent = "";
    renderIncomeDelete();
    return id;
  }

  // Открывает подтверждение удаления выбранного дохода.
  function openIncomeDelete(id) {
    if (incomeWritePending) return;
    loadIncomes();
    renderIncomes();
    // Находит доход для показа подтверждения удаления.
    const record = incomesReadable ? incomes.records.find((item) => item.id === id) : null;
    if (!record) return;
    incomeDeleteId = id;
    incomeDeleteSnapshot = JSON.stringify(record);
    incomeDeleteConflict = false;
    byId("income-status").textContent = "";
    byId("income-delete-name").textContent = record.name;
    byId("income-delete-details").textContent = `${money(record.amount)} · ${displayDate(record.date)}`;
    byId("income-delete-comment").textContent = record.comment;
    byId("income-delete-comment").hidden = !record.comment;
    byId("income-delete-editor").hidden = false;
    renderIncomeDelete();
    byId("cancel-income-delete").focus();
  }

  // Отменяет удаление дохода и возвращает фокус в историю.
  byId("cancel-income-delete").addEventListener("click", () => {
    if (incomeWritePending || incomeDeleteId === null) return;
    const id = closeIncomeDelete();
    if (!byId("view-incomes").hidden) {
      (byId(`income-delete-${id}`) || byId("income-history-heading")).focus();
    }
  });
  // Сохраняет подтверждённое удаление дохода с защитой от одновременной записи.
  byId("confirm-income-delete").addEventListener("click", async () => {
    if (incomeWritePending || incomeDeleteId === null || incomeDeleteConflict || !incomesReadable) return;
    const id = incomeDeleteId;
    byId("income-status").textContent = "";
    incomeWritePending = true;
    let removed = false;
    renderIncomes();
    try {
      // Проверяет актуальность дохода и удаляет его из хранилища.
      const remove = () => {
        loadIncomes();
        renderIncomeDelete();
        if (!incomesReadable || incomeDeleteConflict) return;
        // Оставляет все доходы, кроме удаляемого.
        const next = { version: 1, records: incomes.records.filter((record) => record.id !== id) };
        localStorage.setItem(INCOME_KEY, JSON.stringify(next));
        incomes = next;
        closeIncomeDelete();
        if (incomeEditId === id) closeIncomeEdit();
        removed = true;
        byId("income-status").textContent = "Доход удалён";
      };
      if (navigator.locks?.request) await navigator.locks.request(INCOME_KEY, remove);
      else remove();
    } catch {
      incomeStorageError("Не удалось сохранить удаление дохода. Запись осталась в истории. Попробуйте снова.");
    } finally {
      incomeWritePending = false;
      renderIncomes();
      if (removed && !byId("view-incomes").hidden) byId("income-history-heading").focus();
    }
  });

  // Обновляет форму изменения дохода и предупреждение о конфликте.
  function renderIncomeEdit() {
    // Находит доход, открытый для изменения.
    const record = incomesReadable ? incomes.records.find((item) => item.id === incomeEditId) : null;
    if (incomeEditId !== null && incomesReadable && (!record || JSON.stringify(record) !== incomeEditSnapshot)) {
      incomeEditConflict = true;
    }
    // Блокирует поля изменения дохода на время записи.
    incomeEditFields.forEach((id) => { byId(id).disabled = incomeWritePending; });
    byId("save-income-edit").disabled = incomeWritePending || !incomesReadable || incomeEditConflict;
    byId("cancel-income-edit").disabled = incomeWritePending;
    byId("income-edit-state").textContent = incomeEditId === null ? "" : !incomesReadable
      ? "Доходы недоступны. Изменения приостановлены, введённые поля оставлены."
      : incomeEditConflict ? record
        ? "Доход изменился в другой вкладке. Откройте его заново и проверьте данные. Введённые поля оставлены."
        : "Доход удалён в другой вкладке. Введённые поля оставлены, сохранить их в эту запись нельзя."
      : "";
    const date = byId("income-edit-date").value;
    byId("income-edit-date-display").textContent = validDate(date) ? displayDate(date) : "";
  }

  // Возвращает фокус на кнопку изменения дохода или заголовок истории.
  function focusIncomeEditAction(id) {
    if (!byId("view-incomes").hidden) {
      (byId(`income-edit-${id}`) || byId("income-history-heading")).focus();
    }
  }

  // Закрывает форму изменения дохода и очищает её состояние.
  function closeIncomeEdit() {
    const id = incomeEditId;
    incomeEditId = null;
    incomeEditSnapshot = null;
    incomeEditConflict = false;
    byId("income-edit-editor").hidden = true;
    byId("income-edit-form").reset();
    // Убирает ошибки полей изменения дохода.
    incomeEditFields.forEach((field) => fieldError(field, ""));
    renderIncomeEdit();
    return id;
  }

  // Открывает форму изменения выбранного дохода.
  function openIncomeEdit(id) {
    if (incomeWritePending) return;
    loadIncomes();
    renderIncomes();
    // Находит доход для заполнения формы изменения.
    const record = incomesReadable ? incomes.records.find((item) => item.id === id) : null;
    if (!record) return;
    incomeEditId = id;
    incomeEditSnapshot = JSON.stringify(record);
    incomeEditConflict = false;
    byId("income-status").textContent = "";
    byId("income-edit-original").textContent = `${record.name} · ${money(record.amount)} · ${displayDate(record.date)}`;
    byId("income-edit-name").value = record.name;
    byId("income-edit-amount").value = String(record.amount).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    byId("income-edit-date").value = record.date;
    byId("income-edit-comment").value = record.comment;
    // Убирает прежние ошибки полей изменения дохода.
    incomeEditFields.forEach((field) => fieldError(field, ""));
    byId("income-edit-editor").hidden = false;
    renderIncomeEdit();
    byId("income-edit-name").focus();
  }

  byId("income-edit-date").addEventListener("input", renderIncomeEdit);
  // Отменяет изменение дохода и возвращает фокус на его кнопку.
  byId("cancel-income-edit").addEventListener("click", () => {
    if (incomeWritePending || incomeEditId === null) return;
    const id = closeIncomeEdit();
    focusIncomeEditAction(id);
  });
  // Проверяет и сохраняет изменения дохода.
  byId("income-edit-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (incomeWritePending || incomeEditId === null || incomeEditConflict || !incomesReadable) return;
    updateIncomeDates();
    byId("income-status").textContent = "";
    const name = byId("income-edit-name").value.trim();
    const amount = parseAmount(byId("income-edit-amount").value);
    const date = byId("income-edit-date").value;
    const comment = byId("income-edit-comment").value.trim();
    fieldError("income-edit-name", !name || Array.from(name).length > 100 ? "Введите название от 1 до 100 символов." : "");
    fieldError("income-edit-amount", amount === null ? "Введите положительную целую сумму до 9 007 199 254 740 991 ₸." : "");
    fieldError("income-edit-date", validDate(date) ? "" : "Укажите корректную дату.");
    fieldError("income-edit-comment", Array.from(comment).length > 1000 ? "Комментарий — не больше 1 000 символов." : "");
    // Находит первое неверно заполненное поле дохода.
    const invalid = incomeEditFields.find((id) => byId(id).getAttribute("aria-invalid") === "true");
    if (invalid) { byId(invalid).focus(); return; }
    const id = incomeEditId;
    incomeWritePending = true;
    let saved = false;
    renderIncomes();
    try {
      // Проверяет актуальность дохода и записывает его изменения.
      const edit = () => {
        loadIncomes();
        renderIncomeEdit();
        if (!incomesReadable || incomeEditConflict) return;
        // Заменяет изменяемый доход в списке записей.
        const next = { version: 1, records: incomes.records.map((record) =>
          record.id === id ? { ...record, name, amount, date, comment } : record) };
        localStorage.setItem(INCOME_KEY, JSON.stringify(next));
        incomes = next;
        closeIncomeEdit();
        saved = true;
        byId("income-status").textContent = "Доход изменён";
      };
      if (navigator.locks?.request) await navigator.locks.request(INCOME_KEY, edit);
      else edit();
    } catch {
      incomeStorageError("Не удалось сохранить изменения дохода. Введённые поля оставлены. Попробуйте снова.");
    } finally {
      incomeWritePending = false;
      renderIncomes();
      if (saved) focusIncomeEditAction(id);
    }
  });

  const obligationFrequencies = { once: "Один раз", monthly: "Каждый месяц", quarterly: "Каждые 3 месяца", yearly: "Каждый год" };
  const obligationFields = ["obligation-name", "obligation-amount", "obligation-date", "obligation-frequency"];
  let obligations = { version: 1, rules: [], payments: [] };
  let obligationsReadable = true;
  let obligationWritePending = false;
  let obligationDateEdited = false;
  let obligationConfirmation = null;
  let renderedObligations = "";
  let obligationPaymentAction = null;
  let obligationScheduleReady = true;

  // Показывает распределение денег семьи за текущий месяц.
  function renderFamilyMoney(now = new Date()) {
    const month = localDate(now).slice(0, 7);
    // Выбирает доходы текущего месяца.
    const income = incomesReadable ? total(incomes.records.filter((item) => item.date.startsWith(month))) : null;
    // Выбирает траты текущего месяца.
    const spent = storageReadable ? total(expenses.filter((item) => item.date.startsWith(month))) : null;
    // Выбирает обязательные платежи, оплаченные в текущем месяце.
    const paid = obligationsReadable ? total(obligations.payments.filter((item) => item.status === "paid" && item.paidDate.startsWith(month))) : null;
    // Выбирает неоплаченные обязательные платежи.
    const reserved = obligationsReadable && obligationScheduleReady ? total(obligations.payments.filter((item) => item.status === "unpaid")) : null;
    const plan = budgetsReadable ? monthBudgetPlan(now) : null;
    const unspent = plan === null || spent === null ? null : plan > spent ? plan - spent : 0n;
    // Складывает остатки всех целей накопления.
    const saved = savingsReadable ? savings.goals.reduce((sum, goal) => {
      const balance = goalBalance(goal);
      return sum + (balance > 0n ? balance : 0n);
    }, 0n) : null;
    const allocated = [spent, unspent, paid, reserved, saved].includes(null) ? null : spent + unspent + paid + reserved + saved;
    const available = income === null || allocated === null ? null : income - allocated;
    // Обновляет показатели денег семьи в обзоре и бюджете.
    ["overview", "budget"].forEach((view) => {
      // Показывает каждый денежный показатель в выбранном разделе.
      Object.entries({ income, allocated, expenses: spent, unspent, paid, reserved, saved, available }).forEach(([name, amount]) => {
        // На обзоре обычные траты уже показаны в верхней карточке «Потрачено».
        if (view === "overview" && name === "expenses") return;
        const element = byId(`${view}-family-${name}`);
        const text = budgetMoney(amount);
        if (element.textContent !== text) element.textContent = text;
      });
      const warning = byId(`${view}-family-warning`);
      const warningText = available === null ? "Часть данных недоступна. Свободный остаток неизвестен." : available < 0n ? `Не хватает для распределения: ${money(-available)}` : "";
      if (warning.textContent !== warningText) warning.textContent = warningText;
      warning.hidden = !warningText;
    });
  }

  // Создаёт снимок платежа вместе с его правилом для проверки изменений.
  function obligationPaymentSnapshot(payment) {
    // Находит правило выбранного платежа.
    return JSON.stringify([payment, obligations.rules.find((rule) => rule.id === payment.ruleId)]);
  }

  // Создаёт снимок правила и его платежей перед удалением.
  function obligationDeleteSnapshot(ruleId) {
    return JSON.stringify([
      // Находит правило, выбранное для удаления.
      obligations.rules.find((rule) => rule.id === ruleId),
      // Выбирает все платежи удаляемого правила.
      obligations.payments.filter((payment) => payment.ruleId === ruleId)
    ]);
  }

  // Обновляет подтверждение оплаты или удаления обязательного платежа.
  function renderObligationPayment(now = new Date()) {
    byId("obligation-payment-editor").hidden = !obligationPaymentAction;
    if (!obligationPaymentAction) return;
    const action = obligationPaymentAction;
    // Находит платёж, открытый для подтверждения действия.
    const payment = obligationsReadable ? obligations.payments.find((item) => item.id === action.id) : null;
    if (obligationsReadable && (!payment || (action.remove ? obligationDeleteSnapshot(action.ruleId) : obligationPaymentSnapshot(payment)) !== action.snapshot)) action.stale = true;
    byId("obligation-payment-state").textContent = !obligationsReadable ? "Не удалось прочитать платежи. Действие приостановлено." : action.stale ? "Платёж изменён или удалён. Закройте подтверждение и откройте платёж заново." : "";
    byId("confirm-obligation-payment").disabled = obligationWritePending || !obligationsReadable || action.stale;
    byId("cancel-obligation-payment").disabled = obligationWritePending;
    byId("obligation-paid-date").disabled = obligationWritePending || action.cancel || action.remove;
    byId("obligation-paid-date").max = localDate(now);
    const date = byId("obligation-paid-date").value;
    byId("obligation-paid-date-display").textContent = validDate(date) ? `Выбрано: ${displayDate(date)}` : "";
  }

  // Открывает подтверждение оплаты платежа или удаления его правила.
  function openObligationPayment(id, remove = false) {
    if (obligationWritePending) return;
    loadObligations();
    // Находит выбранный обязательный платёж.
    const payment = obligationsReadable ? obligations.payments.find((item) => item.id === id) : null;
    if (!payment) { renderObligations(); return; }
    // Находит правило выбранного обязательного платежа.
    const rule = obligations.rules.find((item) => item.id === payment.ruleId);
    const cancel = payment.status === "paid";
    obligationPaymentAction = { id, ruleId: rule.id, cancel, remove, snapshot: remove ? obligationDeleteSnapshot(rule.id) : obligationPaymentSnapshot(payment), stale: false };
    byId("obligation-payment-heading").textContent = remove ? "Удалить обязательство?" : cancel ? "Отменить оплату?" : "Оплатить платёж?";
    byId("obligation-payment-details").textContent = `${rule.name} — ${money(payment.amount)}. Срок: ${displayDate(payment.date)}.${cancel ? ` Оплачен: ${displayDate(payment.paidDate)}.` : ""}`;
    byId("obligation-payment-note").textContent = cancel ? "Сумма вернётся в резерв и будет исключена из обязательных оплат месяца фактической оплаты." : "Оплата учтётся в деньгах семьи. Повторно добавлять её в «Траты» не нужно.";
    if (remove) {
      // Выбирает платежи выбранного правила.
      const payments = obligations.payments.filter((item) => item.ruleId === rule.id);
      // Выбирает неоплаченные и оплаченные платежи для итогов подтверждения.
      byId("obligation-payment-details").textContent = `${rule.name} · ${obligationFrequencies[rule.frequency]}. Платежей: ${payments.length}. Не оплачено: ${money(total(payments.filter((item) => item.status === "unpaid")))}. Оплачено: ${money(total(payments.filter((item) => item.status === "paid")))}.`;
      byId("obligation-payment-note").textContent = "Будут удалены все платежи этого обязательства, включая оплаченные. Новые повторения создаваться не будут. Восстановить удалённое нельзя. Неоплаченные суммы уйдут из резерва, оплаченные — из обязательных расходов по датам оплаты. Это исправление учёта, а не возврат денег.";
    }
    byId("obligation-paid-date-field").hidden = cancel || remove;
    byId("obligation-paid-date").value = localDate();
    fieldError("obligation-paid-date", "");
    byId("confirm-obligation-payment").textContent = remove ? "Удалить" : cancel ? "Отменить оплату" : "Оплатить";
    byId("obligation-status").textContent = "";
    renderObligations();
    byId("cancel-obligation-payment").focus();
  }

  // Возвращает фокус на действие с обязательным платежом.
  function focusObligationPayment(id, remove = false) {
    if (!byId("view-obligations").hidden) (byId(`obligation-${remove ? "delete" : "action"}-${id}`) || byId("obligation-list-heading")).focus();
  }

  // Обновляет список обязательных платежей после смены фильтра.
  byId("obligation-list-filter").addEventListener("change", () => renderObligations());
  // Обновляет подтверждение оплаты после изменения даты.
  byId("obligation-paid-date").addEventListener("input", () => renderObligationPayment());
  // Отменяет действие с обязательным платежом.
  byId("cancel-obligation-payment").addEventListener("click", () => {
    if (obligationWritePending || !obligationPaymentAction) return;
    const { id, remove } = obligationPaymentAction;
    obligationPaymentAction = null;
    renderObligations();
    focusObligationPayment(id, remove);
  });
  // Проверяет и сохраняет оплату платежа или удаление правила.
  byId("obligation-payment-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (obligationWritePending || !obligationPaymentAction || obligationPaymentAction.stale || !obligationsReadable) return;
    const action = obligationPaymentAction;
    const date = byId("obligation-paid-date").value;
    fieldError("obligation-paid-date", !action.remove && !action.cancel && (!validDate(date) || date > localDate()) ? "Укажите существующую дату не позже сегодняшней." : "");
    if (byId("obligation-paid-date").getAttribute("aria-invalid") === "true") { byId("obligation-paid-date").focus(); return; }
    obligationWritePending = true;
    renderObligations();
    let saved = false;
    try {
      // Проверяет актуальность данных и записывает действие с платежом.
      const change = () => {
        loadObligations();
        renderObligationPayment();
        if (!obligationsReadable || action.stale) return;
        if (!action.remove && !action.cancel && date > localDate()) {
          fieldError("obligation-paid-date", "Дата оплаты не должна быть в будущем.");
          return;
        }
        const updated = appendMissingObligationPayments(obligations);
        // Проверяет, появились ли новые платежи удаляемого правила.
        if (action.remove && updated.payments.some((payment) => payment.ruleId === action.ruleId && !obligations.payments.some((item) => item.id === payment.id))) {
          action.stale = true;
          return;
        }
        if (updated !== obligations) obligationScheduleReady = false;
        const next = action.remove ? {
          ...updated,
          // Оставляет все правила, кроме удаляемого.
          rules: updated.rules.filter((rule) => rule.id !== action.ruleId),
          // Оставляет платежи остальных правил.
          payments: updated.payments.filter((payment) => payment.ruleId !== action.ruleId)
        // Обновляет состояние выбранного платежа.
        } : { ...updated, payments: updated.payments.map((payment) => payment.id === action.id ? {
          ...payment, status: action.cancel ? "unpaid" : "paid", paidDate: action.cancel ? null : date, changeId: savingsId()
        } : payment) };
        localStorage.setItem(OBLIGATION_KEY, JSON.stringify(next));
        obligations = next;
        obligationScheduleReady = true;
        obligationPaymentAction = null;
        byId("obligation-status").textContent = action.remove ? "Обязательство удалено" : action.cancel ? "Оплата отменена" : "Платёж оплачен";
        saved = true;
      };
      if (navigator.locks?.request) await navigator.locks.request(OBLIGATION_KEY, change);
      else change();
    } catch {
      obligationStorageError(action.remove ? "Не удалось удалить обязательство. Данные не изменены, попробуйте снова." : "Не удалось сохранить оплату. Данные не изменены, попробуйте снова.");
    } finally {
      obligationWritePending = false;
      if (action.remove) render();
      else renderObligations();
      if (saved && action.remove && !byId("view-obligations").hidden) byId("obligation-list-heading").focus();
      else if (saved) focusObligationPayment(action.id);
      else if (!byId("view-obligations").hidden) byId("cancel-obligation-payment").focus();
    }
  });

  // Показывает или скрывает ошибку хранения обязательных платежей.
  function obligationStorageError(message) {
    byId("obligation-storage-error").textContent = message;
    byId("obligation-storage-error").hidden = !message;
  }

  // Загружает и проверяет обязательные платежи из хранилища.
  function loadObligations() {
    try {
      const raw = localStorage.getItem(OBLIGATION_KEY);
      const saved = raw === null ? { version: 1, rules: [], payments: [] } : JSON.parse(raw);
      const ruleIds = new Set();
      const paymentIds = new Set();
      const occurrences = new Set();
      if (!saved || saved.version !== 1 || !Array.isArray(saved.rules) || !Array.isArray(saved.payments) ||
        // Проверяет сохранённые правила обязательных платежей.
        !saved.rules.every((rule) => {
          if (!rule || typeof rule.id !== "string" || !rule.id || ruleIds.has(rule.id) ||
            typeof rule.name !== "string" || !rule.name.trim() || Array.from(rule.name).length > 100 ||
            !Number.isSafeInteger(rule.amount) || rule.amount <= 0 || !validDate(rule.date) ||
            !Object.hasOwn(obligationFrequencies, rule.frequency)) return false;
          ruleIds.add(rule.id);
          return true;
        // Проверяет сохранённые платежи и их связи с правилами.
        }) || !saved.payments.every((payment) => {
          if (!payment || typeof payment.id !== "string" || !payment.id || paymentIds.has(payment.id) ||
            !ruleIds.has(payment.ruleId) || !validDate(payment.date) ||
            !Number.isSafeInteger(payment.amount) || payment.amount <= 0 ||
            !["unpaid", "paid"].includes(payment.status) ||
            (payment.status === "paid" ? !validDate(payment.paidDate) : payment.paidDate !== null)) return false;
          const occurrence = `${payment.ruleId}:${payment.date}`;
          if (occurrences.has(occurrence)) return false;
          occurrences.add(occurrence);
          paymentIds.add(payment.id);
          return true;
        })) throw new Error("Invalid obligation data");
      obligations = saved;
      obligationsReadable = true;
      obligationStorageError("");
    } catch {
      obligationsReadable = false;
      obligationStorageError("Не удалось прочитать обязательные платежи. Изменения приостановлены, чтобы не потерять данные. Попробуйте обновить страницу.");
    }
  }

  // Always derive each occurrence from the original day, including after February.
  // Рассчитывает начальные даты обязательных платежей до текущего дня.
  function initialObligationDates(date, frequency, today) {
    const dates = [date];
    if (frequency === "once") return dates;
    const interval = { monthly: 1, quarterly: 3, yearly: 12 }[frequency];
    const [year, month, day] = date.split("-").map(Number);
    const firstMonth = year * 12 + month - 1;
    const [currentYear, currentMonth] = today.split("-").map(Number);
    const lastMonth = currentYear * 12 + currentMonth - 1;
    for (let target = firstMonth + interval; target <= lastMonth; target += interval) {
      const targetYear = Math.floor(target / 12);
      const targetMonth = target % 12 + 1;
      const leap = targetYear % 4 === 0 && (targetYear % 100 !== 0 || targetYear % 400 === 0);
      const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
      dates.push(`${String(targetYear).padStart(4, "0")}-${String(targetMonth).padStart(2, "0")}-${String(Math.min(day, days[targetMonth - 1])).padStart(2, "0")}`);
    }
    return dates;
  }

  // Rebuild expected dates from the original rule; existing paid and unpaid
  // occurrences both occupy their dates, including after moving the clock back.
  // Добавляет недостающие обязательные платежи по правилам расписания.
  function appendMissingObligationPayments(saved, now = new Date()) {
    const today = localDate(now);
    // Собирает уже существующие сочетания правила и даты платежа.
    const occurrences = new Set(saved.payments.map((payment) => `${payment.ruleId}:${payment.date}`));
    // Собирает занятые идентификаторы правил и платежей.
    const ids = new Set([...saved.rules, ...saved.payments].map((item) => item.id));
    const added = [];
    // Обрабатывает каждое правило расписания платежей.
    saved.rules.forEach((rule) => {
      // Добавляет платёж для отсутствующей даты правила.
      initialObligationDates(rule.date, rule.frequency, today).forEach((date) => {
        const key = `${rule.id}:${date}`;
        if (occurrences.has(key)) return;
        let id;
        do { id = savingsId(); } while (ids.has(id));
        ids.add(id);
        occurrences.add(key);
        added.push({ id, ruleId: rule.id, amount: rule.amount, date, status: "unpaid", paidDate: null });
      });
    });
    return added.length ? { ...saved, payments: [...saved.payments, ...added] } : saved;
  }

  // Синхронизирует расписание обязательных платежей с текущей датой.
  async function synchronizeObligationSchedule(now = new Date()) {
    if (obligationWritePending || !obligationsReadable) return;
    // Avoid rewriting storage or rebuilding controls when nothing is due.
    if (appendMissingObligationPayments(obligations, now) === obligations) {
      obligationScheduleReady = true;
      return;
    }
    obligationWritePending = true;
    obligationScheduleReady = false;
    renderObligations(now);
    try {
      // Загружает расписание и сохраняет недостающие платежи.
      const synchronize = () => {
        loadObligations();
        if (!obligationsReadable) return;
        const next = appendMissingObligationPayments(obligations);
        if (next !== obligations) localStorage.setItem(OBLIGATION_KEY, JSON.stringify(next));
        obligations = next;
        obligationScheduleReady = true;
      };
      if (navigator.locks?.request) await navigator.locks.request(OBLIGATION_KEY, synchronize);
      else synchronize();
    } catch {
      obligationStorageError("Не удалось создать платежи за новые месяцы. Резерв и свободный остаток пока неизвестны. Попробуйте обновить страницу.");
    } finally {
      obligationWritePending = false;
      // Refresh every date-dependent view after waiting for the write lock.
      // A failed schedule is retried by the next refresh, not recursively here.
      render(new Date(), false);
    }
  }

  // Показывает форму и список обязательных платежей.
  function renderObligations(now = new Date()) {
    renderFamilyMoney(now);
    renderObligationPayment(now);
    const today = localDate(now);
    if (!obligationDateEdited && !obligationConfirmation) byId("obligation-date").value = today;
    const date = byId("obligation-date").value;
    byId("obligation-date-display").textContent = validDate(date) ? `Выбрано: ${displayDate(date)}` : "";
    // Блокирует поля платежа во время записи или подтверждения.
    obligationFields.forEach((id) => { byId(id).disabled = obligationWritePending || Boolean(obligationConfirmation); });
    byId("preview-obligation").disabled = obligationWritePending || !obligationsReadable || Boolean(obligationConfirmation);
    byId("confirm-obligation").disabled = obligationWritePending || !obligationsReadable;
    byId("cancel-obligation").disabled = obligationWritePending;
    byId("obligation-confirmation").hidden = !obligationConfirmation;
    if (obligationConfirmation) {
      const pending = obligationConfirmation;
      byId("obligation-confirm-name").textContent = `${pending.name} — ${money(pending.amount)}`;
      byId("obligation-confirm-details").textContent = `${obligationFrequencies[pending.frequency]}. Сроки: ${displayDate(pending.dates[0])}${pending.dates.length > 1 ? ` — ${displayDate(pending.dates[pending.dates.length - 1])}` : ""}.`;
      byId("obligation-confirm-total").textContent = `Платежей: ${pending.dates.length}. Сумма для резерва: ${money(BigInt(pending.amount) * BigInt(pending.dates.length))}`;
    }
    const filter = byId("obligation-list-filter").value;
    const month = today.slice(0, 7);
    // Выбирает платежи по текущему фильтру.
    const payments = obligationsReadable ? obligations.payments.filter((payment) => filter === "all" || (filter === "paid" ? payment.status === "paid" :
      // Сортирует выбранные платежи для отображения.
      payment.status === "unpaid" || payment.date.startsWith(month) || payment.paidDate?.startsWith(month))).sort((a, b) =>
      Number(a.status === "paid") - Number(b.status === "paid") || a.date.localeCompare(b.date)) : [];
    byId("obligation-count").textContent = `Записей: ${obligationsReadable ? payments.length : "—"}`;
    byId("obligation-empty").textContent = !obligationsReadable ? "Не удалось прочитать платежи. Список недоступен." : !obligations.payments.length ? "Пока нет обязательных платежей" : "Нет платежей для этого списка";
    byId("obligation-empty").hidden = obligationsReadable && payments.length > 0;
    const signature = JSON.stringify([obligationsReadable, obligations, today, filter, obligationWritePending]);
    if (signature === renderedObligations) return;
    renderedObligations = signature;
    const fragment = document.createDocumentFragment();
    // Связывает идентификаторы правил с их данными.
    const rules = new Map(obligations.rules.map((rule) => [rule.id, rule]));
    // Создаёт строку обязательного платежа.
    payments.forEach((payment) => {
      const rule = rules.get(payment.ruleId);
      const item = document.createElement("li");
      item.className = "recent-expense md3-finance mt-4 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,auto)] gap-x-6 gap-y-2 rounded-lg border border-outline-variant bg-surface-container-high p-4 md:p-6 [&>*]:min-w-0 [&>*]:wrap-anywhere";
      const name = document.createElement("strong");
      name.className = "md3-finance min-w-0 text-body font-bold wrap-anywhere";
      name.textContent = rule.name;
      const amount = document.createElement("strong");
      amount.className = "recent-amount md3-finance max-w-full text-left text-body font-bold md:max-w-[300px] md:text-right";
      amount.textContent = money(payment.amount);
      const details = document.createElement("span");
      details.className = "recent-date md3-finance col-span-full text-body-small text-on-surface-variant";
      details.textContent = `Срок: ${displayDate(payment.date)} · ${obligationFrequencies[rule.frequency]}`;
      const status = document.createElement("p");
      status.className = "recent-comment md3-finance col-span-full mt-2 mb-0 whitespace-pre-wrap text-body-small text-on-surface-variant";
      status.textContent = payment.status === "paid" ? `Оплачен: ${displayDate(payment.paidDate)}` : `Не оплачен${payment.date < today ? " · Просрочен" : ""}`;
      item.append(name, amount, details, status);
      const actions = document.createElement("div");
      actions.className = "goal-actions income-actions md3-finance col-span-full mt-2 flex flex-wrap gap-4 [&>button]:w-full md:[&>button]:w-auto md:[&>button]:shrink-0";
      const button = document.createElement("button");
      button.className = "md3-finance md3-button md3-focus focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary min-h-12 max-w-full rounded-xl border px-4 py-2 font-sans text-body font-semibold leading-normal wrap-anywhere cursor-pointer enabled:active:shadow-level-2 disabled:cursor-not-allowed disabled:shadow-level-0 disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:border-outline-variant border-outline bg-surface text-on-surface enabled:hover:bg-surface-container-high enabled:hover:border-primary";
      button.type = "button";
      button.id = `obligation-action-${payment.id}`;
      button.textContent = payment.status === "paid" ? "Отменить оплату" : "Оплатить";
      button.setAttribute("aria-label", `${button.textContent}: ${rule.name}, ${money(payment.amount)}, срок ${displayDate(payment.date)}`);
      button.disabled = obligationWritePending;
      // Открывает подтверждение оплаты выбранного платежа.
      button.addEventListener("click", () => openObligationPayment(payment.id));
      actions.append(button);
      const deleteButton = document.createElement("button");
      deleteButton.className = button.className;
      deleteButton.type = "button";
      deleteButton.id = `obligation-delete-${payment.id}`;
      deleteButton.textContent = "Удалить";
      deleteButton.setAttribute("aria-label", `Удалить обязательство: ${rule.name}, ${money(payment.amount)}, срок ${displayDate(payment.date)}`);
      deleteButton.disabled = obligationWritePending;
      // Открывает подтверждение удаления правила выбранного платежа.
      deleteButton.addEventListener("click", () => openObligationPayment(payment.id, true));
      actions.append(deleteButton);
      item.append(actions);
      fragment.append(item);
    });
    byId("obligation-list").replaceChildren(fragment);
  }

  // Сохраняет признак ручного выбора даты и обновляет платежи.
  byId("obligation-date").addEventListener("input", () => { obligationDateEdited = true; renderObligations(); });
  // Проверяет новый обязательный платёж перед подтверждением.
  byId("obligation-form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (obligationWritePending || obligationConfirmation || !obligationsReadable) return;
    renderObligations();
    byId("obligation-status").textContent = "";
    const name = byId("obligation-name").value.trim();
    const amount = parseAmount(byId("obligation-amount").value);
    const date = byId("obligation-date").value;
    const frequency = byId("obligation-frequency").value;
    fieldError("obligation-name", !name || Array.from(name).length > 100 ? "Введите название от 1 до 100 символов." : "");
    fieldError("obligation-amount", amount === null ? "Введите положительную целую сумму до 9 007 199 254 740 991 ₸." : "");
    fieldError("obligation-date", validDate(date) ? "" : "Укажите корректную дату.");
    fieldError("obligation-frequency", Object.hasOwn(obligationFrequencies, frequency) ? "" : "Выберите периодичность.");
    // Находит первое неверно заполненное поле обязательного платежа.
    const invalid = obligationFields.find((id) => byId(id).getAttribute("aria-invalid") === "true");
    if (invalid) { byId(invalid).focus(); return; }
    obligationConfirmation = { name, amount, date, frequency, month: localDate().slice(0, 7), dates: initialObligationDates(date, frequency, localDate()) };
    renderObligations();
    byId("cancel-obligation").focus();
  });
  // Отменяет создание обязательного платежа.
  byId("cancel-obligation").addEventListener("click", () => {
    if (obligationWritePending) return;
    obligationConfirmation = null;
    // Cancellation preserves the exact date the user reviewed, even across midnight.
    obligationDateEdited = true;
    renderObligations();
    byId("preview-obligation").focus();
  });
  // Сохраняет подтверждённое правило обязательных платежей.
  byId("confirm-obligation").addEventListener("click", async () => {
    if (obligationWritePending || !obligationConfirmation || !obligationsReadable) return;
    const pending = obligationConfirmation;
    if (pending.month !== localDate().slice(0, 7)) {
      pending.month = localDate().slice(0, 7);
      pending.dates = initialObligationDates(pending.date, pending.frequency, localDate());
      renderObligations();
      obligationStorageError("Начался новый месяц. Проверьте число платежей и подтвердите создание заново.");
      byId("cancel-obligation").focus();
      return;
    }
    obligationWritePending = true;
    renderObligations();
    let saved = false;
    try {
      // Проверяет свежие данные и создаёт правило с платежами.
      const create = () => {
        loadObligations();
        if (!obligationsReadable) return;
        // A lock can be acquired after midnight: never save an unreviewed count.
        if (pending.month !== localDate().slice(0, 7)) {
          obligationStorageError("Начался новый месяц. Проверьте число платежей и подтвердите создание заново.");
          return;
        }
        const updated = appendMissingObligationPayments(obligations);
        if (updated !== obligations) obligationScheduleReady = false;
        // Собирает занятые идентификаторы перед созданием платежей.
        const ids = new Set([...updated.rules, ...updated.payments].map((item) => item.id));
        // Создаёт свободный идентификатор правила или платежа.
        const uniqueId = () => {
          let id;
          do { id = savingsId(); } while (ids.has(id));
          ids.add(id);
          return id;
        };
        const rule = { id: uniqueId(), name: pending.name, amount: pending.amount, date: pending.date, frequency: pending.frequency };
        // Создаёт неоплаченный платёж на каждую рассчитанную дату.
        const payments = pending.dates.map((date) => ({ id: uniqueId(), ruleId: rule.id, amount: rule.amount, date, status: "unpaid", paidDate: null }));
        const next = { version: 1, rules: [...updated.rules, rule], payments: [...updated.payments, ...payments] };
        localStorage.setItem(OBLIGATION_KEY, JSON.stringify(next));
        obligations = next;
        obligationScheduleReady = true;
        obligationConfirmation = null;
        byId("obligation-form").reset();
        obligationDateEdited = false;
        byId("obligation-status").textContent = `Платежи созданы: ${payments.length}`;
        saved = true;
      };
      if (navigator.locks?.request) await navigator.locks.request(OBLIGATION_KEY, create);
      else create();
    } catch {
      obligationStorageError("Не удалось сохранить обязательные платежи. Введённые данные оставлены. Попробуйте снова.");
    } finally {
      obligationWritePending = false;
      renderObligations();
      if (!byId("view-obligations").hidden) byId(saved ? "obligation-name" : "cancel-obligation").focus();
    }
  });

  // Показывает или скрывает ошибку хранения доходов.
  function incomeStorageError(message) {
    byId("income-storage-error").textContent = message;
    byId("income-storage-error").hidden = !message;
  }

  // Загружает и проверяет доходы из хранилища.
  function loadIncomes() {
    try {
      const raw = localStorage.getItem(INCOME_KEY);
      const saved = raw === null ? { version: 1, records: [] } : JSON.parse(raw);
      const ids = new Set();
      // Проверяет поля и уникальность сохранённых доходов.
      if (!saved || saved.version !== 1 || !Array.isArray(saved.records) || !saved.records.every((record) => {
        if (!record || typeof record.id !== "string" || !record.id || ids.has(record.id) ||
          typeof record.name !== "string" || !record.name.trim() || Array.from(record.name).length > 100 ||
          !Number.isSafeInteger(record.amount) || record.amount <= 0 || !validDate(record.date) ||
          typeof record.comment !== "string" || Array.from(record.comment).length > 1000) return false;
        ids.add(record.id);
        return true;
      })) throw new Error("Invalid income data");
      if (!incomesReadable || JSON.stringify(saved) !== JSON.stringify(incomes)) incomes = saved;
      incomesReadable = true;
      incomeStorageError("");
    } catch {
      incomesReadable = false;
      incomeStorageError("Не удалось прочитать доходы. Изменения приостановлены, чтобы не потерять данные. Попробуйте обновить страницу.");
    }
  }

  // Отмечает выбранный быстрый период доходов.
  function markIncomePeriod(period) {
    incomeActivePeriod = period;
    // Обновляет состояние кнопок периодов доходов.
    document.querySelectorAll("[data-income-period]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.incomePeriod === period));
    });
  }

  // Обновляет даты активного быстрого периода доходов.
  function updateIncomeDates(now = new Date()) {
    if (!incomeDateEdited) byId("income-date").value = localDate(now);
    if (!incomeActivePeriod || incomeActivePeriod === "all") return;
    const first = new Date(now);
    let last = localDate(now);
    if (incomeActivePeriod === "month") {
      first.setDate(1);
      last = localDate(new Date(now.getFullYear(), now.getMonth() + 1, 0));
    } else {
      first.setDate(first.getDate() - Number(incomeActivePeriod) + 1);
    }
    incomeStart.value = localDate(first);
    incomeEnd.value = last;
  }

  // Показывает доходы, итог и состояние форм.
  function renderIncomes(now = new Date()) {
    renderFamilyMoney(now);
    updateIncomeDates(now);
    renderIncomeEdit();
    renderIncomeDelete();
    // Обновляет доступность кнопок изменения доходов.
    document.querySelectorAll("[data-income-edit]").forEach((button) => {
      button.disabled = incomeWritePending || !incomesReadable;
    });
    // Обновляет доступность кнопок удаления доходов.
    document.querySelectorAll("[data-income-delete]").forEach((button) => {
      button.disabled = incomeWritePending || !incomesReadable;
    });
    // Блокирует поля нового дохода на время записи.
    incomeFields.forEach((id) => { byId(id).disabled = incomeWritePending; });
    byId("add-income").disabled = incomeWritePending || !incomesReadable;
    const date = byId("income-date").value;
    byId("income-date-display").textContent = validDate(date) ? displayDate(date) : "";
    const invalidPeriod = Boolean((incomeStart.value && !validDate(incomeStart.value)) ||
      (incomeEnd.value && !validDate(incomeEnd.value)) ||
      (incomeStart.value && incomeEnd.value && incomeStart.value > incomeEnd.value));
    byId("income-period-error").textContent = invalidPeriod ? "Проверьте период: дата «С» должна быть не позже даты «По»." : "";
    byId("income-period-error").hidden = !invalidPeriod;
    // Отмечает неверные границы периода доходов.
    [incomeStart, incomeEnd].forEach((input) => input.setAttribute("aria-invalid", String(invalidPeriod)));
    byId("income-period-display").textContent = invalidPeriod ? "" : [
      incomeStart.value ? `С ${displayDate(incomeStart.value)}` : "",
      incomeEnd.value ? `По ${displayDate(incomeEnd.value)}` : ""
    ].filter(Boolean).join(" · ") || "Все даты";
    const available = incomesReadable && !invalidPeriod;
    // Выбирает доходы за указанный период.
    const visible = available ? incomes.records.filter((record) =>
      (!incomeStart.value || record.date >= incomeStart.value) && (!incomeEnd.value || record.date <= incomeEnd.value)) : [];
    byId("income-total").textContent = available ? money(total(visible)) : "—";
    byId("income-count").textContent = `Записей: ${available ? visible.length : "—"}`;
    byId("income-empty").hidden = !available || visible.length > 0;
    byId("income-empty").textContent = incomes.records.length ? "За этот период доходов нет" : "Пока нет доходов";
    const snapshot = available ? JSON.stringify(visible) : null;
    if (renderedIncomes === snapshot) return;
    renderedIncomes = snapshot;
    const fragment = document.createDocumentFragment();
    // Создаёт строку истории доходов.
    visible.forEach((record) => {
      const row = document.createElement("li");
      row.className = "recent-expense md3-finance mt-4 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,auto)] gap-x-6 gap-y-2 rounded-lg border border-outline-variant bg-surface-container-high p-4 md:p-6 [&>*]:min-w-0 [&>*]:wrap-anywhere";
      const name = document.createElement("strong");
      name.className = "md3-finance min-w-0 text-body font-bold wrap-anywhere";
      name.textContent = record.name;
      const amount = document.createElement("strong");
      amount.className = "recent-amount md3-finance max-w-full text-left text-body font-bold md:max-w-[300px] md:text-right";
      amount.textContent = money(record.amount);
      const date = document.createElement("time");
      date.className = "recent-date md3-finance col-span-full text-body-small text-on-surface-variant";
      date.dateTime = record.date;
      date.textContent = displayDate(record.date);
      row.append(name, amount, date);
      if (record.comment) {
        const comment = document.createElement("p");
        comment.className = "recent-comment md3-finance col-span-full mt-2 mb-0 whitespace-pre-wrap text-body-small text-on-surface-variant";
        comment.textContent = record.comment;
        row.append(comment);
      }
      const actions = document.createElement("div");
      actions.className = "goal-actions income-actions md3-finance col-span-full mt-2 flex flex-wrap gap-4 [&>button]:w-full md:[&>button]:w-auto md:[&>button]:shrink-0";
      const edit = document.createElement("button");
      edit.className = "md3-finance md3-button md3-focus focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary min-h-12 max-w-full rounded-xl border px-4 py-2 font-sans text-body font-semibold leading-normal wrap-anywhere cursor-pointer enabled:active:shadow-level-2 disabled:cursor-not-allowed disabled:shadow-level-0 disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:border-outline-variant border-outline bg-surface text-on-surface enabled:hover:bg-surface-container-high enabled:hover:border-primary";
      edit.id = `income-edit-${record.id}`;
      edit.type = "button";
      edit.textContent = "Изменить";
      edit.setAttribute("data-income-edit", record.id);
      edit.setAttribute("aria-controls", "income-edit-editor");
      edit.setAttribute("aria-label", `Изменить доход: ${record.name}, ${money(record.amount)}, ${displayDate(record.date)}`);
      edit.disabled = incomeWritePending;
      // Открывает изменение выбранного дохода.
      edit.addEventListener("click", () => openIncomeEdit(record.id));
      actions.append(edit);
      const remove = document.createElement("button");
      remove.id = `income-delete-${record.id}`;
      remove.type = "button";
      remove.className = "danger md3-finance md3-finance md3-button md3-focus focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary min-h-12 max-w-full rounded-xl border px-4 py-2 font-sans text-body font-semibold leading-normal wrap-anywhere cursor-pointer enabled:active:shadow-level-2 disabled:cursor-not-allowed disabled:shadow-level-0 disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:border-outline-variant border-error bg-error-container text-on-error-container enabled:hover:bg-error enabled:hover:text-on-error";
      remove.textContent = "Удалить";
      remove.setAttribute("data-income-delete", record.id);
      remove.setAttribute("aria-controls", "income-delete-editor");
      remove.setAttribute("aria-label", `Удалить доход: ${record.name}, ${money(record.amount)}, ${displayDate(record.date)}`);
      remove.disabled = incomeWritePending;
      // Открывает удаление выбранного дохода.
      remove.addEventListener("click", () => openIncomeDelete(record.id));
      actions.append(remove);
      row.append(actions);
      fragment.append(row);
    });
    byId("income-list").replaceChildren(fragment);
  }

  // Подключает кнопки быстрых периодов доходов.
  document.querySelectorAll("[data-income-period]").forEach((button) => {
    // Выбирает быстрый период доходов и обновляет список.
    button.addEventListener("click", () => {
      markIncomePeriod(button.dataset.incomePeriod);
      if (incomeActivePeriod === "all") { incomeStart.value = ""; incomeEnd.value = ""; }
      renderIncomes();
    });
  });
  // Подключает ручной выбор периода доходов и обновляет список после ввода.
  [incomeStart, incomeEnd].forEach((input) => input.addEventListener("input", () => {
    markIncomePeriod("");
    renderIncomes();
  }));
  // Сохраняет признак ручного выбора даты дохода и обновляет форму.
  byId("income-date").addEventListener("input", () => { incomeDateEdited = true; renderIncomes(); });
  // Проверяет и сохраняет новый доход.
  byId("income-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (incomeWritePending || !incomesReadable) return;
    updateIncomeDates();
    byId("income-status").textContent = "";
    const name = byId("income-name").value.trim();
    const amount = parseAmount(byId("income-amount").value);
    const date = byId("income-date").value;
    const comment = byId("income-comment").value.trim();
    fieldError("income-name", !name || Array.from(name).length > 100 ? "Введите название от 1 до 100 символов." : "");
    fieldError("income-amount", amount === null ? "Введите положительную целую сумму до 9 007 199 254 740 991 ₸." : "");
    fieldError("income-date", validDate(date) ? "" : "Укажите корректную дату.");
    fieldError("income-comment", Array.from(comment).length > 1000 ? "Комментарий — не больше 1 000 символов." : "");
    // Находит первое неверно заполненное поле нового дохода.
    const invalid = incomeFields.find((id) => byId(id).getAttribute("aria-invalid") === "true");
    if (invalid) { byId(invalid).focus(); return; }
    incomeWritePending = true;
    renderIncomes();
    try {
      // Загружает свежие доходы и добавляет новую запись.
      const add = () => {
        loadIncomes();
        if (!incomesReadable) return;
        let id;
        // Проверяет, занят ли идентификатор нового дохода.
        do { id = savingsId(); } while (incomes.records.some((record) => record.id === id));
        const next = { version: 1, records: [{ id, name, amount, date, comment }, ...incomes.records] };
        try {
          localStorage.setItem(INCOME_KEY, JSON.stringify(next));
        } catch {
          incomeStorageError("Не удалось сохранить доход. Введённые поля оставлены. Попробуйте снова.");
          return;
        }
        incomes = next;
        byId("income-form").reset();
        incomeDateEdited = false;
        byId("income-date").value = localDate();
        byId("income-status").textContent = "Доход добавлен";
      };
      if (navigator.locks?.request) await navigator.locks.request(INCOME_KEY, add);
      else add();
    } catch {
      incomeStorageError("Не удалось обновить доходы. Введённые поля оставлены. Попробуйте снова.");
    } finally {
      incomeWritePending = false;
      renderIncomes();
      if (byId("income-status").textContent && !byId("view-incomes").hidden) byId("income-name").focus();
    }
  });

  // Показывает или скрывает ошибку хранения накоплений.
  function savingsError(message) {
    byId("savings-error").textContent = message;
    byId("savings-error").hidden = !message;
  }

  // Загружает и проверяет цели накоплений из хранилища.
  function loadSavings() {
    try {
      const raw = localStorage.getItem(SAVINGS_KEY);
      const saved = raw === null ? { version: 1, goals: [] } : JSON.parse(raw);
      const ids = new Set();
      // Проверяет уникальность идентификатора накоплений.
      const uniqueId = (id) => {
        if (typeof id !== "string" || !id || ids.has(id)) return false;
        ids.add(id);
        return true;
      };
      // Проверяет поля сохранённых целей накоплений.
      if (!saved || saved.version !== 1 || !Array.isArray(saved.goals) || !saved.goals.every((goal) =>
        goal && uniqueId(goal.id) && typeof goal.name === "string" && goal.name.trim().length > 0 &&
        Array.from(goal.name).length <= 100 && typeof goal.description === "string" &&
        Array.from(goal.description).length <= 1000 && Number.isSafeInteger(goal.target) && goal.target > 0 &&
        validDate(goal.date) && Array.isArray(goal.operations) &&
        validSavingsOperations(goal.operations, uniqueId)
      )) throw new Error("Invalid savings data");
      // Preserve the rendered cards and focus when the stored document is unchanged.
      if (!savingsReadable || JSON.stringify(savings) !== JSON.stringify(saved)) savings = saved;
      savingsReadable = true;
      savingsError("");
    } catch {
      savingsReadable = false;
      savingsError("Не удалось прочитать накопления. Изменения приостановлены, чтобы не потерять данные. Попробуйте обновить страницу.");
    }
  }

  // Проверяет операции накоплений и допустимость их остатков.
  function validSavingsOperations(operations, uniqueId) {
    let balance = 0n;
    // Проверяет очередную операцию накопления и обновляет расчётный остаток.
    return operations.every((operation, index) => {
      if (!operation || !uniqueId(operation.id) ||
        !["initial", "deposit", "withdraw"].includes(operation.type) ||
        (operation.type === "initial" && index !== 0) ||
        !Number.isSafeInteger(operation.amount) || operation.amount <= 0 || !validDate(operation.date)) return false;
      balance += operation.type === "withdraw" ? -BigInt(operation.amount) : BigInt(operation.amount);
      return operation.type !== "withdraw" || balance >= 0n || operation.confirmedNegative === true;
    });
  }

  // Показывает цели накоплений и состояние их форм.
  function renderSavings(now) {
    renderFamilyMoney(now);
    // Блокирует поля новой цели на время записи.
    goalFields.forEach((id) => { byId(id).disabled = savingsWritePending; });
    byId("create-goal").disabled = !savingsReadable || savingsWritePending;
    byId("save-goal").disabled = !savingsReadable || savingsWritePending;
    byId("cancel-goal").disabled = savingsWritePending;
    byId("deposit-amount").disabled = savingsWritePending;
    byId("cancel-deposit").disabled = savingsWritePending;
    byId("cancel-withdraw").disabled = savingsWritePending;
    byId("confirm-withdraw").disabled = savingsWritePending;
    byId("cancel-withdraw-confirm").disabled = savingsWritePending;
    // Блокирует поля изменения цели на время записи.
    editFields.forEach((id) => { byId(id).disabled = savingsWritePending; });
    byId("cancel-edit").disabled = savingsWritePending;
    byId("cancel-delete-goal").disabled = savingsWritePending;
    // Обновляет доступность действий с накоплениями.
    document.querySelectorAll("[data-savings-action]").forEach((button) => { button.disabled = savingsWritePending || !savingsReadable; });
    renderSavingsDetails();
    const state = byId("goals-state");
    state.hidden = savingsReadable && savings.goals.length > 0;
    state.textContent = savingsReadable ? "Пока нет целей" : "Накопления недоступны: —";
    const today = localDate(now);
    const snapshot = savingsReadable ? savings : null;
    if (renderedSavings === snapshot && renderedSavingsDay === today) return;
    renderedSavings = snapshot;
    renderedSavingsDay = today;
    const fragment = document.createDocumentFragment();
    // Создаёт карточку цели накопления.
    if (savingsReadable) savings.goals.forEach((goal) => {
      const balance = goalBalance(goal);
      const target = BigInt(goal.target);
      const remaining = balance >= target ? 0n : target - balance;
      const tenths = balance <= 0n ? 0n : balance >= target ? 1000n : balance * 1000n / target;
      const percent = `${tenths / 10n}${tenths % 10n ? `,${tenths % 10n}` : ""}%`;
      const card = document.createElement("article");
      card.className = "card goal-card md3-savings min-w-0 mb-6 rounded-lg border border-outline-variant bg-surface-container p-4 shadow-level-1 md:p-6 lg:p-8";
      const heading = document.createElement("h3");
      heading.className = "md3-savings md3-heading m-0 min-w-0 text-title font-semibold wrap-anywhere";
      heading.id = `goal-${goal.id}`;
      heading.textContent = goal.name;
      card.setAttribute("aria-labelledby", heading.id);
      card.append(heading);
      if (goal.description) {
        const description = document.createElement("p");
        description.className = "goal-description md3-savings my-4 min-w-0 whitespace-pre-wrap text-body text-on-surface-variant wrap-anywhere";
        description.textContent = goal.description;
        card.append(description);
      }
      const values = document.createElement("dl");
      values.className = "goal-values md3-savings my-6 grid grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))] gap-4 [&>div]:min-w-0 [&>div]:rounded-md [&>div]:border [&>div]:border-outline-variant [&>div]:bg-surface-container-high [&>div]:p-4 [&_dt]:min-w-0 [&_dt]:text-body-small [&_dt]:text-on-surface-variant [&_dt]:wrap-anywhere [&_dd]:mt-2 [&_dd]:mb-0 [&_dd]:ml-0 [&_dd]:min-w-0 [&_dd]:text-title [&_dd]:font-bold [&_dd]:tabular-nums [&_dd]:wrap-anywhere";
      // Показывает целевую сумму, накопления и остаток цели.
      [["Целевая сумма", target], ["Накоплено", balance], ["Осталось", remaining]].forEach(([label, amount]) => {
        const pair = document.createElement("div");
        const name = document.createElement("dt");
        name.textContent = label;
        const value = document.createElement("dd");
        value.textContent = savingsMoney(amount);
        pair.append(name, value);
        values.append(pair);
      });
      const progress = document.createElement("p");
      progress.className = "goal-progress md3-savings mt-4 mb-0 min-w-0 text-body font-bold text-primary wrap-anywhere";
      progress.textContent = `Выполнено: ${percent}`;
      const track = document.createElement("div");
      track.className = "budget-track md3-savings mt-4 h-2 overflow-hidden rounded-sm bg-outline-variant";
      track.setAttribute("aria-hidden", "true");
      const fill = document.createElement("div");
      fill.className = "budget-fill md3-savings h-full rounded-[inherit] bg-linear-to-r from-chart-purple to-chart-pink";
      fill.style.width = `${Number(tenths) / 10}%`;
      track.append(fill);
      const deadline = document.createElement("p");
      deadline.className = "goal-deadline md3-savings mt-4 mb-0 min-w-0 text-body wrap-anywhere";
      deadline.append("Желаемая дата: ");
      const time = document.createElement("time");
      time.dateTime = goal.date;
      time.textContent = displayDate(goal.date);
      deadline.append(time);
      const status = document.createElement("p");
      status.className = "goal-state md3-savings mt-4 mb-0 inline-block max-w-full rounded-sm border border-primary bg-primary-container px-4 py-2 text-body-small font-semibold text-on-primary-container wrap-anywhere";
      status.textContent = balance >= target ? "Цель достигнута" : goal.date < today ? "Срок прошёл" : "Копим на цель";
      card.append(values, progress, track, deadline, status);
      if (balance > target) {
        const excess = document.createElement("p");
        excess.className = "md3-savings my-4 min-w-0 text-body wrap-anywhere";
        excess.textContent = `Сверх цели: ${money(balance - target)}`;
        card.append(excess);
      }
      if (balance < 0n) {
        const negative = document.createElement("p");
        negative.className = "goal-negative md3-savings my-4 min-w-0 text-body text-error wrap-anywhere";
        negative.textContent = `Отрицательный остаток: ${money(-balance)}`;
        card.append(negative);
      }
      const actions = document.createElement("div");
      actions.className = "goal-actions md3-savings mt-6 flex flex-wrap gap-4 [&>button]:w-full md:[&>button]:w-auto md:[&>button]:shrink-0";
      // Создаёт кнопки действий с целью накопления.
      [["deposit", "Пополнить"], ["withdraw", "Снять"], ["history", "История"], ["edit", "Изменить"], ["delete", "Удалить"]].forEach(([action, label]) => {
        const button = document.createElement("button");
        button.id = `${action}-${goal.id}`;
        button.type = "button";
        button.textContent = label;
        button.setAttribute("data-savings-action", action);
        button.setAttribute("aria-controls", action === "history" ? "goal-history" : `${action}-editor`);
        button.setAttribute("aria-label", `${label}: ${goal.name}`);
        button.disabled = savingsWritePending;
        button.className = "md3-savings md3-button md3-focus focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary min-h-12 max-w-full rounded-xl border px-4 py-2 font-sans text-body font-semibold leading-normal wrap-anywhere cursor-pointer enabled:active:shadow-level-2 disabled:cursor-not-allowed disabled:shadow-level-0 disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:border-outline-variant " + (action === "delete" ? "danger border-error bg-error-container text-on-error-container enabled:hover:bg-error enabled:hover:text-on-error" : "border-outline bg-surface text-on-surface enabled:hover:bg-surface-container-high enabled:hover:border-primary");
        // Открывает выбранное действие с целью накопления.
        button.addEventListener("click", () => {
          if (!savingsReadable || savingsWritePending) return;
          renderSavings(new Date());
          byId("goal-status").textContent = "";
          if (action === "deposit") {
            if (depositGoalId !== goal.id) {
              byId("deposit-form").reset();
              fieldError("deposit-amount", "");
            }
            depositGoalId = goal.id;
            byId("deposit-editor").hidden = false;
            renderSavingsDetails();
            byId("deposit-amount").focus();
          } else if (action === "withdraw") {
            if (withdrawGoalId !== goal.id) {
              byId("withdraw-form").reset();
              fieldError("withdraw-amount", "");
              withdrawConfirmation = null;
              withdrawNotice = "";
            }
            withdrawGoalId = goal.id;
            byId("withdraw-editor").hidden = false;
            renderSavingsDetails();
            (withdrawConfirmation ? byId("cancel-withdraw-confirm") : byId("withdraw-amount")).focus();
          } else if (action === "edit" || action === "delete") {
            openGoalManagement(action, goal.id);
          } else {
            historyGoalId = goal.id;
            byId("goal-history").hidden = false;
            renderSavingsDetails();
            byId("history-heading").focus();
          }
        });
        actions.append(button);
      });
      card.append(actions);
      fragment.append(card);
    });
    byId("goal-list").replaceChildren(fragment);
  }

  const goalFields = ["goal-name", "goal-description", "goal-target", "goal-initial", "goal-date"];
  const editFields = ["edit-name", "edit-description", "edit-target", "edit-date"];
  // Обновляет подтверждения изменения и удаления целей.
  function renderGoalManagement() {
    // Находит цель, открытую для изменения.
    const edited = savingsReadable ? savings.goals.find((goal) => goal.id === editGoalId) : null;
    if (editGoalId !== null) {
      if (savingsReadable && (!edited || JSON.stringify(edited) !== editSnapshot)) editConflict = true;
      byId("edit-balance").textContent = edited ? savingsMoney(goalBalance(edited)) : "—";
      byId("edit-state").textContent = !savingsReadable ? "Не удалось прочитать накопления. Сохранение приостановлено." : !edited
        ? "Цель удалена. Изменения не сохранены."
        : editConflict ? "Цель изменилась в другой вкладке. Проверьте данные заново: откройте «Изменить» у актуальной цели." : "";
    }
    byId("save-edit").disabled = savingsWritePending || !edited || editConflict;
    // Находит цель, выбранную для удаления.
    const deleted = savingsReadable ? savings.goals.find((goal) => goal.id === deleteGoalId) : null;
    if (deleteGoalId !== null) {
      if (savingsReadable && (!deleted || JSON.stringify(deleted) !== deleteSnapshot)) deleteConflict = true;
      byId("delete-goal-name").textContent = deleted ? deleted.name : "Цель недоступна";
      byId("delete-goal-target").textContent = deleted ? money(deleted.target) : "—";
      byId("delete-goal-balance").textContent = deleted ? savingsMoney(goalBalance(deleted)) : "—";
      byId("delete-goal-state").textContent = !savingsReadable ? "Не удалось прочитать накопления. Удаление приостановлено." : !deleted
        ? "Цель уже удалена."
        : deleteConflict ? "Цель изменилась в другой вкладке. Проверьте данные заново: откройте «Удалить» у актуальной цели." : "";
    }
    byId("confirm-delete-goal").disabled = savingsWritePending || !deleted || deleteConflict;
  }

  // Открывает изменение или удаление выбранной цели.
  function openGoalManagement(action, id) {
    loadSavings();
    renderSavings(new Date());
    // Находит цель для выбранного действия.
    const goal = savingsReadable ? savings.goals.find((item) => item.id === id) : null;
    if (!goal) {
      if (savingsReadable) savingsError("Цель уже удалена. Выберите другую цель.");
      return;
    }
    if (action === "edit") {
      editGoalId = id;
      editSnapshot = JSON.stringify(goal);
      editConflict = false;
      // Убирает ошибки полей изменения цели.
      editFields.forEach((field) => fieldError(field, ""));
      byId("edit-name").value = goal.name;
      byId("edit-description").value = goal.description;
      byId("edit-target").value = String(goal.target).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
      byId("edit-date").value = goal.date;
      byId("edit-date-preview").textContent = displayDate(goal.date);
      byId("edit-editor").hidden = false;
    } else {
      deleteGoalId = id;
      deleteSnapshot = JSON.stringify(goal);
      deleteConflict = false;
      byId("delete-editor").hidden = false;
    }
    renderGoalManagement();
    (action === "edit" ? byId("edit-name") : byId("cancel-delete-goal")).focus();
  }

  // Закрывает форму изменения цели и очищает её состояние.
  function closeGoalEdit() {
    const id = editGoalId;
    editGoalId = null;
    editSnapshot = null;
    editConflict = false;
    byId("edit-editor").hidden = true;
    byId("edit-form").reset();
    // Убирает ошибки закрываемой формы изменения цели.
    editFields.forEach((field) => fieldError(field, ""));
    byId("edit-date-preview").textContent = "";
    return id;
  }

  // Закрывает подтверждение удаления цели и очищает его состояние.
  function closeGoalDelete() {
    const id = deleteGoalId;
    deleteGoalId = null;
    deleteSnapshot = null;
    deleteConflict = false;
    byId("delete-editor").hidden = true;
    return id;
  }

  // Обновляет отображение даты при изменении цели.
  byId("edit-date").addEventListener("input", () => {
    const value = byId("edit-date").value;
    byId("edit-date-preview").textContent = validDate(value) ? displayDate(value) : "";
  });
  // Отменяет изменение цели и возвращает фокус на её кнопку.
  byId("cancel-edit").addEventListener("click", () => {
    if (!savingsWritePending) focusGoalAction("edit", closeGoalEdit());
  });
  // Отменяет удаление цели и возвращает фокус на её кнопку.
  byId("cancel-delete-goal").addEventListener("click", () => {
    if (!savingsWritePending) focusGoalAction("delete", closeGoalDelete());
  });
  // Проверяет и сохраняет изменения цели накопления.
  byId("edit-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (savingsWritePending || editGoalId === null || editConflict) return;
    byId("goal-status").textContent = "";
    const name = byId("edit-name").value.trim();
    const description = byId("edit-description").value.trim();
    const target = parseAmount(byId("edit-target").value);
    const date = byId("edit-date").value;
    fieldError("edit-name", !name || Array.from(name).length > 100 ? "Введите название от 1 до 100 символов." : "");
    fieldError("edit-description", Array.from(description).length > 1000 ? "Описание — не больше 1 000 символов." : "");
    fieldError("edit-target", target === null ? "Введите целую сумму от 1 до 9 007 199 254 740 991 ₸." : "");
    fieldError("edit-date", !validDate(date) ? "Укажите корректную желаемую дату." : "");
    const invalid = byId("edit-form").querySelector('[aria-invalid="true"]');
    if (invalid) { invalid.focus(); return; }
    const id = editGoalId;
    let saved = false;
    savingsWritePending = true;
    renderSavings(new Date());
    try {
      // Проверяет актуальность цели и записывает её изменения.
      const edit = () => {
        loadSavings();
        renderGoalManagement();
        if (!savingsReadable || editConflict) return;
        // Заменяет изменяемую цель в списке накоплений.
        const next = { ...savings, goals: savings.goals.map((goal) => goal.id === id ? { ...goal, name, description, target, date } : goal) };
        localStorage.setItem(SAVINGS_KEY, JSON.stringify(next));
        savings = next;
        saved = true;
        closeGoalEdit();
        byId("goal-status").textContent = "Цель изменена";
      };
      if (navigator.locks?.request) await navigator.locks.request(SAVINGS_KEY, edit);
      else edit();
    } catch {
      savingsError("Не удалось сохранить изменения цели. Введённые поля оставлены, попробуйте снова.");
    } finally {
      savingsWritePending = false;
      renderSavings(new Date());
      if (saved) focusGoalAction("edit", id);
    }
  });
  // Сохраняет подтверждённое удаление цели накопления.
  byId("confirm-delete-goal").addEventListener("click", async () => {
    if (savingsWritePending || deleteGoalId === null || deleteConflict) return;
    byId("goal-status").textContent = "";
    const id = deleteGoalId;
    let saved = false;
    savingsWritePending = true;
    renderSavings(new Date());
    try {
      // Проверяет актуальность цели и удаляет её из хранилища.
      const remove = () => {
        loadSavings();
        renderGoalManagement();
        if (!savingsReadable || deleteConflict) return;
        // Оставляет все цели, кроме удаляемой.
        const next = { ...savings, goals: savings.goals.filter((goal) => goal.id !== id) };
        localStorage.setItem(SAVINGS_KEY, JSON.stringify(next));
        savings = next;
        saved = true;
        closeGoalDelete();
        if (editGoalId === id) closeGoalEdit();
        if (depositGoalId === id) closeDeposit();
        if (withdrawGoalId === id) closeWithdrawal();
        if (historyGoalId === id) {
          historyGoalId = null;
          byId("goal-history").hidden = true;
          byId("history-list").replaceChildren();
        }
        byId("goal-status").textContent = "Цель и история удалены";
      };
      if (navigator.locks?.request) await navigator.locks.request(SAVINGS_KEY, remove);
      else remove();
    } catch {
      savingsError("Не удалось сохранить удаление. Цель и её история остались, попробуйте снова.");
    } finally {
      savingsWritePending = false;
      renderSavings(new Date());
      if (saved) byId("savings-heading").focus();
    }
  });

  // Создаёт случайный идентификатор из шестнадцатеричных цифр.
  function savingsId() {
    // Преобразует случайное число в часть идентификатора.
    return Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(16).padStart(8, "0")).join("");
  }

  // Вычисляет остаток цели по пополнениям и снятиям.
  function goalBalance(goal) {
    // Прибавляет пополнение или вычитает снятие из остатка цели.
    return goal.operations.reduce((sum, operation) => sum + (operation.type === "withdraw" ? -BigInt(operation.amount) : BigInt(operation.amount)), 0n);
  }

  // Форматирует сумму накоплений с учётом отрицательных значений.
  function savingsMoney(value) {
    return value < 0n ? `−${money(-value)}` : money(value);
  }

  // Возвращает фокус на кнопку действия с целью.
  function focusGoalAction(action, id) {
    (byId(`${action}-${id}`) || byId("savings-heading")).focus();
  }

  // Закрывает форму пополнения цели и очищает её состояние.
  function closeDeposit() {
    const id = depositGoalId;
    depositGoalId = null;
    byId("deposit-editor").hidden = true;
    byId("deposit-form").reset();
    fieldError("deposit-amount", "");
    return id;
  }

  // Показывает форму пополнения и историю операций цели.
  function renderSavingsDetails() {
    // Находит цель, открытую для пополнения.
    const depositGoal = savingsReadable ? savings.goals.find((goal) => goal.id === depositGoalId) : null;
    byId("save-deposit").disabled = savingsWritePending || !depositGoal;
    if (depositGoalId !== null) {
      const amount = parseAmount(byId("deposit-amount").value);
      byId("deposit-goal-name").textContent = depositGoal ? depositGoal.name : "Цель недоступна";
      byId("deposit-current").textContent = depositGoal ? savingsMoney(goalBalance(depositGoal)) : "—";
      byId("deposit-next").textContent = depositGoal && amount !== null ? savingsMoney(goalBalance(depositGoal) + BigInt(amount)) : "—";
      byId("deposit-state").textContent = !savingsReadable ? "Не удалось прочитать накопления. Пополнение приостановлено." : !depositGoal ? "Цель удалена в другой вкладке. Пополнение не сохранено." : "";
    }
    renderWithdrawal();
    renderGoalManagement();
    if (historyGoalId !== null) {
      // Находит цель, открытую для просмотра истории.
      const goal = savingsReadable ? savings.goals.find((item) => item.id === historyGoalId) : null;
      byId("history-goal-name").textContent = goal ? goal.name : "Цель недоступна";
      const state = byId("history-state");
      state.hidden = Boolean(goal && goal.operations.length);
      state.textContent = !savingsReadable ? "Не удалось прочитать историю: —" : !goal ? "Цель удалена в другой вкладке" : "Операций пока нет";
      const fragment = document.createDocumentFragment();
      let balance = 0n;
      // Создаёт строку операции в истории цели.
      const rows = goal ? goal.operations.map((operation) => {
        balance += operation.type === "withdraw" ? -BigInt(operation.amount) : BigInt(operation.amount);
        const row = document.createElement("li");
        row.className = "history-entry md3-savings mt-4 rounded-lg border border-outline-variant bg-surface-container-high p-4 wrap-anywhere [&_p]:my-2 [&_time]:text-body-small [&_time]:text-on-surface-variant";
        const date = document.createElement("time");
        date.dateTime = operation.date;
        date.textContent = displayDate(operation.date);
        const amount = document.createElement("p");
        amount.textContent = `${operation.type === "initial" ? "Начальная сумма" : operation.type === "withdraw" ? "Снятие" : "Пополнение"}: ${operation.type === "withdraw" ? "−" : "+"}${money(operation.amount)}`;
        const remaining = document.createElement("p");
        remaining.textContent = `Остаток: ${savingsMoney(balance)}`;
        row.append(date, amount, remaining);
        if (operation.type === "withdraw" && operation.confirmedNegative === true) {
          const confirmation = document.createElement("p");
          confirmation.className = "goal-negative md3-savings my-4 min-w-0 text-body text-error wrap-anywhere";
          confirmation.textContent = "Снятие в минус подтверждено";
          row.append(confirmation);
        }
        return row;
      }) : [];
      // Добавляет операции в историю от новых к старым.
      rows.reverse().forEach((row) => fragment.append(row));
      byId("history-list").replaceChildren(fragment);
    }
  }

  byId("deposit-amount").addEventListener("input", renderSavingsDetails);
  // Отменяет пополнение цели и возвращает фокус на её кнопку.
  byId("cancel-deposit").addEventListener("click", () => {
    if (!savingsWritePending) focusGoalAction("deposit", closeDeposit());
  });
  // Закрывает историю цели и возвращает фокус на её кнопку.
  byId("close-history").addEventListener("click", () => {
    const id = historyGoalId;
    historyGoalId = null;
    byId("goal-history").hidden = true;
    focusGoalAction("history", id);
  });
  // Проверяет и сохраняет пополнение цели.
  byId("deposit-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (savingsWritePending || depositGoalId === null) return;
    byId("goal-status").textContent = "";
    const amount = parseAmount(byId("deposit-amount").value);
    fieldError("deposit-amount", amount === null ? "Введите целую сумму от 1 до 9 007 199 254 740 991 ₸." : "");
    if (amount === null) { byId("deposit-amount").focus(); return; }
    const id = depositGoalId;
    let saved = false;
    savingsWritePending = true;
    renderSavings(new Date());
    try {
      // Загружает свежие накопления и записывает пополнение.
      const deposit = () => {
        loadSavings();
        // Проверяет, существует ли пополняемая цель.
        if (!savingsReadable || !savings.goals.some((goal) => goal.id === id)) return;
        const operation = { id: savingsId(), type: "deposit", amount, date: localDate() };
        // Добавляет операцию пополнения в выбранную цель.
        const next = { ...savings, goals: savings.goals.map((goal) => goal.id === id ? { ...goal, operations: [...goal.operations, operation] } : goal) };
        localStorage.setItem(SAVINGS_KEY, JSON.stringify(next));
        savings = next;
        saved = true;
        closeDeposit();
        byId("goal-status").textContent = "Пополнение сохранено";
      };
      if (navigator.locks?.request) await navigator.locks.request(SAVINGS_KEY, deposit);
      else deposit();
    } catch {
      savingsError("Не удалось сохранить пополнение. Введённая сумма оставлена, попробуйте снова.");
    } finally {
      savingsWritePending = false;
      renderSavings(new Date());
      if (saved) focusGoalAction("deposit", id);
    }
  });
  // Обновляет форму снятия и подтверждение превышения остатка.
  function renderWithdrawal() {
    // Находит цель, открытую для снятия денег.
    const goal = savingsReadable ? savings.goals.find((item) => item.id === withdrawGoalId) : null;
    const amount = parseAmount(byId("withdraw-amount").value);
    if (withdrawConfirmation && (!goal || JSON.stringify(goal) !== withdrawConfirmation.goal || amount !== withdrawConfirmation.amount)) {
      withdrawConfirmation = null;
      withdrawNotice = "Данные изменились. Проверьте результат и нажмите «Снять» заново.";
    }
    byId("withdraw-confirmation").hidden = !withdrawConfirmation;
    byId("withdraw-amount").disabled = savingsWritePending || Boolean(withdrawConfirmation);
    byId("save-withdraw").disabled = savingsWritePending || !goal || Boolean(withdrawConfirmation);
    if (withdrawGoalId === null) return;
    byId("withdraw-goal-name").textContent = goal ? goal.name : "Цель недоступна";
    byId("withdraw-current").textContent = goal ? savingsMoney(goalBalance(goal)) : "—";
    byId("withdraw-next").textContent = goal && amount !== null ? savingsMoney(goalBalance(goal) - BigInt(amount)) : "—";
    byId("withdraw-state").textContent = !savingsReadable ? "Не удалось прочитать накопления. Снятие приостановлено." : !goal ? "Цель удалена в другой вкладке. Снятие не сохранено." : withdrawNotice;
    if (withdrawConfirmation) {
      byId("withdraw-confirm-name").textContent = goal.name;
      byId("withdraw-confirm-amount").textContent = money(amount);
      byId("withdraw-confirm-current").textContent = savingsMoney(goalBalance(goal));
      byId("withdraw-confirm-next").textContent = savingsMoney(goalBalance(goal) - BigInt(amount));
    }
  }

  // Закрывает форму снятия денег и очищает её состояние.
  function closeWithdrawal() {
    const id = withdrawGoalId;
    withdrawGoalId = null;
    withdrawConfirmation = null;
    withdrawNotice = "";
    byId("withdraw-editor").hidden = true;
    byId("withdraw-confirmation").hidden = true;
    byId("withdraw-form").reset();
    fieldError("withdraw-amount", "");
    return id;
  }

  // Сбрасывает подтверждение снятия после изменения суммы.
  byId("withdraw-amount").addEventListener("input", () => {
    withdrawNotice = "";
    renderWithdrawal();
  });
  // Отменяет снятие и возвращает фокус на кнопку цели.
  byId("cancel-withdraw").addEventListener("click", () => {
    if (!savingsWritePending) focusGoalAction("withdraw", closeWithdrawal());
  });
  // Отменяет подтверждение снятия сверх остатка.
  byId("cancel-withdraw-confirm").addEventListener("click", () => {
    if (savingsWritePending) return;
    withdrawConfirmation = null;
    withdrawNotice = "";
    renderWithdrawal();
    byId("withdraw-amount").focus();
  });
  // Проверяет снятие денег после отправки формы.
  byId("withdraw-form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!withdrawConfirmation) return changeWithdrawal(false);
  });
  // Продолжает снятие после подтверждения превышения остатка.
  byId("confirm-withdraw").addEventListener("click", () => changeWithdrawal(true));

  // Проверяет и сохраняет снятие денег с цели.
  async function changeWithdrawal(confirmed) {
    if (savingsWritePending || withdrawGoalId === null || (confirmed && !withdrawConfirmation)) return;
    byId("goal-status").textContent = "";
    const amount = parseAmount(byId("withdraw-amount").value);
    fieldError("withdraw-amount", amount === null ? "Введите целую сумму от 1 до 9 007 199 254 740 991 ₸." : "");
    if (amount === null) { byId("withdraw-amount").focus(); return; }
    const id = withdrawGoalId;
    const confirmation = confirmed ? withdrawConfirmation : null;
    let saved = false;
    let requestedConfirmation = false;
    savingsWritePending = true;
    withdrawNotice = "";
    renderSavings(new Date());
    try {
      // Загружает свежие накопления и записывает операцию снятия.
      const withdraw = () => {
        loadSavings();
        if (!savingsReadable) return;
        // Находит цель для сохранения снятия денег.
        const goal = savings.goals.find((item) => item.id === id);
        if (!goal) return;
        if (confirmed && (withdrawConfirmation !== confirmation || JSON.stringify(goal) !== confirmation.goal || amount !== confirmation.amount)) {
          withdrawConfirmation = null;
          withdrawNotice = "Данные изменились. Проверьте результат и нажмите «Снять» заново.";
          return;
        }
        const balance = goalBalance(goal) - BigInt(amount);
        if (balance < 0n && !confirmed) {
          withdrawConfirmation = { id, amount, goal: JSON.stringify(goal) };
          requestedConfirmation = true;
          return;
        }
        const operation = { id: savingsId(), type: "withdraw", amount, date: localDate(), confirmedNegative: balance < 0n };
        // Добавляет операцию снятия в выбранную цель.
        const next = { ...savings, goals: savings.goals.map((item) => item.id === id ? { ...item, operations: [...item.operations, operation] } : item) };
        localStorage.setItem(SAVINGS_KEY, JSON.stringify(next));
        savings = next;
        saved = true;
        closeWithdrawal();
        byId("goal-status").textContent = "Снятие сохранено";
      };
      if (navigator.locks?.request) await navigator.locks.request(SAVINGS_KEY, withdraw);
      else withdraw();
    } catch {
      withdrawConfirmation = null;
      savingsError("Не удалось сохранить снятие. Введённая сумма оставлена, попробуйте снова.");
    } finally {
      savingsWritePending = false;
      renderSavings(new Date());
      if (saved) focusGoalAction("withdraw", id);
      else if (requestedConfirmation && withdrawConfirmation) byId("cancel-withdraw-confirm").focus();
      else if (!withdrawConfirmation) byId("withdraw-amount").focus();
    }
  }

  // Закрывает форму новой цели и убирает ошибки полей.
  function closeGoalForm() {
    byId("goal-editor").hidden = true;
    byId("create-goal").setAttribute("aria-expanded", "false");
    byId("goal-form").reset();
    // Убирает ошибки полей новой цели.
    goalFields.forEach((id) => fieldError(id, ""));
    byId("goal-date-preview").textContent = "";
    byId("create-goal").focus();
  }
  // Открывает форму создания цели накопления.
  byId("create-goal").addEventListener("click", () => {
    if (!savingsReadable || savingsWritePending) return;
    renderSavings(new Date());
    byId("goal-status").textContent = "";
    byId("goal-editor").hidden = false;
    byId("create-goal").setAttribute("aria-expanded", "true");
    byId("goal-name").focus();
  });
  // Отменяет создание цели и возвращает фокус на кнопку.
  byId("cancel-goal").addEventListener("click", () => {
    if (!savingsWritePending) closeGoalForm();
  });
  // Обновляет отображение даты новой цели.
  byId("goal-date").addEventListener("input", () => {
    const value = byId("goal-date").value;
    byId("goal-date-preview").textContent = validDate(value) ? displayDate(value) : "";
  });

  // Проверяет и сохраняет новую цель накопления.
  byId("goal-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (savingsWritePending || byId("goal-editor").hidden) return;
    byId("goal-status").textContent = "";
    const name = byId("goal-name").value.trim();
    const description = byId("goal-description").value.trim();
    const target = parseAmount(byId("goal-target").value);
    const initialText = byId("goal-initial").value.trim().replace(/[ \u00a0\u202f]/g, "");
    const initial = /^0+$/.test(initialText) ? 0 : parseAmount(initialText);
    const date = byId("goal-date").value;
    fieldError("goal-name", !name || Array.from(name).length > 100 ? "Введите название от 1 до 100 символов." : "");
    fieldError("goal-description", Array.from(description).length > 1000 ? "Описание — не больше 1 000 символов." : "");
    fieldError("goal-target", target === null ? "Введите целую сумму от 1 до 9 007 199 254 740 991 ₸." : "");
    fieldError("goal-initial", initial === null ? "Введите целую сумму от 0 до 9 007 199 254 740 991 ₸." : "");
    fieldError("goal-date", !validDate(date) ? "Укажите корректную желаемую дату." : "");
    const invalid = byId("goal-form").querySelector('[aria-invalid="true"]');
    if (invalid) { invalid.focus(); return; }
    savingsWritePending = true;
    renderSavings(new Date());
    // Загружает свежие накопления и записывает новую цель.
    const create = () => {
      loadSavings();
      if (!savingsReadable) return;
      const operations = initial ? [{ id: savingsId(), type: "initial", amount: initial, date: localDate() }] : [];
      const goal = { id: savingsId(), name, description, target, date, operations };
      const next = { version: 1, goals: [goal, ...savings.goals] };
      localStorage.setItem(SAVINGS_KEY, JSON.stringify(next));
      savings = next;
      closeGoalForm();
      byId("goal-status").textContent = "Цель создана";
    };
    try {
      if (navigator.locks?.request) await navigator.locks.request(SAVINGS_KEY, create);
      else create();
    } catch {
      savingsError("Не удалось сохранить цель. Введённые поля оставлены, попробуйте снова.");
    } finally {
      savingsWritePending = false;
      renderSavings(new Date());
      if (byId("goal-editor").hidden) byId("create-goal").focus();
    }
  });

  // Возвращает дату в формате YYYY-MM-DD по местному времени.
  function localDate(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  // Проверяет существование даты в формате YYYY-MM-DD.
  function validDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return false;
    const date = new Date(`${value}T12:00:00`);
    return Number.isFinite(date.getTime()) && localDate(date) === value;
  }

  // Преобразует введённую сумму в положительное целое число или возвращает null.
  function parseAmount(value) {
    const normalized = value.trim().replace(/[ \u00a0\u202f]/g, "");
    if (!/^\d+$/.test(normalized)) return null;
    const amount = Number(normalized);
    return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
  }

  // Форматирует сумму в тенге с пробелами между тысячами.
  function money(value) {
    return `${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} ₸`;
  }

  // Складывает суммы записей с точностью целых чисел.
  function total(records) {
    // Прибавляет сумму очередной записи к итогу.
    return records.reduce((sum, record) => sum + BigInt(record.amount), 0n);
  }

  // Преобразует дату в формат ДД.ММ.ГГГГ для отображения.
  function displayDate(value) {
    return value.split("-").reverse().join(".");
  }

  // Показывает или скрывает ошибку указанного поля.
  function fieldError(id, message) {
    byId(id).setAttribute("aria-invalid", String(Boolean(message)));
    byId(`${id}-error`).textContent = message;
    byId(`${id}-error`).hidden = !message;
  }

  // Показывает или скрывает ошибку хранения расходов.
  function storageError(message) {
    byId("storage-error").textContent = message;
    byId("storage-error").hidden = !message;
  }

  // Показывает или скрывает ошибку бюджета.
  function budgetError(message) {
    byId("budget-error").textContent = message;
    byId("budget-error").hidden = !message;
  }

  // Проверяет сохранённые месячные лимиты статей.
  function validLimits(saved) {
    return saved && typeof saved === "object" && !Array.isArray(saved) &&
      // Проверяет формат месяца и структуру его лимитов.
      Object.entries(saved).every(([month, limits]) =>
        /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(month) && limits &&
        typeof limits === "object" && !Array.isArray(limits) &&
        // Проверяет название статьи и положительную целую сумму лимита.
        Object.entries(limits).every(([name, amount]) => name.trim().length > 0 &&
          Number.isSafeInteger(amount) && amount > 0));
  }

  // Проверяет поля сохранённой траты.
  function validExpense(item) {
    return item && Number.isSafeInteger(item.amount) && item.amount > 0 &&
      typeof item.category === "string" && validDate(item.date) && typeof item.comment === "string";
  }

  // Проверяет структуру статей, трат и их взаимные ссылки.
  function validateDaily(saved) {
    if (!saved || saved.version !== 1 || !Array.isArray(saved.articles) ||
        !Array.isArray(saved.expenses) || !validLimits(saved.legacyBudgets)) throw new Error("Invalid daily data");
    const ids = new Set();
    // Проверяет поля и уникальность идентификатора статьи.
    saved.articles.forEach((article) => {
      // Imported names are preserved exactly, even when longer than the new input limit.
      if (!article || typeof article.id !== "string" || !article.id || ids.has(article.id) ||
          typeof article.name !== "string" || !article.name.trim() ||
          !["month", "week"].includes(article.period) || typeof article.archived !== "boolean" ||
          (article.limit !== null && (!Number.isSafeInteger(article.limit) || article.limit <= 0))) {
        throw new Error("Invalid article");
      }
      ids.add(article.id);
    });
    // Проверяет траты и наличие их статей.
    if (!saved.expenses.every((item) => validExpense(item) && ids.has(item.category))) {
      throw new Error("Invalid expense reference");
    }
    return saved;
  }

  // Переносит прежние расходы и бюджеты в общее хранилище.
  function migrateDaily() {
    const expenseRaw = localStorage.getItem(STORAGE_KEY);
    const budgetRaw = localStorage.getItem(BUDGET_KEY);
    const oldExpenses = expenseRaw === null ? [] : JSON.parse(expenseRaw);
    const oldBudgets = budgetRaw === null ? {} : JSON.parse(budgetRaw);
    // Проверяет прежние траты перед переносом.
    if (!Array.isArray(oldExpenses) || !oldExpenses.every((item) => validExpense(item) && item.category.trim()) ||
        !validLimits(oldBudgets)) throw new Error("Invalid legacy data");
    // Собирает названия статей из прежних трат.
    const names = new Set(oldExpenses.map((item) => item.category));
    // Собирает названия статей из прежних бюджетов.
    Object.values(oldBudgets).forEach((limits) => Object.keys(limits).forEach((name) => names.add(name)));
    const month = localDate().slice(0, 7);
    // Создаёт статьи из прежних названий и лимитов.
    const articles = [...names].map((name, index) => ({
      id: `imported-${index + 1}`, name, period: "month", archived: false,
      limit: Object.hasOwn(oldBudgets[month] || {}, name) ? oldBudgets[month][name] : null
    }));
    // Связывает названия перенесённых статей с идентификаторами.
    const ids = new Map(articles.map((article) => [article.name, article.id]));
    const next = validateDaily({
      version: 1, articles,
      // Заменяет названия статей в прежних тратах их идентификаторами.
      expenses: oldExpenses.map((item) => ({ ...item, category: ids.get(item.category) })),
      legacyBudgets: oldBudgets
    });
    // One atomic write completes migration. Both original keys stay untouched as backup.
    localStorage.setItem(DAILY_KEY, JSON.stringify(next));
    return next;
  }

  // Применяет загруженные статьи и траты к состоянию страницы.
  function applyDaily(saved, raw) {
    daily = saved;
    expenses = saved.expenses;
    // Получает идентификаторы загруженных статей.
    categories = saved.articles.map((article) => article.id);
    savedSnapshot = raw;
    storageReadable = true;
    budgetsReadable = true;
    storageError("");
    budgetError("");
  }

  // Проверяет и сохраняет статьи и траты одной записью.
  function saveDaily(next) {
    validateDaily(next);
    const raw = JSON.stringify(next);
    localStorage.setItem(DAILY_KEY, raw);
    applyDaily(next, raw);
  }

  // Загружает статьи и траты, при необходимости перенося прежние данные.
  function load(allowMigration = false) {
    try {
      const raw = localStorage.getItem(DAILY_KEY);
      if (raw !== null && raw === savedSnapshot && storageReadable) return;
      const saved = raw === null && allowMigration ? migrateDaily() : validateDaily(JSON.parse(raw));
      selectedExpense = null;
      applyDaily(saved, raw === null ? JSON.stringify(saved) : raw);
    } catch {
      storageReadable = false;
      budgetsReadable = false;
      storageError("Не удалось прочитать или перенести статьи и траты. Изменения приостановлены, исходные данные сохранены. Попробуйте обновить страницу.");
      budgetError("Статьи и лимиты недоступны. Сохранённые данные не изменены.");
    }
  }

  // Проверяет заполнение и уникальность названия статьи.
  function articleNameError(name, exceptId = null) {
    if (!name || Array.from(name).length > 100) return "Введите название от 1 до 100 символов.";
    // Проверяет совпадение названия с другими статьями без учёта регистра.
    if (daily.articles.some((article) => article.id !== exceptId && article.name.trim().toLocaleLowerCase("ru-RU") === name.toLocaleLowerCase("ru-RU"))) {
      return "Такая статья уже есть. Выберите другое название или восстановите статью из архива.";
    }
    return "";
  }

  // Закрывает редактор статьи и очищает его состояние.
  function closeArticleEditor() {
    const id = editArticleId;
    editArticleId = null;
    editArticleSnapshot = null;
    editArticleConflict = false;
    byId("article-editor").hidden = true;
    byId("article-editor").reset();
    fieldError("article-name", "");
    fieldError("article-amount", "");
    fieldError("article-period", "");
    byId("create-article").setAttribute("aria-expanded", "false");
    (byId(`article-edit-${id}`) || byId("create-article")).focus();
  }

  // Обновляет редактор статьи и предупреждение о конфликте.
  function renderArticleEditorState() {
    // Находит статью, открытую для изменения.
    const article = daily.articles.find((item) => item.id === editArticleId);
    if (editArticleId !== null && storageReadable && (!article || JSON.stringify(article) !== editArticleSnapshot)) {
      editArticleConflict = true;
    }
    const message = !storageReadable ? "Статьи недоступны. Попробуйте обновить страницу."
      : editArticleConflict ? "Статья изменена или удалена в другой вкладке. Отмените правку и откройте статью заново." : "";
    byId("article-edit-state").textContent = message;
    byId("article-edit-state").hidden = !message;
    byId("save-article").disabled = !storageReadable || editArticleConflict;
  }

  // Открывает редактор выбранной статьи бюджета.
  function openArticleEdit(id) {
    if (expenseWritePending) return;
    load();
    // Находит выбранную статью для заполнения редактора.
    const article = storageReadable && daily.articles.find((item) => item.id === id);
    if (!article) { render(); return; }
    articleAction = null;
    editArticleId = id;
    editArticleSnapshot = JSON.stringify(article);
    editArticleConflict = false;
    byId("article-name").value = article.name;
    byId("article-amount").value = article.limit === null ? "" : String(article.limit).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    byId("article-period").value = article.period;
    fieldError("article-name", "");
    fieldError("article-amount", "");
    fieldError("article-period", "");
    byId("article-form-heading").textContent = "Изменить статью";
    byId("article-edit-note").hidden = false;
    byId("article-editor").hidden = false;
    byId("create-article").setAttribute("aria-expanded", "false");
    byId("article-status").textContent = "";
    render();
    byId("article-name").focus();
  }

  // Возвращает предупреждение, мешающее действию со статьёй.
  function articleActionMessage(action) {
    // Находит статью для проверки доступности действия.
    const article = daily.articles.find((item) => item.id === action.id);
    if (!storageReadable) return "Статьи недоступны. Попробуйте обновить страницу.";
    if (!article || JSON.stringify(article) !== action.snapshot) action.conflict = true;
    // Проверяет наличие трат перед удалением статьи.
    if (action.type === "delete" && expenses.some((item) => item.category === action.id)) {
      action.conflict = true;
      return "У статьи есть траты. Удаление недоступно; используйте архив.";
    }
    return action.conflict ? "Статья изменена или удалена в другой вкладке. Отмените действие и откройте статью заново." : "";
  }

  // Обновляет подтверждение действия со статьёй.
  function renderArticleAction() {
    byId("article-action").hidden = articleAction === null;
    if (!articleAction) return;
    const message = articleActionMessage(articleAction);
    byId("article-action-state").textContent = message;
    byId("article-action-state").hidden = !message;
    byId("confirm-article-action").disabled = Boolean(message);
  }

  // Открывает подтверждение удаления, архивации или восстановления статьи.
  function openArticleAction(id, type) {
    if (expenseWritePending) return;
    load();
    // Находит статью для подтверждения выбранного действия.
    const article = storageReadable && daily.articles.find((item) => item.id === id);
    if (!article) { render(); return; }
    const action = { id, type, snapshot: JSON.stringify(article), conflict: false };
    if (type === "restore") {
      closeArticleEditor();
      articleAction = null;
      void commitArticleAction(action);
      return;
    }
    // Проверяет наличие трат перед показом удаления статьи.
    if (type === "delete" && expenses.some((item) => item.category === id)) { render(); return; }
    closeArticleEditor();
    articleAction = action;
    byId("article-status").textContent = "";
    byId("article-action-heading").textContent = type === "archive" ? `В архив: «${article.name}»?` : `Удалить статью «${article.name}»?`;
    byId("article-action-description").textContent = type === "archive"
      ? "Статья исчезнет из выбора новых трат и текущего плана. Расходы сохранятся в истории и итогах, поэтому общий остаток может уменьшиться. Статью можно восстановить из архива."
      : "У статьи нет трат. После подтверждения восстановить удалённую статью нельзя.";
    byId("confirm-article-action").classList.toggle("is-delete", type === "delete");
    byId("confirm-article-action").textContent = type === "archive" ? "В архив" : "Удалить";
    render();
    byId("cancel-article-action").focus();
  }

  // Сохраняет подтверждённое действие со статьёй.
  async function commitArticleAction(action) {
    if (expenseWritePending) return;
    byId("article-status").textContent = "";
    // Проверяет свежие данные и записывает действие со статьёй.
    await changeExpenses(() => {
      load();
      const message = articleActionMessage(action);
      if (message) {
        byId("article-status").textContent = "";
        if (action.type === "restore") budgetError(message);
        render();
        return;
      }
      // Исключает удаляемую статью из списка.
      const articles = action.type === "delete" ? daily.articles.filter((item) => item.id !== action.id)
        // Меняет признак архивации выбранной статьи.
        : daily.articles.map((item) => item.id === action.id ? { ...item, archived: action.type === "archive" } : item);
      try {
        saveDaily({ ...daily, articles });
      } catch {
        budgetError("Не удалось сохранить действие со статьёй. Данные не изменены, попробуйте снова.");
        render();
        return;
      }
      articleAction = null;
      render();
      byId("article-status").textContent = action.type === "delete" ? "Статья удалена" : action.type === "archive" ? "Статья в архиве" : "Статья восстановлена";
      (byId(`article-edit-${action.id}`) || byId("create-article")).focus();
    });
  }

  // Выполняет подтверждённое действие со статьёй.
  byId("confirm-article-action").addEventListener("click", () => {
    if (articleAction) void commitArticleAction(articleAction);
  });
  // Отменяет действие со статьёй и возвращает фокус на её кнопку.
  byId("cancel-article-action").addEventListener("click", () => {
    if (expenseWritePending) return;
    const id = articleAction?.id;
    articleAction = null;
    renderArticleAction();
    (byId(`article-edit-${id}`) || byId("create-article")).focus();
  });

  // Подключает кнопки создания статьи бюджета.
  document.querySelectorAll("[data-create-article]").forEach((button) => {
    // Открывает пустой редактор новой статьи.
    button.addEventListener("click", () => {
      if (expenseWritePending) return;
      if (editArticleId !== null) closeArticleEditor();
      articleAction = null;
      showView("budget");
      byId("article-form-heading").textContent = "Новая статья";
      byId("article-edit-note").hidden = true;
      byId("article-editor").hidden = false;
      byId("create-article").setAttribute("aria-expanded", "true");
      byId("article-status").textContent = "";
      byId("article-name").focus();
    });
  });
  // Отменяет редактирование статьи и возвращает фокус.
  byId("cancel-article").addEventListener("click", () => {
    if (!expenseWritePending) closeArticleEditor();
  });
  // Проверяет и сохраняет новую или изменённую статью.
  byId("article-editor").addEventListener("submit", (event) => {
    event.preventDefault();
    if (expenseWritePending) return;
    const name = byId("article-name").value.trim();
    const amount = parseAmount(byId("article-amount").value);
    const period = byId("article-period").value;
    renderArticleEditorState();
    if (!storageReadable || editArticleConflict) return;
    const editingId = editArticleId;
    const editingSnapshot = editArticleSnapshot;
    fieldError("article-name", articleNameError(name, editingId));
    fieldError("article-amount", amount === null ? "Введите положительную целую сумму до 9 007 199 254 740 991 ₸." : "");
    fieldError("article-period", ["month", "week"].includes(period) ? "" : "Выберите месяц или неделю.");
    const invalid = byId("article-editor").querySelector('[aria-invalid="true"]');
    if (invalid) { invalid.focus(); return; }
    const enteredName = byId("article-name").value;
    const enteredAmount = byId("article-amount").value;
    byId("article-status").textContent = "";
    // Проверяет свежие данные и записывает статью бюджета.
    void changeExpenses(() => {
      load();
      if (!storageReadable) { render(); return; }
      renderArticleEditorState();
      if (editingId !== editArticleId || editingSnapshot !== editArticleSnapshot || editArticleConflict) { render(); return; }
      const error = articleNameError(name, editingId);
      fieldError("article-name", error);
      if (error) { byId("article-name").focus(); render(); return; }
      let id = editingId;
      // Проверяет, занят ли идентификатор новой статьи.
      if (id === null) do { id = savingsId(); } while (daily.articles.some((article) => article.id === id));
      const articles = editingId === null ? [...daily.articles, { id, name, limit: amount, period, archived: false }]
        // Заменяет название, лимит и период изменяемой статьи.
        : daily.articles.map((article) => article.id === id ? { ...article, name, limit: amount, period } : article);
      try {
        saveDaily({ ...daily, articles });
      } catch {
        budgetError("Не удалось сохранить статью. Поля сохранены, попробуйте снова.");
        render();
        return;
      }
      if (byId("article-name").value === enteredName && byId("article-amount").value === enteredAmount && byId("article-period").value === period) {
        closeArticleEditor();
      } else if (editingId !== null) {
        // Находит сохранённую статью для обновления снимка редактора.
        editArticleSnapshot = JSON.stringify(daily.articles.find((article) => article.id === editingId));
      }
      render();
      if (editingId === null) byId("category").value = id;
      if (byId("article-editor").hidden) (byId(`article-edit-${id}`) || byId("create-article")).focus();
      byId("article-status").textContent = editingId === null ? "Статья создана" : "Статья изменена";
    });
  });

  let renderedArticleChoices = "";
  // Обновляет варианты активных статей в форме траты.
  function renderArticleChoices() {
    // Выбирает статьи, доступные для новых трат.
    const active = storageReadable ? daily.articles.filter((article) => !article.archived) : [];
    // Получает идентификаторы и названия для сравнения списка статей.
    const signature = JSON.stringify(active.map(({ id, name }) => [id, name]));
    const select = byId("category");
    if (signature !== renderedArticleChoices) {
      const previous = select.value;
      // Создаёт вариант выбора активной статьи.
      const options = active.map((article) => {
        const option = document.createElement("option");
        option.value = article.id;
        option.textContent = article.name;
        return option;
      });
      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = "Выберите статью";
      placeholder.hidden = true;
      if (options.length) options[0].defaultSelected = true;
      select.replaceChildren(placeholder, ...options);
      // Проверяет доступность ранее выбранной статьи.
      if (active.some((article) => article.id === previous)) select.value = previous;
      else if (previous) select.value = "";
      renderedArticleChoices = signature;
    }
    select.disabled = !active.length;
    byId("category-hint").textContent = storageReadable
      ? "Сначала создайте статью в бюджете." : "Статьи недоступны. Попробуйте обновить страницу.";
    byId("category-hint").hidden = active.length > 0;
    byId("expense-create-article").hidden = !storageReadable || active.length > 0;
    byId("create-article").disabled = !storageReadable;
    renderArticleEditorState();
    renderArticleAction();
    byId("budget-empty").hidden = !storageReadable || active.length > 0;
  }

  let renderedArticleCards = "";

  // Рассчитывает границы текущих месяца и недели по местному времени.
  function budgetCalendar(now) {
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 12);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 12);
    const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
    weekStart.setDate(weekStart.getDate() - (weekStart.getDay() + 6) % 7);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    return { monthStart, monthEnd, weekStart, weekEnd };
  }

  // Рассчитывает план статьи на день с распределением остатка тенге.
  function articleDayPlan(article, date) {
    if (article.limit === null || article.archived) return null;
    const days = article.period === "week" ? 7 : new Date(date.getFullYear(), date.getMonth() + 1, 0, 12).getDate();
    const index = article.period === "week" ? (date.getDay() + 6) % 7 : date.getDate() - 1;
    const limit = BigInt(article.limit);
    return limit / BigInt(days) + (BigInt(index) < limit % BigInt(days) ? 1n : 0n);
  }

  // Складывает дневные планы статьи за указанный период.
  function articlePlanBetween(article, first, last) {
    if (article.limit === null || article.archived) return null;
    let sum = 0n;
    // Advance calendar dates, never divide elapsed milliseconds by a day length.
    for (const day = new Date(first); day <= last; day.setDate(day.getDate() + 1)) {
      sum += articleDayPlan(article, day);
    }
    return sum;
  }

  // Рассчитывает общий план бюджета на текущий месяц.
  function monthBudgetPlan(now) {
    const { monthStart, monthEnd } = budgetCalendar(now);
    // Прибавляет месячный план очередной статьи к общему плану.
    return daily.articles.reduce((sum, article) => sum + (articlePlanBetween(article, monthStart, monthEnd) ?? 0n), 0n);
  }

  // Рассчитывает лимит, траты, остаток и планы статьи за её период.
  function articleBudget(article, now, calendar) {
    const weekly = article.period === "week";
    const start = localDate(weekly ? calendar.weekStart : calendar.monthStart);
    const end = localDate(weekly ? calendar.weekEnd : calendar.monthEnd);
    const weekStart = weekly || calendar.weekStart >= calendar.monthStart ? calendar.weekStart : calendar.monthStart;
    const weekEnd = weekly || calendar.weekEnd <= calendar.monthEnd ? calendar.weekEnd : calendar.monthEnd;
    const limit = article.limit === null || article.archived ? null : BigInt(article.limit);
    // Выбирает траты статьи за расчётный период.
    const spent = storageReadable ? total(expenses.filter((item) => item.category === article.id && item.date >= start && item.date <= end)) : null;
    return {
      start, end, weekStart: localDate(weekStart), weekEnd: localDate(weekEnd),
      label: `${weekly ? "Неделя" : "Месяц"} · ${displayDate(start)}–${displayDate(end)}`,
      limit, spent, remaining: limit !== null && spent !== null ? limit - spent : null,
      dayPlan: articleDayPlan(article, now),
      weekPlan: articlePlanBetween(article, weekStart, weekEnd)
    };
  }

  // Форматирует сумму бюджета или показывает прочерк при отсутствии данных.
  function budgetMoney(value) {
    return value === null ? "—" : savingsMoney(value);
  }

  // Показывает бюджет, лимиты и планы статей.
  function renderBudget(now) {
    const month = localDate(now).slice(0, 7);
    const calendar = budgetCalendar(now);
    // Связывает статьи с рассчитанными показателями бюджета.
    const articleTotals = new Map(daily.articles.map((article) => [article.id, articleBudget(article, now, calendar)]));
    renderArticleChoices();
    const cardSignature = JSON.stringify(daily.articles);
    if (renderedArticleCards !== cardSignature) {
      const fragment = document.createDocumentFragment();
      const archive = document.createDocumentFragment();
      // Создаёт карточку статьи бюджета.
      categories.forEach((category, index) => {
        const article = daily.articles[index];
        const row = document.createElement("section");
        row.className = "budget-category md3-budget mt-4 min-w-0 rounded-lg border border-outline-variant p-4 md:p-6 " + (article.archived ? "border-dashed bg-surface" : "bg-surface-container-high");
        const heading = document.createElement("h3");
        heading.className = "md3-budget md3-heading mt-0 mb-2 text-title-small font-semibold wrap-anywhere";
        heading.id = `budget-heading-${index}`;
        heading.textContent = categoryName(category);
        row.setAttribute("aria-labelledby", heading.id);
        row.append(heading);
        // Создаёт элементы показателей статьи бюджета.
        [["period", "budget-note"], ["limit", "budget-limit"], ["spent", "budget-amount"], ["remaining", "budget-amount"], ["day-plan", "budget-amount"], ["week-plan", "budget-amount"], ["warning", "budget-warning"]].forEach(([key, className]) => {
          const text = document.createElement("p");
          text.id = `budget-${key}-${index}`;
          text.className = className + " md3-budget " + ({
            "budget-note": "mt-2 mb-4 min-w-0 text-body-small text-on-surface-variant wrap-anywhere",
            "budget-limit": "mt-0 mb-4 min-w-0 text-body font-semibold tabular-nums wrap-anywhere",
            "budget-amount": "my-2 min-w-0 text-body tabular-nums wrap-anywhere",
            "budget-warning": "my-4 min-w-0 rounded-md border border-error bg-error-container p-4 text-body-small font-semibold text-on-error-container wrap-anywhere"
          })[className];
          row.append(text);
        });
        const controls = document.createElement("div");
        controls.className = "budget-controls md3-budget mt-4 flex flex-wrap items-end gap-4 [&>button]:w-full md:[&>button]:w-auto md:[&>button]:shrink-0 min-w-0 [&>*]:min-w-0 [&>*]:wrap-anywhere";
        // Создаёт кнопки изменения, архивации и удаления статьи.
        [["edit", "Изменить"], [article.archived ? "restore" : "archive", article.archived ? "Восстановить" : "В архив"], ["delete", "Удалить"]].forEach(([action, label]) => {
          const button = document.createElement("button");
          button.className = "md3-budget md3-button md3-focus focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary min-h-12 max-w-full rounded-xl border px-4 py-2 font-sans text-body font-semibold leading-normal wrap-anywhere cursor-pointer enabled:active:shadow-level-2 disabled:cursor-not-allowed disabled:shadow-level-0 disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:border-outline-variant" + " " + (action === "delete" ? "border-error bg-error-container text-on-error-container enabled:hover:bg-error enabled:hover:text-on-error" : "border-outline bg-surface text-on-surface enabled:hover:bg-surface-container-high enabled:hover:border-primary");
          button.type = "button";
          button.id = `article-${action}-${category}`;
          button.textContent = label;
          button.setAttribute("aria-label", `${label}: «${article.name}»`);
          // Открывает выбранное действие со статьёй бюджета.
          button.addEventListener("click", () => action === "edit" ? openArticleEdit(category) : openArticleAction(category, action));
          if (action === "delete") button.setAttribute("aria-describedby", `article-delete-hint-${category}`);
          controls.append(button);
        });
        const hint = document.createElement("p");
        hint.id = `article-delete-hint-${category}`;
        hint.className = "budget-note md3-budget mt-2 mb-4 min-w-0 text-body-small text-on-surface-variant wrap-anywhere";
        row.append(controls, hint);
        (article.archived ? archive : fragment).append(row);
      });
      byId("budget-categories").replaceChildren(fragment);
      byId("archived-articles").replaceChildren(archive);
      renderedArticleCards = cardSignature;
    }
    // Проверяет наличие архивных статей для показа архива.
    byId("article-archive").hidden = !daily.articles.some((article) => article.archived);
    byId("budget-month").textContent = now.toLocaleDateString("ru-RU", { month: "long", year: "numeric" });
    byId("month-label").textContent = byId("budget-month").textContent;
    // Создаёт нулевые итоги трат по статьям.
    const spentByCategory = new Map(categories.map((category) => [category, 0n]));
    // Суммирует траты текущего месяца по статьям.
    if (storageReadable) expenses.forEach((item) => {
      if (item.date.startsWith(`${month}-`)) spentByCategory.set(item.category, spentByCategory.get(item.category) + BigInt(item.amount));
    });
    byId("budget-expenses-error").textContent = storageReadable ? "" : "Не удалось прочитать траты. Потраченные суммы и остатки пока недоступны.";
    byId("budget-expenses-error").hidden = storageReadable;
    // Выбирает показатели статей с заданными лимитами.
    const limits = [...articleTotals.values()].filter((stats) => stats.limit !== null);
    const budgetTotal = monthBudgetPlan(now);
    // Складывает месячные траты по статьям.
    const spentTotal = [...spentByCategory.values()].reduce((sum, amount) => sum + amount, 0n);
    const remainingTotal = storageReadable && budgetsReadable && limits.length ? budgetTotal - spentTotal : null;
    byId("budget-total").textContent = !budgetsReadable ? "—" : limits.length ? money(budgetTotal) : "Не задан";
    byId("budget-spent").textContent = storageReadable ? money(spentTotal) : "—";
    byId("budget-remaining").textContent = remainingTotal === null ? "—" : remainingTotal < 0n ? `−${money(-remainingTotal)}` : money(remainingTotal);
    // Подсчитывает активные статьи для подписи количества лимитов.
    byId("budget-limit-count").textContent = `Лимиты заданы: ${budgetsReadable ? limits.length : "—"} из ${daily.articles.filter((article) => !article.archived).length}`;
    const totalWarning = byId("budget-warning");
    const totalWarningText = remainingTotal !== null && remainingTotal < 0n ? `Перерасход бюджета: ${money(-remainingTotal)}` : "";
    if (totalWarning.textContent !== totalWarningText) totalWarning.textContent = totalWarningText;
    totalWarning.hidden = !totalWarningText;
    // Обновляет показатели и доступность действий каждой статьи.
    categories.forEach((category, index) => {
      const article = daily.articles[index];
      const stats = articleTotals.get(category);
      const periodName = article.period === "week" ? "неделю" : "месяц";
      byId(`budget-period-${index}`).textContent = stats.label;
      byId(`budget-limit-${index}`).textContent = !budgetsReadable ? "Лимит: —"
        : article.archived ? article.limit === null ? "В архиве · Лимит не задан" : `В архиве · Сохранённый лимит в ${periodName}: ${money(article.limit)}`
        : stats.limit === null ? "Лимит не задан" : `Лимит в ${periodName}: ${money(stats.limit)}`;
      const remaining = budgetsReadable ? stats.remaining : null;
      byId(`budget-spent-${index}`).textContent = `Потрачено за период: ${budgetMoney(stats.spent)}`;
      byId(`budget-remaining-${index}`).textContent = `Осталось: ${budgetMoney(remaining)}`;
      byId(`budget-day-plan-${index}`).textContent = `План на сегодня (${displayDate(localDate(now))}): ${budgetMoney(budgetsReadable ? stats.dayPlan : null)}`;
      byId(`budget-week-plan-${index}`).textContent = `План недели (${displayDate(stats.weekStart)}–${displayDate(stats.weekEnd)}): ${budgetMoney(budgetsReadable ? stats.weekPlan : null)}`;
      const warning = byId(`budget-warning-${index}`);
      warning.textContent = remaining !== null && remaining < 0n ? `Перерасход: ${money(-remaining)}` : "";
      warning.hidden = !warning.textContent;
      // Проверяет наличие трат у статьи.
      const hasExpenses = expenses.some((item) => item.category === category);
      byId(`article-edit-${category}`).disabled = !storageReadable;
      byId(`article-${article.archived ? "restore" : "archive"}-${category}`).disabled = !storageReadable;
      byId(`article-delete-${category}`).disabled = !storageReadable || hasExpenses;
      const hint = byId(`article-delete-hint-${category}`);
      hint.textContent = !storageReadable ? "Не удалось проверить траты. Удаление недоступно."
        : hasExpenses ? article.archived ? "Есть траты. Статью с тратами удалить нельзя." : "Есть траты. Вместо удаления используйте «В архив»." : "";
      hint.hidden = !hint.textContent;
    });
    renderOverviewBudget(month, articleTotals, budgetTotal, spentTotal, remainingTotal, limits.length);
    renderOverviewAnalytics(now, month, spentByCategory, spentTotal);
    renderRecentExpenses(month);
  }

  // Показывает пять последних трат выбранного месяца.
  function renderRecentExpenses(month) {
    // Выбирает траты указанного месяца.
    const recent = storageReadable ? expenses.filter((item) => item.date.startsWith(`${month}-`)).slice(0, 5) : [];
    const state = byId("recent-state");
    state.textContent = storageReadable ? "В этом месяце трат пока нет" : "Не удалось прочитать траты. Последние записи пока недоступны.";
    state.hidden = storageReadable && recent.length > 0;
    const fragment = document.createDocumentFragment();
    // Создаёт строку последней траты в обзоре.
    recent.forEach((item) => {
      const row = document.createElement("li");
      row.className = "recent-expense grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,auto)] gap-x-6 gap-y-2 border-t border-outline-variant py-4 [&>*]:min-w-0 [&>*]:wrap-anywhere md3-overview";
      const category = document.createElement("strong");
      category.className = "recent-category text-body font-bold md3-overview";
      category.textContent = categoryName(item.category);
      const amount = document.createElement("strong");
      amount.className = "recent-amount max-w-full text-left text-body font-bold md:max-w-[300px] md:text-right md3-overview";
      amount.textContent = money(item.amount);
      const date = document.createElement("time");
      date.className = "recent-date col-span-full text-body-small text-on-surface-variant md3-overview";
      date.dateTime = item.date;
      date.textContent = displayDate(item.date);
      row.append(category, amount, date);
      if (item.comment) {
        const comment = document.createElement("p");
        comment.className = "recent-comment col-span-full mt-2 mb-0 whitespace-pre-wrap text-body-small text-on-surface-variant md3-overview";
        comment.textContent = item.comment;
        row.append(comment);
      }
      fragment.append(row);
    });
    byId("recent-expenses").replaceChildren(fragment);
  }

  // Выбирает постоянный цвет диаграммы по идентификатору статьи.
  function categoryChartColor(id) {
    // Цвет зависит от постоянного id, а не от места статьи в списке.
    const colors = ["--color-chart-pink", "--color-chart-purple", "--color-chart-blue", "--color-chart-amber"];
    let hash = 0;
    for (let index = 0; index < id.length; index += 1) hash = (hash * 31 + id.charCodeAt(index)) >>> 0;
    return `var(${colors[hash % colors.length]})`;
  }

  // Показывает дневной остаток и диаграммы расходов в обзоре.
  function renderOverviewAnalytics(now, month, spentByCategory, spentTotal) {
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const dailyTotals = Array(daysInMonth).fill(0n);
    if (storageReadable) {
      // Складывает траты выбранного месяца по дням.
      expenses.forEach((item) => {
        if (item.date.startsWith(`${month}-`)) dailyTotals[Number(item.date.slice(8)) - 1] += BigInt(item.amount);
      });
    }
    const today = localDate(now);
    // Рассчитывает дневные планы статей и оставляет заданные значения.
    const dayPlans = budgetsReadable ? daily.articles.map((article) => articleDayPlan(article, now)).filter((plan) => plan !== null) : null;
    // Складывает заданные дневные планы статей.
    const dayPlan = dayPlans?.length ? dayPlans.reduce((sum, plan) => sum + plan, 0n) : null;
    const todaySpent = storageReadable ? dailyTotals[now.getDate() - 1] : null;
    const todayTime = document.createElement("time");
    todayTime.dateTime = today;
    todayTime.textContent = `Сегодня: ${displayDate(today)}`;
    byId("daily-today").replaceChildren(todayTime);
    byId("daily-plan").textContent = !budgetsReadable ? "—" : dayPlan === null ? "Ориентир не задан" : money(dayPlan);
    byId("daily-spent").textContent = budgetMoney(todaySpent);
    const canCompare = dayPlan !== null && todaySpent !== null;
    const remainingText = canCompare && todaySpent <= dayPlan ? `Осталось на сегодня: ${money(dayPlan - todaySpent)}` : "";
    const warningText = canCompare && todaySpent > dayPlan
      ? `Выше дневного ориентира на ${money(todaySpent - dayPlan)}. Это превышение за день. Остаток месяца показан в бюджете по лимитам.` : "";
    // Обновляет текст дневного остатка и предупреждения.
    [["daily-remaining", remainingText], ["daily-warning", warningText]].forEach(([id, text]) => {
      const element = byId(id);
      if (element.textContent !== text) element.textContent = text;
      element.hidden = !text;
    });
    byId("daily-plan-note").textContent = !budgetsReadable || !storageReadable
      ? "Часть данных недоступна. Дневное сравнение пока невозможно."
      : dayPlan === null ? "Задайте активные лимиты в бюджете, чтобы видеть дневной ориентир."
        : "Ориентир — по активным лимитам. Потрачено — по всем обычным тратам. Превышение не уменьшает ориентир следующего дня.";
    byId("daily-set-budget").hidden = !budgetsReadable || dayPlan !== null;
    // Находит наибольшую дневную сумму расходов.
    const maximum = dailyTotals.reduce((max, amount) => amount > max ? amount : max, 0n);
    const state = byId("daily-state");
    state.textContent = storageReadable ? "В этом месяце трат пока нет" : "Не удалось прочитать траты. Динамика пока недоступна.";
    state.hidden = storageReadable && spentTotal > 0n;
    byId("daily-figure").hidden = !storageReadable;
    byId("daily-scale").textContent = storageReadable ? `Максимум за день: ${money(maximum)}` : "";
    const chart = document.createDocumentFragment();
    const dates = document.createDocumentFragment();
    // Создаёт столбец диаграммы расходов за день.
    dailyTotals.forEach((amount, index) => {
      const day = index + 1;
      const date = `${month}-${String(day).padStart(2, "0")}`;
      if (storageReadable) {
        const column = document.createElement("div");
        column.className = date === today ? "day-column is-today min-w-0 grid grid-rows-[minmax(0,1fr)_24px] [&:first-child_.day-label]:justify-self-start [&:last-child_.day-label]:justify-self-end rounded-t-xs [&.is-today]:bg-primary-container [&.is-today]:ring-1 [&.is-today]:ring-inset [&.is-today]:ring-primary [&.is-today_.day-label]:text-on-primary-container [&.is-today_.day-label]:font-bold md3-overview" : "day-column min-w-0 grid grid-rows-[minmax(0,1fr)_24px] [&:first-child_.day-label]:justify-self-start [&:last-child_.day-label]:justify-self-end rounded-t-xs [&.is-today]:bg-primary-container [&.is-today]:ring-1 [&.is-today]:ring-inset [&.is-today]:ring-primary [&.is-today_.day-label]:text-on-primary-container [&.is-today_.day-label]:font-bold md3-overview";
        const bar = document.createElement("div");
        bar.className = "day-bar row-start-1 self-end rounded-t-xs bg-linear-to-t from-chart-purple to-chart-pink md3-overview";
        bar.style.height = `${maximum ? Number(amount * 10000n / maximum) / 100 : 0}%`;
        const label = document.createElement("span");
        label.className = "day-label row-start-2 w-max justify-self-center pt-2 text-center text-nav-state text-on-surface-variant tabular-nums md3-overview";
        label.textContent = day === 1 || day === daysInMonth || (day % 5 === 0 && day <= daysInMonth - 3) ? String(day) : "";
        column.append(bar, label);
        chart.append(column);
      }
      const row = document.createElement("div");
      row.className = "md3-overview grid grid-cols-2 gap-2 border-t border-outline-variant py-4 [&>*]:min-w-0 [&>*]:wrap-anywhere";
      const name = document.createElement("dt");
      name.className = "md3-overview text-body-small";
      const time = document.createElement("time");
      time.dateTime = date;
      time.textContent = displayDate(date);
      name.append(time);
      const value = document.createElement("dd");
      value.className = "md3-overview m-0 text-right text-body-small font-semibold";
      value.textContent = storageReadable ? money(amount) : "—";
      row.append(name, value);
      dates.append(row);
    });
    byId("daily-chart").style.gridTemplateColumns = `repeat(${daysInMonth}, minmax(0, 1fr))`;
    byId("daily-chart").replaceChildren(chart);
    byId("daily-totals").replaceChildren(dates);
    const categoryState = byId("month-category-state");
    categoryState.textContent = storageReadable ? "В этом месяце трат пока нет" : "Не удалось прочитать траты. Распределение по статьям недоступно.";
    categoryState.hidden = storageReadable && spentTotal > 0n;
    byId("month-category-chart").toggleAttribute("hidden", !storageReadable);
    const segments = document.createDocumentFragment();
    let accumulated = 0n;
    let previousEnd = 0;
    const categoryRows = document.createDocumentFragment();
    // Создаёт элемент диаграммы расходов по статье.
    categories.forEach((category) => {
      const row = document.createElement("div");
      const color = categoryChartColor(category);
      row.className = "md3-overview min-w-0 border-t border-outline-variant py-4 [&_dt]:flex [&_dt]:items-center [&_dt]:gap-2 [&_dt]:text-body-small [&_dt]:wrap-anywhere [&_dt]:before:content-[''] [&_dt]:before:size-2 [&_dt]:before:shrink-0 [&_dt]:before:rounded-full [&_dt]:before:bg-(--category-color) [&_dd]:mt-2 [&_dd]:mb-0 [&_dd]:ml-0 [&_dd]:text-title-small [&_dd]:font-semibold [&_dd]:wrap-anywhere";
      row.style.setProperty("--category-color", color);
      const name = document.createElement("dt");
      name.textContent = categoryName(category);
      const value = document.createElement("dd");
      const amount = spentByCategory.get(category);
      if (storageReadable && spentTotal > 0n && amount > 0n) {
        accumulated += amount;
        // Делим целые суммы до преобразования в Number, в том числе для больших итогов.
        const end = Number(accumulated * 1000000n / spentTotal);
        const segment = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        segment.setAttribute("cx", "60");
        segment.setAttribute("cy", "60");
        segment.setAttribute("r", "46");
        segment.setAttribute("pathLength", "100");
        segment.setAttribute("stroke-dasharray", `${(end - previousEnd) / 10000} ${(1000000 - end + previousEnd) / 10000}`);
        segment.setAttribute("stroke-dashoffset", String(-previousEnd / 10000));
        segment.style.stroke = color;
        segments.append(segment);
        previousEnd = end;
      }
      const sum = document.createElement("span");
      sum.textContent = storageReadable ? money(amount) : "—";
      const track = document.createElement("span");
      track.className = "category-share-track mt-2 block h-2 overflow-hidden rounded-sm bg-outline-variant md3-overview";
      track.setAttribute("aria-hidden", "true");
      track.hidden = !storageReadable;
      const fill = document.createElement("span");
      fill.className = "category-share-fill block h-full rounded-[inherit] bg-(--category-color) md3-overview";
      fill.style.width = `${spentTotal ? Number(amount * 10000n / spentTotal) / 100 : 0}%`;
      track.append(fill);
      value.append(sum, track);
      row.append(name, value);
      categoryRows.append(row);
    });
    byId("month-category-segments").replaceChildren(segments);
    byId("month-category-totals").replaceChildren(categoryRows);
  }

  // Показывает месячные итоги и показатели статей в обзоре.
  function renderOverviewBudget(month, articleTotals, budgetTotal, spentTotal, remainingTotal, limitCount) {
    byId("month-total").textContent = storageReadable ? money(spentTotal) : "—";
    byId("expenses-month-total").textContent = byId("month-total").textContent;
    byId("overview-budget-total").textContent = !budgetsReadable ? "—" : limitCount ? money(budgetTotal) : "Не задан";
    byId("overview-remaining").textContent = remainingTotal === null ? "—" : remainingTotal < 0n ? `−${money(-remainingTotal)}` : money(remainingTotal);
    byId("overview-remaining").classList.toggle("is-over-budget", remainingTotal !== null && remainingTotal < 0n);
    // Подсчитывает траты выбранного месяца.
    byId("overview-expense-count").textContent = storageReadable ? String(expenses.filter((item) => item.date.startsWith(`${month}-`)).length) : "—";
    // Подсчитывает активные статьи для подписи лимитов в обзоре.
    byId("overview-limit-count").textContent = `Лимиты: ${budgetsReadable ? limitCount : "—"} из ${daily.articles.filter((article) => !article.archived).length}`;
    byId("overview-budget-note").textContent = !budgetsReadable ? "Лимиты недоступны. Бюджет и остатки пока неизвестны." : !limitCount
      ? "Задайте лимиты в разделе «Бюджет», чтобы видеть остатки."
      : "Остаток рассчитан по активным лимитам. Расходы включают все статьи, в том числе архивные и без лимита.";
    const warning = byId("overview-budget-warning");
    const warningText = remainingTotal !== null && remainingTotal < 0n ? `Перерасход бюджета: ${money(-remainingTotal)}` : "";
    if (warning.textContent !== warningText) warning.textContent = warningText;
    warning.hidden = !warningText;
    const fragment = document.createDocumentFragment();
    // Создаёт строку показателей статьи в обзоре.
    categories.forEach((category, index) => {
      if (daily.articles[index].archived) return;
      const row = document.createElement("section");
      row.className = "overview-budget-category min-w-0 border-t border-outline-variant pt-6 md3-overview";
      const heading = document.createElement("h3");
      heading.className = "md3-overview md3-heading mt-0 mb-4 text-body font-semibold wrap-anywhere";
      heading.id = `overview-category-${index}`;
      heading.textContent = categoryName(category);
      row.setAttribute("aria-labelledby", heading.id);
      const stats = articleTotals.get(category);
      const limit = budgetsReadable ? stats.limit : null;
      const spent = stats.spent;
      const remaining = budgetsReadable ? stats.remaining : null;
      const period = document.createElement("p");
      period.className = "budget-note mt-2 mb-4 text-body-small text-on-surface-variant md3-overview";
      period.textContent = stats.label;
      const details = document.createElement("dl");
      details.className = "overview-category-values m-0 grid grid-cols-1 gap-4 md:grid-cols-3 [&>div]:min-w-0 [&_dt]:text-label [&_dt]:text-on-surface-variant [&_dd]:mt-2 [&_dd]:mb-0 [&_dd]:ml-0 [&_dd]:font-semibold [&_*]:wrap-anywhere md3-overview";
      const values = [
        ["Потрачено", budgetMoney(spent)],
        ["Лимит", !budgetsReadable ? "—" : limit === null ? "Не задан" : money(limit)],
        ["Осталось", remaining === null ? "—" : remaining < 0n ? `−${money(-remaining)}` : money(remaining)]
      ];
      // Добавляет подпись и значение показателя статьи.
      values.forEach(([label, value]) => {
        const pair = document.createElement("div");
        const name = document.createElement("dt");
        name.textContent = label;
        const amount = document.createElement("dd");
        amount.textContent = value;
        pair.append(name, amount);
        details.append(pair);
      });
      const track = document.createElement("div");
      track.className = "budget-track mt-4 h-2 overflow-hidden rounded-sm bg-outline-variant md3-overview";
      track.setAttribute("aria-hidden", "true");
      track.hidden = !storageReadable || limit === null;
      const fill = document.createElement("div");
      fill.className = remaining !== null && remaining < 0n ? "budget-fill is-over-budget h-full rounded-[inherit] bg-primary [&.is-over-budget]:bg-error md3-overview" : "budget-fill h-full rounded-[inherit] bg-primary [&.is-over-budget]:bg-error md3-overview";
      // Divide as integers first: only the bounded display percentage becomes a Number.
      const ratio = limit !== null && spent !== null ? spent * 10000n / limit : 0n;
      fill.style.width = `${Number(ratio > 10000n ? 10000n : ratio) / 100}%`;
      track.append(fill);
      const categoryWarning = document.createElement("p");
      categoryWarning.className = "overview-category-warning mt-4 mb-0 text-body-small font-semibold text-error wrap-anywhere md3-overview";
      categoryWarning.textContent = remaining !== null && remaining < 0n ? `Перерасход: ${money(-remaining)}` : "";
      categoryWarning.hidden = !categoryWarning.textContent;
      row.append(heading, period, details, track, categoryWarning);
      fragment.append(row);
    });
    byId("overview-budget-categories").replaceChildren(fragment);
  }

  // Обновляет разделы страницы и список трат за выбранный период.
  function render(now = new Date(), synchronizeSchedule = true) {
    if (synchronizeSchedule) void synchronizeObligationSchedule(now);
    renderObligations(now);
    renderIncomes(now);
    renderSavings(now);
    if (!dateEdited) byId("date").value = localDate(now);
    renderBudget(now);
    updateQuickPeriod(now);
    const invalidPeriod = (start.value && !validDate(start.value)) || (end.value && !validDate(end.value)) || (start.value && end.value && start.value > end.value);
    byId("period-error").textContent = invalidPeriod ? "Проверьте период: дата «С» должна быть не позже даты «По»." : "";
    byId("period-error").hidden = !invalidPeriod;
    start.setAttribute("aria-invalid", String(Boolean(invalidPeriod)));
    end.setAttribute("aria-invalid", String(Boolean(invalidPeriod)));
    // Выбирает траты между указанными границами периода.
    const visible = invalidPeriod || !storageReadable ? [] : expenses.filter((item) => (!start.value || item.date >= start.value) && (!end.value || item.date <= end.value));
    if (!visible.includes(selectedExpense)) selectedExpense = null;
    byId("delete-expense").disabled = !selectedExpense || !storageReadable;
    byId("period-total").textContent = invalidPeriod || !storageReadable ? "—" : money(total(visible));
    // Создаёт нулевые итоги выбранного периода по статьям.
    const categoryTotals = new Map(categories.map((category) => [category, 0n]));
    // Прибавляет сумму траты к итогу её статьи.
    visible.forEach((item) => categoryTotals.set(item.category, categoryTotals.get(item.category) + BigInt(item.amount)));
    const categoryFragment = document.createDocumentFragment();
    // Создаёт строку итогов выбранного периода по статье.
    categories.forEach((category) => {
      const row = document.createElement("div");
      row.className = "md3-expenses grid grid-cols-1 gap-x-6 gap-y-2 border-t border-outline-variant py-4 md:grid-cols-2";
      const name = document.createElement("dt");
      name.className = "md3-expenses m-0 min-w-0 text-body-small wrap-anywhere";
      name.textContent = categoryName(category);
      const amount = document.createElement("dd");
      amount.className = "md3-expenses m-0 min-w-0 text-left text-body-small font-semibold tabular-nums wrap-anywhere md:text-right";
      amount.textContent = invalidPeriod || !storageReadable ? "—" : money(categoryTotals.get(category));
      row.append(name, amount);
      categoryFragment.append(row);
    });
    byId("category-totals").replaceChildren(categoryFragment);
    byId("expense-count").textContent = `Записей: ${storageReadable ? visible.length : "—"}`;
    byId("empty-state").hidden = !storageReadable || visible.length > 0 || Boolean(invalidPeriod);
    byId("empty-state").textContent = expenses.length ? "За этот период трат нет" : "Пока нет трат";
    // Keep the actual controls (and keyboard focus) while the list is unchanged.
    // Получает идентификаторы и названия статей для сравнения списка трат.
    const expenseNames = JSON.stringify(daily.articles.map(({ id, name }) => [id, name]));
    if (renderedExpenseNames === expenseNames && renderedStorageReadable === storageReadable && renderedSelection === selectedExpense &&
      // Проверяет, совпадает ли состав отображённых трат с новым списком.
      renderedExpenses.length === visible.length && renderedExpenses.every((item, index) => item === visible[index])) return;
    const fragment = document.createDocumentFragment();
    // Создаёт строку траты с выбором, суммой и датой.
    visible.forEach((item) => {
      const row = document.createElement("li");
      row.className = "expense md3-expenses mt-4 grid grid-cols-[44px_minmax(0,1fr)] gap-2 rounded-lg border border-outline-variant bg-surface-container-high py-4 pr-4 pl-0 has-checked:bg-primary-container has-checked:ring-2 has-checked:ring-inset has-checked:ring-primary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary";
      const choice = document.createElement("label");
      choice.className = "expense-select md3-expenses m-0 flex min-h-11 w-11 cursor-pointer items-center justify-center self-start";
      const radio = document.createElement("input");
      radio.className = "md3-expenses md3-focus focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary m-0 size-[22px] min-h-[22px] w-[22px] cursor-pointer p-0 accent-primary disabled:cursor-not-allowed";
      radio.type = "radio";
      radio.name = "selected-expense";
      radio.checked = selectedExpense === item;
      radio.disabled = !storageReadable;
      radio.setAttribute("aria-label", `Выбрать трату: ${categoryName(item.category)}, ${money(item.amount)}, ${displayDate(item.date)}, запись ${expenses.indexOf(item) + 1}`);
      // Выбирает трату и разрешает её удаление.
      radio.addEventListener("change", () => {
        selectedExpense = item;
        renderedSelection = item;
        byId("delete-expense").disabled = false;
        byId("delete-status").textContent = "";
      });
      choice.append(radio);
      const details = document.createElement("div");
      details.className = "expense-details md3-expenses grid min-w-0 grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,auto)] items-start gap-x-4 gap-y-2";
      const category = document.createElement("strong");
      category.className = "expense-category md3-expenses relative flex min-h-9 min-w-0 items-center pl-11 text-body font-bold wrap-anywhere before:absolute before:top-0 before:left-0 before:grid before:size-8 before:place-items-center before:rounded-sm before:text-title before:font-normal before:text-on-primary-container";
      // Сохраняем прежние значки для названий стандартных статей.
      const categoryAppearance = {
        "Продукты": "before:content-['♧'/''] before:bg-primary-container",
        "Транспорт": "before:content-['↔'/''] before:bg-secondary-container",
        "Кредит": "before:content-['▭'/''] before:bg-primary-container",
        "Ипотека": "before:content-['⌂'/''] before:bg-tertiary-container",
        "Расходы на секцию ребёнка": "before:content-['⚑'/''] before:bg-tertiary-container"
      };
      category.className += " " + ((Object.hasOwn(categoryAppearance, categoryName(item.category)) ? categoryAppearance[categoryName(item.category)] : null) || "before:content-['◇'/''] before:bg-primary-container");
      category.textContent = categoryName(item.category);
      const amount = document.createElement("strong");
      amount.className = "expense-amount md3-expenses min-w-0 max-w-full row-start-2 text-left text-body font-bold tabular-nums wrap-anywhere md:row-auto md:max-w-[240px] md:pt-2 md:text-right";
      amount.textContent = money(item.amount);
      const date = document.createElement("time");
      date.className = "expense-date md3-expenses col-span-full text-body-small text-on-surface-variant";
      date.dateTime = item.date;
      date.textContent = displayDate(item.date);
      details.append(category, amount, date);
      if (item.comment) {
        const comment = document.createElement("p");
        comment.className = "expense-comment md3-expenses col-span-full mt-2 mb-0 min-w-0 whitespace-pre-wrap text-body-small text-on-surface-variant wrap-anywhere";
        comment.textContent = item.comment;
        details.append(comment);
      }
      row.append(choice, details);
      fragment.append(row);
    });
    byId("expense-list").replaceChildren(fragment);
    renderedExpenses = visible;
    renderedSelection = selectedExpense;
    renderedStorageReadable = storageReadable;
    renderedExpenseNames = expenseNames;
  }

  // Выполняет изменение статей и трат с защитой от одновременной записи.
  async function changeExpenses(action) {
    if (expenseWritePending) return;
    expenseWritePending = true;
    try {
      if (typeof navigator !== "undefined" && navigator.locks?.request) {
        await navigator.locks.request(DAILY_KEY, action);
      } else {
        action();
      }
    } catch {
      storageError("Не удалось обновить статьи и траты. Поля сохранены, попробуйте снова.");
    } finally {
      expenseWritePending = false;
    }
  }

  // Проверяет форму и добавляет новую трату.
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (expenseWritePending) return;
    if (!dateEdited) byId("date").value = localDate();
    byId("save-status").textContent = "";
    const amount = parseAmount(byId("amount").value);
    const category = byId("category").value;
    const date = byId("date").value;
    fieldError("amount", amount === null ? "Введите положительную целую сумму в тенге, например 5 000." : "");
    // Проверяет доступность выбранной активной статьи.
    fieldError("category", daily.articles.some((article) => article.id === category && !article.archived) ? "" : "Выберите активную статью. Если статей нет, создайте её в бюджете.");
    fieldError("date", validDate(date) ? "" : "Укажите корректную дату.");
    const invalid = form.querySelector('[aria-invalid="true"]');
    if (invalid) { invalid.focus(); return; }
    const enteredAmount = byId("amount").value;
    const enteredComment = byId("comment").value;
    // Загружает свежие данные и сохраняет новую трату.
    changeExpenses(() => {
      // Read inside the lock: a storage event from another tab may still be queued.
      load();
      if (!storageReadable) { render(); return; }
      // Повторно проверяет доступность статьи перед записью траты.
      if (!daily.articles.some((article) => article.id === category && !article.archived)) {
        fieldError("category", "Статья недоступна. Выберите активную статью.");
        render();
        return;
      }
      const next = [{ amount, category, date, comment: enteredComment.trim() }, ...expenses];
      try {
        saveDaily({ ...daily, expenses: next });
      } catch {
        storageError("Не удалось сохранить трату. Проверьте доступ к хранилищу браузера и попробуйте снова. Поля сохранены в форме.");
        render();
        return;
      }
      expenses = next;
      selectedExpense = null;
      byId("delete-status").textContent = "";
      storageError("");
      if (byId("amount").value === enteredAmount) byId("amount").value = "";
      if (byId("comment").value === enteredComment) byId("comment").value = "";
      updateCommentCount();
      render();
      byId("save-status").textContent = "Трата добавлена";
      byId("amount").focus();
    });
  });

  // Проверяет актуальность сохранённых трат перед удалением.
  function deletionDataIsCurrent() {
    try {
      if (localStorage.getItem(DAILY_KEY) === savedSnapshot) return true;
      load();
      render();
      byId("delete-status").textContent = "Список изменился в другой вкладке. Выберите трату заново.";
    } catch {
      storageError("Не удалось проверить сохранённые траты. Ничего не удалено. Попробуйте снова.");
    }
    return false;
  }

  // Запрашивает подтверждение удаления выбранной траты.
  byId("delete-expense").addEventListener("click", () => {
    if (expenseWritePending) return;
    const target = selectedExpense;
    byId("delete-status").textContent = "";
    if (!storageReadable || !target || !expenses.includes(target) || !deletionDataIsCurrent()) return;
    const comment = target.comment ? `\n${target.comment}` : "";
    if (!window.confirm(`Удалить трату?\n${money(target.amount)} · ${categoryName(target.category)}\n${displayDate(target.date)}${comment}\n\nВосстановить запись после удаления нельзя.`)) return;
    // Проверяет актуальность выбора и сохраняет удаление траты.
    changeExpenses(() => {
      if (!deletionDataIsCurrent() || selectedExpense !== target) return;
      // Оставляет все траты, кроме удаляемой.
      const next = expenses.filter((item) => item !== target);
      try {
        saveDaily({ ...daily, expenses: next });
      } catch {
        storageError("Не удалось сохранить удаление. Трата осталась в списке. Попробуйте снова.");
        return;
      }
      expenses = next;
      selectedExpense = null;
      storageError("");
      byId("save-status").textContent = "";
      render();
      byId("delete-status").textContent = "Трата удалена";
    });
  });

  // Отмечает быстрый период трат и сбрасывает выбранную трату.
  function markPeriod(period) {
    activePeriod = period;
    selectedExpense = null;
    byId("delete-status").textContent = "";
    // Обновляет состояние кнопок быстрых периодов трат.
    document.querySelectorAll("[data-period]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.period === period)));
  }

  // Обновляет границы активного быстрого периода по местной дате.
  function updateQuickPeriod(now) {
    if (!activePeriod || activePeriod === "all") return;
    const first = new Date(now);
    let periodEnd = localDate(now);
    if (activePeriod === "month") {
      first.setDate(1);
      periodEnd = localDate(new Date(now.getFullYear(), now.getMonth() + 1, 0));
    } else {
      first.setDate(first.getDate() - Number(activePeriod) + 1);
    }
    const periodStart = localDate(first);
    if (start.value !== periodStart || end.value !== periodEnd) {
      start.value = periodStart;
      end.value = periodEnd;
      markPeriod(activePeriod);
    }
  }

  // Подключает кнопки быстрых периодов трат.
  document.querySelectorAll("[data-period]").forEach((button) => {
    // Выбирает быстрый период и обновляет список трат.
    button.addEventListener("click", () => {
      const period = button.dataset.period;
      markPeriod(period);
      if (period === "all") { start.value = ""; end.value = ""; }
      render();
    });
  });
  // Подключает ручной ввод периода и обновляет траты после изменения дат.
  [start, end].forEach((input) => input.addEventListener("input", () => { markPeriod(""); render(); }));
  // Сохраняет признак ручного изменения даты траты.
  byId("date").addEventListener("input", () => { dateEdited = true; });
  // Перечитывает сохранённые данные и обновляет страницу.
  function refreshData() {
    load();
    loadObligations();
    loadIncomes();
    loadSavings();
    render();
  }

  // Обновляет страницу после изменения данных в другой вкладке.
  window.addEventListener("storage", (event) => {
    if (![DAILY_KEY, INCOME_KEY, SAVINGS_KEY, OBLIGATION_KEY, null].includes(event.key)) return;
    const statuses = [
      [DAILY_KEY, ["delete-status", "article-status"]],
      [INCOME_KEY, ["income-status"]],
      [SAVINGS_KEY, ["goal-status"]],
      [OBLIGATION_KEY, ["obligation-status"]]
    ];
    // Выбирает сообщения, которые нужно очистить после изменения хранилища.
    statuses.forEach(([key, ids]) => {
      // Очищает сообщения раздела с изменившимися данными.
      if (event.key === key || event.key === null) ids.forEach((id) => { byId(id).textContent = ""; });
    });
    refreshData();
  });
  window.addEventListener("focus", refreshData);
  // Обновляет страницу при возвращении в видимую вкладку.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") refreshData();
  });
  setInterval(refreshData, 60000);
  byId("date").value = localDate();
  byId("income-date").value = localDate();
  loadObligations();
  loadIncomes();
  loadSavings();
  // Загружает начальные данные с переносом прежнего формата и показывает страницу.
  void changeExpenses(() => { load(true); render(); });
})();
