/* validation.js — валидация формы заявки, сообщения об ошибках, имитация отправки */

function validateName(value) {
  const name = value.trim();
  if (name === "") return "Введите имя";
  if (name.length < 2) return "Имя должно содержать минимум 2 символа";
  if (!/^[A-Za-zА-Яа-яЁё\s'-]+$/.test(name)) return "Имя может содержать только буквы";
  return "";
}

function validateEmail(value) {
  const email = value.trim();
  if (email === "") return "Введите email";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return "Введите корректный email, например name@example.com";
  return "";
}

function getPhoneDigits(value) {
  return value.replace(/\D/g, "");
}

function validatePhone(value) {
  const digits = getPhoneDigits(value);
  if (digits === "") return "Введите телефон";
  if (digits.length !== 11) return "Телефон должен содержать 11 цифр, например +7 (900) 123-45-67";
  return "";
}

// Форматирование и проверка телефона — разные функции
function formatPhone(value) {
  let digits = getPhoneDigits(value);
  if (digits === "") return "";
  if (digits[0] === "8") digits = "7" + digits.slice(1);
  else if (digits[0] !== "7") digits = "7" + digits;
  digits = digits.slice(0, 11);

  let result = "+7";
  if (digits.length > 1) result += " (" + digits.slice(1, 4);
  if (digits.length >= 5) result += ") " + digits.slice(4, 7);
  if (digits.length >= 8) result += "-" + digits.slice(7, 9);
  if (digits.length >= 10) result += "-" + digits.slice(9, 11);
  return result;
}

function validateComment(value) {
  if (value.length > 300) return "Комментарий не должен быть длиннее 300 символов";
  return "";
}

function validateAgree(checked) {
  return checked ? "" : "Необходимо согласие на обработку данных";
}

function showFieldError(field, message) {
  const error = document.getElementById(field.id + "-error");
  if (error) error.textContent = message;
  field.classList.toggle("is-invalid", message !== "");
  field.setAttribute("aria-invalid", message !== "" ? "true" : "false");
}

function setFormStatus(message, type) {
  const status = document.querySelector("#form-status");
  status.textContent = message;
  status.classList.toggle("is-error", type === "error");
  status.classList.toggle("is-success", type === "success");
}

function initOrderForm() {
  const form = document.querySelector("#order-form");
  if (!form) return;

  const fields = {
    name: { el: form.querySelector("#order-name"), check: el => validateName(el.value) },
    email: { el: form.querySelector("#order-email"), check: el => validateEmail(el.value) },
    phone: { el: form.querySelector("#order-phone"), check: el => validatePhone(el.value) },
    comment: { el: form.querySelector("#order-comment"), check: el => validateComment(el.value) },
    agree: { el: form.querySelector("#order-agree"), check: el => validateAgree(el.checked) }
  };

  function validateField(field) {
    const message = field.check(field.el);
    showFieldError(field.el, message);
    return message === "";
  }

  Object.values(fields).forEach(field => {
    field.el.addEventListener("blur", () => validateField(field));
    // после первой ошибки проверяем «на лету»
    const eventName = field.el.type === "checkbox" ? "change" : "input";
    field.el.addEventListener(eventName, () => {
      if (field.el.classList.contains("is-invalid")) validateField(field);
    });
  });

  fields.phone.el.addEventListener("input", () => {
    fields.phone.el.value = formatPhone(fields.phone.el.value);
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    setFormStatus("", "");

    const results = Object.values(fields).map(validateField);
    const firstInvalid = Object.values(fields).find(field => field.el.classList.contains("is-invalid"));
    if (results.includes(false)) {
      firstInvalid.el.focus();
      setFormStatus("Исправьте ошибки в форме.", "error");
      return;
    }
    if (getCartItems().length === 0) {
      setFormStatus("Корзина пуста: добавьте хотя бы одну игрушку.", "error");
      return;
    }

    // Имитация отправки (в 4 семестре здесь будет fetch POST)
    const submit = form.querySelector("#order-submit");
    submit.disabled = true;
    submit.textContent = "Отправляем...";
    setFormStatus("Отправляем заявку...", "");

    setTimeout(() => {
      const customerName = fields.name.el.value.trim();
      const total = formatPrice(calculateCartSummary().total);
      document.querySelector("#success-text").textContent =
        "Спасибо, " + customerName + "! Мы свяжемся с вами. Сумма заказа: " + total + ". (Демо: данные никуда не отправляются.)";
      clearCart();
      form.reset();
      Object.values(fields).forEach(field => showFieldError(field.el, ""));
      renderOrderSummary();
      submit.disabled = false;
      submit.textContent = "Отправить заявку";
      setFormStatus("Заявка отправлена.", "success");
      openModal(document.querySelector("#success-dialog"));
    }, 700);
  });
}
