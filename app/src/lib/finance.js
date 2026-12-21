// Возвращает дату в формате YYYY-MM-DD по местному времени.
export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

// Проверяет существование даты в формате YYYY-MM-DD.
export function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return false;
  const date = new Date(`${value}T12:00:00`);
  return Number.isFinite(date.getTime()) && localDate(date) === value;
}

// Проверяет сохранённые месячные лимиты статей.
export function validLimits(saved) {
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
export function validExpense(item) {
  return item && Number.isSafeInteger(item.amount) && item.amount > 0 &&
    typeof item.category === "string" && validDate(item.date) && typeof item.comment === "string";
}

// Проверяет структуру статей, трат и их взаимные ссылки.
export function validateDaily(saved) {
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

// Проверяет операции накоплений и допустимость их остатков.
export function validSavingsOperations(operations, uniqueId) {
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

// Вычисляет остаток цели по пополнениям и снятиям.
export function goalBalance(goal) {
  // Прибавляет пополнение или вычитает снятие из остатка цели.
  return goal.operations.reduce((sum, operation) => sum + (operation.type === "withdraw" ? -BigInt(operation.amount) : BigInt(operation.amount)), 0n);
}

// Рассчитывает план статьи на день с распределением остатка тенге.
export function articleDayPlan(article, date) {
  if (article.limit === null || article.archived) return null;
  const days = article.period === "week" ? 7 : new Date(date.getFullYear(), date.getMonth() + 1, 0, 12).getDate();
  const index = article.period === "week" ? (date.getDay() + 6) % 7 : date.getDate() - 1;
  const limit = BigInt(article.limit);
  return limit / BigInt(days) + (BigInt(index) < limit % BigInt(days) ? 1n : 0n);
}

// Складывает дневные планы статьи за указанный период.
export function articlePlanBetween(article, first, last) {
  if (article.limit === null || article.archived) return null;
  let sum = 0n;
  // Advance calendar dates, never divide elapsed milliseconds by a day length.
  for (const day = new Date(first); day <= last; day.setDate(day.getDate() + 1)) {
    sum += articleDayPlan(article, day);
  }
  return sum;
}

// Складывает суммы записей с точностью целых чисел.
export function total(records) {
  // Прибавляет сумму очередной записи к итогу.
  return records.reduce((sum, record) => sum + BigInt(record.amount), 0n);
}

// Преобразует дату в формат ДД.ММ.ГГГГ для отображения.
export function displayDate(value) {
  return value.split("-").reverse().join(".");
}

const obligationFrequencies = { once: true, monthly: true, quarterly: true, yearly: true };

// Загружает и проверяет доходы из хранилища.
export function validateIncomes(saved) {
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

  return saved;
}

// Загружает и проверяет цели накоплений из хранилища.
export function validateSavings(saved) {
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

  return saved;
}

// Загружает и проверяет обязательные платежи из хранилища.
export function validateObligations(saved) {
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

  return saved;
}
