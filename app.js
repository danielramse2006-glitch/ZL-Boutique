"use strict";

const $ = (selector) => document.querySelector(selector);
const categories = { tenis: "Tenis", ropa: "Ropa", gorras: "Gorras", accesorios: "Accesorios" };
const byId = new Map(catalog.map(product => [product.id, product]));
const whatsapp = "https://wa.me/528444926769";
const dialog = $("#modal");
const content = $("#dialog-content");
const query = $("#query");
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#i-' + name + '"/></svg>';
const normalize = value => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const escape = value => String(value).replace(/[&<>"']/g, character => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
})[character]);

function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem("zl-" + key));
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}

function save(key, value) {
  try { localStorage.setItem("zl-" + key, JSON.stringify(value)); }
  catch { /* The current session can still use the cart. */ }
}

let cart = readList("cart").filter(item => item && byId.has(item.id) &&
  typeof item.size === "string" && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 99);
const favorites = new Set(readList("favorites").filter(id => byId.has(id)));
let filter = "featured";
let brand = "";
let mode = "";
let opener;
let checkout = { method: "Envío nacional", postcode: "" };

function announce(message) { $("#status").textContent = message; }
function count() {
  const total = cart.reduce((sum, item) => sum + item.quantity, 0);
  $("#count").textContent = total;
  $("#open-cart").setAttribute("aria-label", "Carrito, " + total + " artículos");
}
function price(product) {
  return typeof product.price === "number" && Number.isFinite(product.price) && product.price >= 0
    ? new Intl.NumberFormat("es-MX", { style:"currency", currency:"MXN" }).format(product.price) + " MXN"
    : "Precio por consultar";
}
function image(product) { return "./images/" + product.image + ".webp"; }

