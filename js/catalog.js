/* catalog.js — вывод карточек, поиск, фильтрация, сортировка, пагинация, страница товара */

const PER_PAGE = 6;
const catalogState = { query: "", category: "all", sort: "default", onlyAvailable: false, page: 1 };

function createLabel(text, extraClass) {
  const span = document.createElement("span");
  span.className = "label" + (extraClass ? " " + extraClass : "");
  span.textContent = text;
  return span;
}

function updateFavoriteButton(button, active) {
  button.setAttribute("aria-pressed", String(active));
  button.textContent = active ? "♥ В избранном" : "♡ Избранное";
}

function createProductCard(product) {
  const li = document.createElement("li");
  li.className = "card";
  li.dataset.id = product.id;

  const link = document.createElement("a");
  link.className = "card__link";
  link.href = "product.html?id=" + product.id;
  const image = document.createElement("img");
  image.className = "card__image";
  image.src = product.image;
  image.alt = product.title;
  image.width = 640;
  image.height = 480;
  image.loading = "lazy";
  link.append(image);

  const labels = document.createElement("div");
  labels.className = "card__labels";
  if (product.discountPercent > 0) labels.append(createLabel("−" + product.discountPercent + "%"));
  if (!product.isAvailable) labels.append(createLabel("Нет в наличии", "label--muted"));

  const body = document.createElement("div");
  body.className = "card__body";

  const category = document.createElement("p");
  category.className = "card__category";
  category.textContent = CATEGORIES[product.category];

  const title = document.createElement("h3");
  title.className = "card__title";
  title.textContent = product.title;

  const rating = document.createElement("p");
  rating.className = "card__rating";
  rating.textContent = "★ " + product.rating;

  const prices = document.createElement("div");
  prices.className = "card__prices";
  const price = document.createElement("p");
  price.className = "card__price";
  price.textContent = formatPrice(getFinalPrice(product));
  prices.append(price);
  if (product.discountPercent > 0) {
    const old = document.createElement("span");
    old.className = "price-old";
    old.textContent = formatPrice(product.price);
    prices.append(old);
  }

  const actions = document.createElement("div");
  actions.className = "card__actions";

  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.className = "btn";
  addButton.dataset.action = "add-to-cart";
  addButton.dataset.id = product.id;
  addButton.disabled = !product.isAvailable;
  addButton.textContent = product.isAvailable ? "В корзину" : "Нет в наличии";

  const viewButton = document.createElement("button");
  viewButton.type = "button";
  viewButton.className = "btn btn--outline";
  viewButton.dataset.action = "quick-view";
  viewButton.dataset.id = product.id;
  viewButton.textContent = "Просмотр";

  const favButton = document.createElement("button");
  favButton.type = "button";
  favButton.className = "btn btn--outline";
  favButton.dataset.action = "toggle-favorite";
  favButton.dataset.id = product.id;
  updateFavoriteButton(favButton, isFavorite(product.id));

  actions.append(addButton, viewButton, favButton);
  body.append(category, title, rating, prices, actions);
  li.append(link, labels, body);
  return li;
}

function renderProducts(list, container) {
  container.replaceChildren(...list.map(createProductCard));
}

/* ---------- Каталог ---------- */

function getVisibleProducts() {
  let list = searchProducts(products, catalogState.query);
  list = filterProductsByCategory(list, catalogState.category);
  if (catalogState.onlyAvailable) list = filterAvailableProducts(list);
  return sortProducts(list, catalogState.sort);
}

function renderPagination(totalPages) {
  const nav = document.querySelector("#pagination");
  nav.replaceChildren();
  if (totalPages <= 1) return;
  for (let page = 1; page <= totalPages; page += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = String(page);
    button.dataset.page = page;
    button.setAttribute("aria-label", "Страница " + page);
    if (page === catalogState.page) button.setAttribute("aria-current", "page");
    nav.append(button);
  }
}

function renderCatalog() {
  const grid = document.querySelector("#products-grid");
  const list = getVisibleProducts();
  const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  if (catalogState.page > totalPages) catalogState.page = totalPages;

  const start = (catalogState.page - 1) * PER_PAGE;
  renderProducts(list.slice(start, start + PER_PAGE), grid);

  document.querySelector("#catalog-count").textContent = "Найдено игрушек: " + list.length;
  document.querySelector("#catalog-empty").hidden = list.length > 0;
  renderPagination(totalPages);
}

