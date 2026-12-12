/* cart.js — корзина, избранное, промокод и сохранение состояния в localStorage */

const CART_KEY = "toysshop_cart";
const PROMO_KEY = "toysshop_promo";
const FAVORITES_KEY = "toysshop_favorites";
const PROMO_CODES = { TOYS10: 10, SOFT15: 15 };

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (error) {
    console.warn("Не удалось прочитать localStorage:", key, error);
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("Не удалось записать в localStorage:", key, error);
  }
}

// cart — массив объектов { id, qty }
let cart = readStorage(CART_KEY, []);
if (!Array.isArray(cart)) cart = [];
let promoCode = readStorage(PROMO_KEY, "");
let favorites = readStorage(FAVORITES_KEY, []);
if (!Array.isArray(favorites)) favorites = [];

function saveCart() {
  writeStorage(CART_KEY, cart);
  updateCartCount();
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function updateCartCount() {
  const badge = document.querySelector("#cart-count");
  if (badge) {
    badge.textContent = String(getCartCount());
  }
}

function addToCart(id) {
  const product = findProductById(products, id);
  if (!product || !product.isAvailable) return false;
  const existing = cart.find(item => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, qty: 1 });
  }
  saveCart();
  return true;
}

function changeQuantity(id, delta) {
  const item = cart.find(entry => entry.id === Number(id));
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }
  saveCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== Number(id));
  saveCart();
}

function clearCart() {
  cart = [];
  saveCart();
}

function getCartItems() {
  return cart
    .map(item => ({ product: findProductById(products, item.id), qty: item.qty }))
    .filter(item => item.product !== undefined);
}

// Расчёт суммы через reduce: цены без скидки, скидки на товары, промокод, итог
function calculateCartSummary() {
  const items = getCartItems();
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const afterSale = items.reduce((sum, item) => sum + getFinalPrice(item.product) * item.qty, 0);
  const saleDiscount = subtotal - afterSale;
  const promoPercent = PROMO_CODES[promoCode] || 0;
  const promoDiscount = Math.round((afterSale * promoPercent) / 100);
  return { subtotal, saleDiscount, promoPercent, promoDiscount, total: afterSale - promoDiscount };
}

function applyPromoCode(rawCode) {
  const code = rawCode.trim().toUpperCase();
  if (code === "") {
    promoCode = "";
    writeStorage(PROMO_KEY, promoCode);
    return { ok: true, message: "Промокод не используется." };
  }
  if (!(code in PROMO_CODES)) {
    return { ok: false, message: "Такого промокода нет." };
  }
  promoCode = code;
  writeStorage(PROMO_KEY, promoCode);
  return { ok: true, message: "Промокод применён: скидка " + PROMO_CODES[code] + "%." };
}

function isFavorite(id) {
  return favorites.includes(Number(id));
}

function toggleFavorite(id) {
  const numericId = Number(id);
  if (favorites.includes(numericId)) {
    favorites = favorites.filter(value => value !== numericId);
  } else {
    favorites.push(numericId);
  }
  writeStorage(FAVORITES_KEY, favorites);
  return isFavorite(numericId);
}

/* ---------- Отрисовка страницы корзины ---------- */

