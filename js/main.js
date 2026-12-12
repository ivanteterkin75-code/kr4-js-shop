/* main.js — инициализация проекта: подключает остальные модули на нужных страницах */

const THEME_KEY = "toysshop_theme";

function applyTheme(theme) {
  document.documentElement.classList.toggle("theme-dark", theme === "dark");
  const button = document.querySelector("#theme-toggle");
  if (button) {
    button.setAttribute("aria-pressed", String(theme === "dark"));
    button.textContent = theme === "dark" ? "Светлая тема" : "Тёмная тема";
  }
}

function initTheme() {
  applyTheme(readStorage(THEME_KEY, "light"));
  const button = document.querySelector("#theme-toggle");
  if (!button) return;
  button.addEventListener("click", () => {
    const next = document.documentElement.classList.contains("theme-dark") ? "light" : "dark";
    writeStorage(THEME_KEY, next);
    applyTheme(next);
  });
}

function initNavToggle() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
}

// Запасная картинка, если ссылка не загрузилась (error не всплывает, поэтому capture)
function initImageFallback() {
  document.addEventListener(
    "error",
    event => {
      const target = event.target;
      if (!(target instanceof HTMLImageElement) || target.dataset.fallback) return;
      target.dataset.fallback = "1";
      target.removeAttribute("srcset");
      target.src = "https://placehold.co/640x480/fde8ef/a3294f.png?text=Toys+Shop";
    },
    true
  );
}

function init() {
  initImageFallback();
  initTheme();
  initNavToggle();
  initModals();
  initProductActions();
  updateCartCount();

  initFeatured();
  initCatalog();
  renderProductPage();
  initCartPage();
  renderOrderSummary();
  initOrderForm();

  // Отладка через консоль
  console.log("[Toys Shop] товаров:", products.length, "| в корзине:", getCartCount(), "| средняя цена:", formatPrice(calculateAveragePrice(products)));
}

init();