function initCatalog() {
  const grid = document.querySelector("#products-grid");
  if (!grid) return;

  const search = document.querySelector("#catalog-search");
  const category = document.querySelector("#category-filter");
  const sort = document.querySelector("#sort-select");
  const onlyAvailable = document.querySelector("#only-available");

  search.addEventListener("input", () => {
    catalogState.query = search.value;
    catalogState.page = 1;
    renderCatalog();
  });
  category.addEventListener("change", () => {
    catalogState.category = category.value;
    catalogState.page = 1;
    renderCatalog();
  });
  sort.addEventListener("change", () => {
    catalogState.sort = sort.value;
    renderCatalog();
  });
  onlyAvailable.addEventListener("change", () => {
    catalogState.onlyAvailable = onlyAvailable.checked;
    catalogState.page = 1;
    renderCatalog();
  });
  document.querySelector("#reset-filters").addEventListener("click", () => {
    Object.assign(catalogState, { query: "", category: "all", sort: "default", onlyAvailable: false, page: 1 });
    search.value = "";
    category.value = "all";
    sort.value = "default";
    onlyAvailable.checked = false;
    renderCatalog();
  });
  document.querySelector("#pagination").addEventListener("click", event => {
    const button = event.target.closest("button[data-page]");
    if (!button) return;
    catalogState.page = Number(button.dataset.page);
    renderCatalog();
    document.querySelector("#catalog-count").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  renderCatalog();
}

/* ---------- Главная ---------- */

function initFeatured() {
  const container = document.querySelector("#featured-products");
  if (!container) return;
  const top = sortProducts(products, "rating-desc").slice(0, 4);
  renderProducts(top, container);
}

/* ---------- Страница товара ---------- */

function createSpecsTable(product) {
  const wrapper = document.createElement("div");
  wrapper.className = "table-wrapper";
  const table = document.createElement("table");
  table.className = "product-table";
  const caption = document.createElement("caption");
  caption.className = "visually-hidden";
  caption.textContent = "Характеристики игрушки «" + product.title + "»";
  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  ["Параметр", "Значение"].forEach(text => {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = text;
    headRow.append(th);
  });
  thead.append(headRow);
  const tbody = document.createElement("tbody");
  const rows = [
    ["Категория", CATEGORIES[product.category]],
    ["Материал", product.material],
    ["Размер", product.size + " см"],
    ["Наполнитель", product.filler],
    ["Возраст", product.age],
    ["Рейтинг", String(product.rating)]
  ];
  rows.forEach(([name, value]) => {
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = name;
    const td = document.createElement("td");
    td.textContent = value;
    tr.append(th, td);
    tbody.append(tr);
  });
  table.append(caption, thead, tbody);
  wrapper.append(table);
  return wrapper;
}

function renderProductPage() {
  const view = document.querySelector("#product-view");
  if (!view) return;

  const id = new URLSearchParams(window.location.search).get("id") || "1";
  const product = findProductById(products, id);

  if (!product) {
    const message = document.createElement("div");
    message.className = "empty";
    const text = document.createElement("p");
    text.textContent = "Такой игрушки нет в каталоге.";
    const back = document.createElement("a");
    back.className = "btn";
    back.href = "catalog.html";
    back.textContent = "Вернуться в каталог";
    message.append(text, back);
    view.replaceChildren(message);
    return;
  }

  document.title = product.title + " — Toys Shop";

  const crumbs = document.createElement("nav");
  crumbs.className = "crumbs";
  crumbs.setAttribute("aria-label", "Хлебные крошки");
  const crumbLink = document.createElement("a");
  crumbLink.href = "catalog.html";
  crumbLink.textContent = "Каталог";
  const crumbCurrent = document.createElement("span");
  crumbCurrent.textContent = " / " + product.title;
  crumbs.append(crumbLink, crumbCurrent);

  const layout = document.createElement("div");
  layout.className = "product";

  const gallery = document.createElement("div");
  const image = document.createElement("img");
  image.className = "product__image";
  image.src = product.image;
  image.alt = product.title;
  image.width = 640;
  image.height = 480;
  gallery.append(image);

  const info = document.createElement("div");
  const h1 = document.createElement("h1");
  h1.textContent = product.title;
  const meta = document.createElement("p");
  meta.className = "product__meta";
  meta.textContent = "★ " + product.rating + " · " + (product.isAvailable ? "В наличии" : "Нет в наличии");
  const prices = document.createElement("div");
  prices.className = "product__prices";
  const price = document.createElement("p");
  price.className = "product__price";
  price.textContent = formatPrice(getFinalPrice(product));
  prices.append(price);
  if (product.discountPercent > 0) {
    const old = document.createElement("span");
    old.className = "price-old";
    old.textContent = formatPrice(product.price);
    prices.append(old, createLabel("−" + product.discountPercent + "%"));
  }
  const description = document.createElement("p");
  description.textContent = product.description;

  const actions = document.createElement("p");
  actions.className = "hero__actions";
  const addButton = document.createElement("button");
  addButton.type = "button";
  addButton.className = "btn";
  addButton.dataset.action = "add-to-cart";
  addButton.dataset.id = product.id;
  addButton.disabled = !product.isAvailable;
  addButton.textContent = product.isAvailable ? "В корзину" : "Нет в наличии";
  const favButton = document.createElement("button");
  favButton.type = "button";
  favButton.className = "btn btn--outline";
  favButton.dataset.action = "toggle-favorite";
  favButton.dataset.id = product.id;
  updateFavoriteButton(favButton, isFavorite(product.id));
  actions.append(addButton, favButton);

  info.append(h1, meta, prices, description, actions);
  layout.append(gallery, info);

  const specsTitle = document.createElement("h2");
  specsTitle.textContent = "Характеристики";

  view.replaceChildren(crumbs, layout, specsTitle, createSpecsTable(product));

  // Похожие товары той же категории
  const related = products.filter(item => item.category === product.category && item.id !== product.id);
  if (related.length > 0) {
    document.querySelector("#related").hidden = false;
    renderProducts(related, document.querySelector("#related-products"));
  }
}

/* ---------- Общие действия кнопок (делегирование событий) ---------- */

function initProductActions() {
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const id = button.dataset.id;
    const product = findProductById(products, id);
    if (!product) return;

    switch (button.dataset.action) {
      case "add-to-cart":
        if (addToCart(id)) showToast("«" + product.title + "» добавлена в корзину");
        break;
      case "toggle-favorite": {
        const active = toggleFavorite(id);
        updateFavoriteButton(button, active);
        showToast(active ? "Добавлено в избранное" : "Удалено из избранного");
        break;
      }
      case "quick-view":
        showProductModal(product);
        break;
      default:
        break;
    }
  });
}