function renderCatalog() {
  const words = normalize(query.value.trim()).split(/\s+/).filter(Boolean);
  const items = catalog.filter(product => {
    if (brand && product.brand !== brand) return false;
    if (categories[filter] && product.category !== filter) return false;
    if (filter === "featured" && !words.length && !product.featured) return false;
    const searchable = normalize([product.name, product.variant, product.brand, categories[product.category]].join(" "));
    return words.every(word => searchable.includes(word));
  });
  const heading = words.length ? "Resultados de búsqueda" : brand || categories[filter] ||
    (filter === "featured" ? "Novedades" : "Catálogo");
  $("#catalog-heading").textContent = heading;
  $("#catalog-subtitle").textContent = heading === "Novedades" ? "Lo más reciente en ZL Boutique" :
    items.length + (items.length === 1 ? " artículo" : " artículos");
  $("#catalog-toggle").hidden = heading === "Catálogo";
  document.querySelectorAll("[data-brand]").forEach(link => {
    if (link.dataset.brand === brand) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
  $("#products").innerHTML = items.length ? items.map(product =>
    '<article class="product"><button class="view" data-product="' + product.id + '">' +
    '<img src="' + image(product) + '" alt="" width="180" height="143">' +
    '<span class="product-copy"><strong>' + escape(product.name) + '</strong><small>' +
    escape(product.variant) + '</small><b>' + price(product) + '</b></span></button>' +
    '<button class="favorite" data-favorite="' + product.id + '" aria-pressed="' +
    favorites.has(product.id) + '" aria-label="Favorito: ' + escape(product.name + " " + product.variant) +
    '">' + icon("heart") + '</button></article>'
  ).join("") : '<p class="empty">No hay resultados en el catálogo de muestra. <a class="link-button" href="#catalogo" data-filter="todos">Ver todos los artículos</a>.</p>';
}

function show(title, body, nextMode) {
  if (!dialog.open) opener = document.activeElement;
  $("#dialog-title").textContent = title;
  content.innerHTML = body;
  mode = nextMode;
  if (!dialog.open) dialog.showModal();
}

function showProduct(product) {
  show(product.name, '<div class="dialog-body"><img class="detail-image" alt="" src="' +
    image(product) + '"><p>' + escape(product.variant) + ' · ' + price(product) +
    '. Disponibilidad por consultar.' + (product.demo ? ' Foto de la maqueta, de carácter ilustrativo.' : '') +
    '</p><form class="dialog-form" id="add-form" data-id="' + product.id + '">' +
    '<label class="field">Talla o modelo a consultar (opcional)<input name="size" maxlength="35" placeholder="Ej. 27 MX"></label>' +
    '<button class="primary">Agregar al carrito</button></form></div>', "product");
  $(".dialog-head button").focus();
}

function showFavorites() {
  const items = catalog.filter(product => favorites.has(product.id));
  show("Favoritos", items.length ? '<div class="mini-list">' + items.map(product =>
    '<button data-product="' + product.id + '">' + escape(product.name + " · " + product.variant) +
    '</button>').join("") + '</div>' : '<p>Aún no tienes favoritos. Toca el corazón de un producto para guardarlo.</p>', "favorites");
}

function showCart() {
  if (!cart.length) {
    show("Tu carrito", '<p>Tu carrito está vacío.</p><button class="primary" data-close>Seguir explorando</button>', "cart");
    return;
  }
  const lines = cart.map((line, index) => {
    const product = byId.get(line.id);
    return '<li class="cart-line"><div><strong>' + escape(product.name) + '</strong><small>' +
      escape(product.variant + (line.size ? " · " + line.size : "")) + '</small><small>' + price(product) +
      '</small></div><div class="stepper"><button data-line="' + index + '" data-step="-1" aria-label="' +
      (line.quantity === 1 ? "Quitar " : "Reducir cantidad de ") + escape(product.name) +
      '">−</button><span>' + line.quantity + '</span><button data-line="' + index +
      '" data-step="1" aria-label="Aumentar cantidad de ' + escape(product.name) + '"' +
      (line.quantity >= 99 ? " disabled" : "") + '>+</button></div></li>';
  }).join("");
  show("Tu carrito", '<ul class="cart-lines">' + lines + '</ul><p>Confirma disponibilidad, total y costo de envío por WhatsApp.</p>' +
    '<form class="dialog-form" id="checkout"><label class="field">Entrega<select name="method">' +
    ["Envío nacional","Recoger en Plaza San Ignacio Local 14","Recoger en Plaza Arcada Local 204"].map(method =>
      '<option' + (checkout.method === method ? ' selected' : '') + '>' + method + '</option>').join("") +
    '</select></label><label class="field" id="postcode-label">Código postal en México<input name="postcode" type="text" ' +
    'inputmode="numeric" pattern="[0-9]{5}" maxlength="5" autocomplete="postal-code" placeholder="5 dígitos" value="' +
    escape(checkout.postcode) + '"></label><button class="primary">Consultar pedido por WhatsApp</button></form>', "cart");
  syncDelivery($("#checkout"));
}

function syncDelivery(form) {
  const shipping = form.elements.method.value === "Envío nacional";
  const postcode = form.elements.postcode;
  $("#postcode-label").hidden = !shipping;
  postcode.disabled = !shipping;
  postcode.required = shipping;
}

function showInfo(key) {
  const info = {
    account: ["Mi cuenta", "Este boceto guarda el carrito y los favoritos en este navegador. Si necesitas ayuda con un pedido, escríbenos por WhatsApp."],
    combos: ["Combos", "Consulta por WhatsApp qué combinaciones están disponibles."],
    promos: ["Promociones", "Consulta por WhatsApp si hay promociones vigentes."],
    stores: ["Visítanos en tienda", "Plaza San Ignacio Local 14 · Plaza Arcada Local 204"]
  }[key];
  if (!info) return;
  show(info[0], (key === "stores" ? '<img class="store-preview" src="./images/fachada.webp" alt="Fachada de ZL Boutique">' : '') +
    '<p>' + info[1] + '</p><a class="primary" href="' + whatsapp + '" target="_blank" rel="noopener">Abrir WhatsApp</a>', "info");
}

document.addEventListener("click", event => {
  const control = event.target.closest("button, a");
  if (!control) return;
  const { filter: nextFilter, brand: nextBrand, product, favorite, info, line, step } = control.dataset;
  if (nextFilter || nextBrand) {
    filter = nextFilter || "todos";
    brand = nextBrand || "";
    query.value = "";
    renderCatalog();
  } else if (control.id === "open-cart") {
    showCart();
  } else if (control.id === "favorites") {
    showFavorites();
  } else if (control.id === "account" || info) {
    showInfo(info || "account");
  } else if (product) {
    showProduct(byId.get(product));
  } else if (favorite) {
    if (favorites.has(favorite)) favorites.delete(favorite);
    else favorites.add(favorite);
    save("favorites", [...favorites]);
    control.setAttribute("aria-pressed", favorites.has(favorite));
    announce(favorites.has(favorite) ? "Guardado en favoritos." : "Eliminado de favoritos.");
  } else if (line !== undefined && cart[line]) {
    const form = $("#checkout");
    checkout = { method: form.elements.method.value, postcode: form.elements.postcode.value };
    cart[line].quantity += Number(step);
    if (!cart[line].quantity) cart.splice(Number(line), 1);
    save("cart", cart);
    count();
    showCart();
    (content.querySelector('[data-line="' + line + '"][data-step="' + step + '"]:enabled') ||
      content.querySelector("button") || $(".dialog-head button")).focus();
  } else if (control.hasAttribute("data-close")) {
    dialog.close();
  }
});

$("#search").addEventListener("submit", event => {
  event.preventDefault();
  filter = "todos";
  brand = "";
  renderCatalog();
  $("#catalogo").scrollIntoView();
  announce($("#catalog-subtitle").textContent);
});
query.addEventListener("input", () => {
  filter = "todos";
  brand = "";
  renderCatalog();
});

dialog.addEventListener("change", event => {
  if (event.target.name === "method") syncDelivery(event.target.form);
});
dialog.addEventListener("close", () => {
  mode = "";
  if (opener?.isConnected) opener.focus();
});
dialog.addEventListener("submit", event => {
  if (mode === "product" && event.target.id === "add-form") {
    event.preventDefault();
    const id = event.target.dataset.id;
    const size = event.target.elements.size.value.trim();
    const existing = cart.find(item => item.id === id && item.size === size);
    if (!existing) cart.push({ id, size, quantity: 1 });
    else if (existing.quantity < 99) existing.quantity += 1;
    save("cart", cart);
    count();
    announce("Carrito actualizado.");
    showCart();
    $(".dialog-head button").focus();
  }
  if (mode === "cart" && event.target.id === "checkout") {
    event.preventDefault();
    const { method, postcode } = event.target.elements;
    if (!cart.length || !event.target.reportValidity()) return;
    const items = cart.map(item => {
      const product = byId.get(item.id);
      return "- " + item.quantity + " × " + product.name + " (" + product.variant + ")" +
        (item.size ? " — talla/modelo: " + item.size : "");
    });
    const message = ["Hola, ZL Boutique. Quisiera consultar este pedido:", "", ...items, "",
      "Entrega: " + method.value, ...(postcode.disabled ? [] : ["Código postal: " + postcode.value]),
      "", "¿Me pueden confirmar precio, disponibilidad y total?"].join("\n");
    window.open(whatsapp + "?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
  }
});

renderCatalog();
count();
