/* modal.js — модальные окна (<dialog>) и всплывающие сообщения */

let lastFocusedElement = null;

function openModal(dialog) {
  if (!dialog) return;
  lastFocusedElement = document.activeElement;
  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }
}

function closeModal(dialog) {
  if (!dialog) return;
  if (typeof dialog.close === "function") {
    dialog.close();
  } else {
    dialog.removeAttribute("open");
  }
  if (lastFocusedElement) {
    lastFocusedElement.focus();
  }
}

function showProductModal(product) {
  const dialog = document.querySelector("#product-dialog");
  if (!dialog || !product) return;

  const image = dialog.querySelector("#pd-image");
  image.src = product.image;
  image.alt = product.title;

  dialog.querySelector("#pd-title").textContent = product.title;
  dialog.querySelector("#pd-meta").textContent =
    CATEGORIES[product.category] + " · рейтинг " + product.rating + " · " + product.size + " см";
  dialog.querySelector("#pd-description").textContent = product.description;
  dialog.querySelector("#pd-price").textContent = formatPrice(getFinalPrice(product));

  const addButton = dialog.querySelector("#pd-add");
  addButton.dataset.id = product.id;
  addButton.disabled = !product.isAvailable;
  addButton.textContent = product.isAvailable ? "В корзину" : "Нет в наличии";

  openModal(dialog);
}

function initModals() {
  document.addEventListener("click", event => {
    const opener = event.target.closest("[data-open-modal]");
    if (opener) {
      openModal(document.getElementById(opener.dataset.openModal));
      return;
    }
    const closer = event.target.closest("[data-close-modal]");
    if (closer) {
      closeModal(closer.closest("dialog"));
      return;
    }
    // клик по затемнённому фону (target — сам dialog)
    if (event.target instanceof HTMLDialogElement) {
      closeModal(event.target);
    }
  });
}

let toastTimer = null;

function showToast(message) {
  const toast = document.querySelector("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2500);
}