function createCartItem(item) {
  const { product, qty } = item;
  const li = document.createElement("li");
  li.className = "cart-item";
  li.dataset.id = product.id;

  const image = document.createElement("img");
  image.className = "cart-item__image";
  image.src = product.image;
  image.alt = product.title;
  image.width = 120;
  image.height = 120;

  const info = document.createElement("div");
  const title = document.createElement("h3");
  title.className = "cart-item__title";
  const link = document.createElement("a");
  link.href = "product.html?id=" + product.id;
  link.textContent = product.title;
  title.append(link);
  const price = document.createElement("p");
  price.className = "muted";
  price.textContent = formatPrice(getFinalPrice(product)) + " за штуку";
  info.append(title, price);

  const controls = document.createElement("div");
  controls.className = "cart-item__controls";

  const qtyBox = document.createElement("div");
  qtyBox.className = "qty";
  const minus = document.createElement("button");
  minus.type = "button";
  minus.textContent = "−";
  minus.dataset.cartAction = "decrease";
  minus.dataset.id = product.id;
  minus.setAttribute("aria-label", "Уменьшить количество: " + product.title);
  const output = document.createElement("output");
  output.textContent = String(qty);
  const plus = document.createElement("button");
  plus.type = "button";
  plus.textContent = "+";
  plus.dataset.cartAction = "increase";
  plus.dataset.id = product.id;
  plus.setAttribute("aria-label", "Увеличить количество: " + product.title);
  qtyBox.append(minus, output, plus);

  const total = document.createElement("span");
  total.className = "cart-item__total";
  total.textContent = formatPrice(getFinalPrice(product) * qty);

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "btn btn--outline btn--small";
  remove.textContent = "Удалить";
  remove.dataset.cartAction = "remove";
  remove.dataset.id = product.id;
  remove.setAttribute("aria-label", "Удалить из корзины: " + product.title);

  controls.append(qtyBox, total, remove);
  li.append(image, info, controls);
  return li;
}

function renderCart() {
  const list = document.querySelector("#cart-list");
  if (!list) return;
  const items = getCartItems();
  const empty = document.querySelector("#cart-empty");
  const content = document.querySelector("#cart-content");

  empty.hidden = items.length > 0;
  content.hidden = items.length === 0;
  list.replaceChildren(...items.map(createCartItem));

  const summary = calculateCartSummary();
  document.querySelector("#summary-subtotal").textContent = formatPrice(summary.subtotal);
  document.querySelector("#summary-sale").textContent = "−" + formatPrice(summary.saleDiscount);
  document.querySelector("#summary-promo").textContent =
    summary.promoPercent > 0 ? "−" + formatPrice(summary.promoDiscount) + " (" + promoCode + ")" : "нет";
  document.querySelector("#summary-total").textContent = formatPrice(summary.total);
  updateCartCount();
}

function initCartPage() {
  const list = document.querySelector("#cart-list");
  if (!list) return;

  list.addEventListener("click", event => {
    const button = event.target.closest("[data-cart-action]");
    if (!button) return;
    const action = button.dataset.cartAction;
    if (action === "increase") changeQuantity(button.dataset.id, 1);
    if (action === "decrease") changeQuantity(button.dataset.id, -1);
    if (action === "remove") {
      removeFromCart(button.dataset.id);
      showToast("Товар удалён из корзины");
    }
    renderCart();
  });

  document.querySelector("#clear-cart").addEventListener("click", () => {
    clearCart();
    renderCart();
    showToast("Корзина очищена");
  });

  const promoInput = document.querySelector("#promo-input");
  const promoMessage = document.querySelector("#promo-message");
  promoInput.value = promoCode;
  document.querySelector("#promo-form").addEventListener("submit", event => {
    event.preventDefault();
    const result = applyPromoCode(promoInput.value);
    promoMessage.textContent = result.message;
    renderCart();
  });

  renderCart();
}

function renderOrderSummary() {
  const box = document.querySelector("#order-summary");
  if (!box) return;
  const items = getCartItems();
  box.replaceChildren();

  if (items.length === 0) {
    const text = document.createElement("p");
    text.textContent = "Корзина пуста. ";
    const link = document.createElement("a");
    link.href = "catalog.html";
    link.textContent = "Выберите игрушки в каталоге";
    text.append(link);
    box.append(text);
    return;
  }

  const ul = document.createElement("ul");
  ul.className = "order-list";
  items.forEach(item => {
    const li = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = item.product.title + " × " + item.qty;
    const sum = document.createElement("span");
    sum.textContent = formatPrice(getFinalPrice(item.product) * item.qty);
    li.append(name, sum);
    ul.append(li);
  });
  const total = document.createElement("p");
  total.className = "summary__total";
  total.textContent = "К оплате: " + formatPrice(calculateCartSummary().total);
  box.append(ul, total);
}
