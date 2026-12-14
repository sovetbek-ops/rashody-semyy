"use strict";

const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

// Загружает настоящую логику обратной связи с изолированными полями формы.
function createFeedbackForm() {
  const elements = new Map();
  let focusedId = "";
  // Возвращает поле и сохраняет его обработчики, атрибуты и значение.
  function getElementById(id) {
    if (!elements.has(id)) {
      elements.set(id, {
        id, value: "", textContent: "", attributes: {}, listeners: {},
        selectionStart: 0, selectionEnd: 0,
        // Запоминает обработчик события формы.
        addEventListener(type, listener) { this.listeners[type] = listener; },
        // Сохраняет атрибут доступности поля.
        setAttribute(name, value) { this.attributes[name] = value; },
        // Запоминает поле, получившее фокус.
        focus() { focusedId = id; },
        // Очищает значения полей после успешной отправки.
        reset() { for (const element of elements.values()) element.value = ""; }
      });
    }
    return elements.get(id);
  }
  const source = readFileSync(join(__dirname, "script.js"), "utf8");
  const start = source.indexOf("function getFeedbackNameError(");
  const endMarker = "\nupdateFeedbackMessageCount();";
  const end = source.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, "Блок обратной связи найден");
  const context = vm.createContext({ document: { getElementById } });
  vm.runInContext(source.slice(start, end + endMarker.length), context);
  return { context, getElementById,
    // Возвращает последнее поле, получившее фокус.
    getFocusedId() { return focusedId; }
  };
}

// Проверяет новые границы и сохранение прежних ошибок имени.
test("Имя: минимум две буквы и прежний порядок правил", () => {
  const { context } = createFeedbackForm();
  const minimumError = "Имя должно содержать минимум две буквы.";
  const symbolsError = "В имени допустимы только буквы, одиночные пробелы и дефисы между буквами.";
  const cases = [
    ["А", minimumError], ["И", minimumError], ["Ан", ""], ["Иван", ""],
    ["  А  ", minimumError], ["  Ан  ", ""], ["A", minimumError],
    ["Ә", minimumError], ["Ән", ""], ["𐐀", minimumError], ["𐐀𐐁", ""],
    ["А-Б", ""], ["А Б", ""], ["", "Введите имя."], ["   ", "Введите имя."],
    ["А1", symbolsError], ["А!", symbolsError], ["-А", symbolsError],
    ["А-", symbolsError], ["А--Б", symbolsError], ["А- Б", symbolsError],
    ["А  Б", symbolsError], ["А".repeat(80), ""],
    ["А".repeat(81), "Имя — не больше 80 символов."]
  ];
  for (const [value, expected] of cases) {
    assert.equal(context.getFeedbackNameError(value), expected, JSON.stringify(value));
  }
});

// Проверяет отправку, сохранение ввода, фокус и исправление через события формы.
test("Однобуквенное имя блокирует отправку, исправленное принимается", () => {
  const { getElementById, getFocusedId } = createFeedbackForm();
  const form = getElementById("feedback-form");
  const name = getElementById("feedback-name");
  const error = getElementById("feedback-name-error");
  const status = getElementById("feedback-status");
  // Отправляет форму и проверяет отмену стандартной отправки.
  function submit() {
    let prevented = false;
    form.listeners.submit({ currentTarget: form,
      // Отмечает отмену стандартного действия браузера.
      preventDefault() { prevented = true; }
    });
    assert.equal(prevented, true);
  }
  for (const value of ["А", "И"]) {
    name.value = value;
    status.textContent = "Спасибо, сообщение получено";
    submit();
    assert.equal(error.textContent, "Имя должно содержать минимум две буквы.");
    assert.equal(name.value, value);
    assert.equal(name.attributes["aria-invalid"], "true");
    assert.equal(status.textContent, "");
    assert.equal(getFocusedId(), "feedback-name");
  }
  getElementById("feedback-contact").value = "test.example.test";
  submit();
  const emailError = getElementById("feedback-contact-error").textContent;
  assert.equal(emailError, "Введите E-mail в формате name@example.com.");
  name.value = "Ан";
  form.listeners.input({ target: name });
  assert.equal(error.textContent, "");
  assert.equal(name.attributes["aria-invalid"], "false");
  assert.equal(getElementById("feedback-contact-error").textContent, emailError);
  assert.equal(status.textContent, "");
  getElementById("feedback-contact").value = "";
  for (const value of ["Ан", "Иван"]) {
    name.value = value;
    submit();
    assert.equal(error.textContent, "");
    assert.equal(status.textContent, "Спасибо, сообщение получено");
    assert.equal(name.value, "");
  }
  submit();
  assert.equal(error.textContent, "Введите имя.");
  assert.equal(status.textContent, "");
});
