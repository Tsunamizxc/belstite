const PRODUCTS = [
  {
    id: "cold-slide",
    name: "Холодное раздвижное",
    desc: "Алюминиевые рамы, раздвижные створки. Идеально для сезонного использования веранды с апреля по ноябрь.",
    price: 420,
    unit: "м²",
    category: "cold",
    tag: "Хит сезона",
    visual: "vis-cold",
  },
  {
    id: "cold-fold",
    name: "Складная система «гармошка»",
    desc: "Полностью открываемый проём — все створки убираются в сторону. Алюминий, одно или двухкамерное стекло.",
    price: 580,
    unit: "м²",
    category: "cold",
    tag: "Cold",
    visual: "vis-cold",
  },
  {
    id: "warm-pvc",
    name: "Тёплое остекление ПВХ",
    desc: "Многокамерный профиль, энергосберегающий стеклопакет. Веранда как полноценная комната круглый год.",
    price: 780,
    unit: "м²",
    category: "warm",
    tag: "Тёплое",
    visual: "vis-warm",
  },
  {
    id: "warm-alu",
    name: "Тёплый алюминий",
    desc: "Терморазрыв, тонкие профили, большие проёмы. Для современных домов и панорамных веранд.",
    price: 920,
    unit: "м²",
    category: "warm",
    tag: "Premium",
    visual: "vis-warm",
  },
  {
    id: "panorama",
    name: "Панорамное остекление",
    desc: "Минимальная видимость рам, закалённое стекло 6–10 мм. Максимум света и вида на участок.",
    price: 1150,
    unit: "м²",
    category: "panorama",
    tag: "Панорама",
    visual: "vis-pano",
  },
  {
    id: "soft-windows",
    name: "Мягкие окна",
    desc: "ПВХ-плёнка с молниями. Бюджетная защита от ветра и дождя для открытых террас и беседок.",
    price: 95,
    unit: "м²",
    category: "cold",
    tag: "Эконом",
    visual: "vis-soft",
  },
  {
    id: "roof",
    name: "Крыша и козырёк",
    desc: "Поликарбонат или стекло на алюминиевом каркасе. Защита от осадков — можно совмещать с любым остеклением.",
    price: 280,
    unit: "м²",
    category: "extra",
    tag: "Доп.",
    visual: "vis-roof",
  },
  {
    id: "mosquito",
    name: "Москитные системы",
    desc: "Раздвижные и распашные сетки под ваш профиль. Не мешают обзору, легко снимаются на зиму.",
    price: 45,
    unit: "м²",
    category: "extra",
    tag: "Доп.",
    visual: "vis-screen",
  },
];

const PRICE_MAP = {
  "cold-slide": 420,
  "warm-pvc": 780,
  "warm-alu": 920,
  panorama: 1150,
  soft: 95,
};

const EXTRAS = { roof: 280, mosquito: 45, tint: 60 };

let cart = loadCart();
let activeFilter = "all";

const catalogEl = document.querySelector("[data-catalog]");
const cartDrawer = document.querySelector("[data-cart-drawer]");
const cartItemsEl = document.querySelector("[data-cart-items]");
const cartCountEl = document.querySelector("[data-cart-count]");
const cartTotalEl = document.querySelector("[data-cart-total]");
const toastEl = document.querySelector("[data-toast]");

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem("veranda-cart")) || [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem("veranda-cart", JSON.stringify(cart));
}

function formatPrice(n) {
  return new Intl.NumberFormat("ru-BY", {
    style: "decimal",
    maximumFractionDigits: 0,
  }).format(Math.round(n)) + " BYN";
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  toastEl.classList.add("is-visible");
  setTimeout(() => {
    toastEl.classList.remove("is-visible");
    setTimeout(() => { toastEl.hidden = true; }, 350);
  }, 2800);
}

function renderCatalog() {
  const filtered =
    activeFilter === "all"
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === activeFilter);

  catalogEl.innerHTML = filtered
    .map(
      (p) => `
    <article class="product-card" data-id="${p.id}">
      <div class="product-card__visual ${p.visual}">
        <span class="product-card__tag">${p.tag}</span>
      </div>
      <div class="product-card__body">
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="product-card__meta">
          <span class="product-card__price">${formatPrice(p.price)} <small>/ ${p.unit}</small></span>
        </div>
        <button class="product-card__btn" type="button" data-add="${p.id}">В корзину</button>
      </div>
    </article>`
    )
    .join("");
}

function renderCart() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  cartCountEl.textContent = count;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="cart-empty">Корзина пуста.<br>Добавьте решение из каталога.</p>';
    cartTotalEl.textContent = "0 BYN";
    return;
  }

  let total = 0;
  cartItemsEl.innerHTML = cart
    .map((item) => {
      const product = PRODUCTS.find((p) => p.id === item.id);
      if (!product) return "";
      const line = product.price * item.qty;
      total += line;
      return `
      <div class="cart-item" data-cart-id="${item.id}">
        <div class="cart-item__info">
          <h4>${product.name}</h4>
          <span>${formatPrice(product.price)} / ${product.unit}</span>
        </div>
        <div class="cart-item__qty">
          <button type="button" data-qty-minus="${item.id}">−</button>
          <span>${item.qty}</span>
          <button type="button" data-qty-plus="${item.id}">+</button>
        </div>
      </div>`;
    })
    .join("");

  cartTotalEl.textContent = formatPrice(total);
}

function addToCart(id) {
  const existing = cart.find((i) => i.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ id, qty: 1 });
  saveCart();
  renderCart();
  const product = PRODUCTS.find((p) => p.id === id);
  showToast(`${product.name} добавлен в корзину`);
}

function updateQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
  saveCart();
  renderCart();
}

function openCart() {
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function calcPrice() {
  const form = document.getElementById("calc-form");
  const type = form.type.value;
  const length = parseFloat(form.length.value) || 0;
  const width = parseFloat(form.width.value) || 0;
  const height = parseFloat(form.height.value) || 2.4;

  const perimeter = 2 * (length + width);
  const area = perimeter * height * 0.85;

  let base = area * (PRICE_MAP[type] || 420);

  if (form.roof.checked) base += length * width * EXTRAS.roof;
  if (form.mosquito.checked) base += area * EXTRAS.mosquito;
  if (form.tint.checked) base += area * EXTRAS.tint;

  const discount = base * 0.93;

  document.querySelector("[data-area-out]").textContent = area.toFixed(1) + " м²";
  document.querySelector("[data-price-out]").textContent = formatPrice(base);
  document.querySelector("[data-discount-out]").textContent = formatPrice(discount);

  return { area, base, discount, type, length, width, height };
}

document.querySelectorAll("[data-filter]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-filter]").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    activeFilter = btn.dataset.filter;
    renderCatalog();
  });
});

catalogEl.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-add]");
  if (btn) addToCart(btn.dataset.add);
});

cartItemsEl.addEventListener("click", (e) => {
  if (e.target.matches("[data-qty-plus]")) updateQty(e.target.dataset.qtyPlus, 1);
  if (e.target.matches("[data-qty-minus]")) updateQty(e.target.dataset.qtyMinus, -1);
});

document.querySelectorAll("[data-cart-open]").forEach((el) => {
  el.addEventListener("click", openCart);
});

document.querySelectorAll("[data-cart-close]").forEach((el) => {
  el.addEventListener("click", closeCart);
});

document.querySelector("[data-cart-checkout]")?.addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Добавьте товары в корзину");
    return;
  }
  closeCart();
  document.getElementById("contacts").scrollIntoView({ behavior: "smooth" });
  showToast("Заполните форму — менеджер свяжется для уточнения");
});

const calcForm = document.getElementById("calc-form");
const heightInput = calcForm.querySelector('[name="height"]');
const heightOut = document.querySelector("[data-height-out]");

heightInput.addEventListener("input", () => {
  heightOut.textContent = heightInput.value + " м";
  calcPrice();
});

calcForm.addEventListener("input", calcPrice);
calcForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const r = calcPrice();
  const labels = {
    "cold-slide": "Холодное раздвижное",
    "warm-pvc": "Тёплое ПВХ",
    "warm-alu": "Тёплое алюминий",
    panorama: "Панорамное",
    soft: "Мягкие окна",
  };
  const text = encodeURIComponent(
    `Здравствуйте! Хочу расчёт остекления веранды:\n` +
      `Тип: ${labels[r.type]}\n` +
      `Размер: ${r.length}×${r.width} м, высота ${r.height} м\n` +
      `Площадь: ~${r.area.toFixed(1)} м²\n` +
      `Ориентир: ${formatPrice(r.discount)} (со скидкой 7%)`
  );
  window.open(`https://wa.me/375291234567?text=${text}`, "_blank");
});

const contactForm = document.getElementById("contact-form");
const formNote = document.querySelector("[data-form-note]");

contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(contactForm);
  const name = data.get("name");
  formNote.hidden = false;
  formNote.className = "form-note is-success";
  formNote.textContent = `${name}, заявка принята! Перезвоним в течение 15 минут в рабочее время.`;
  contactForm.reset();
  showToast("Заявка отправлена");
});

const burger = document.querySelector("[data-burger]");
const mobileNav = document.querySelector("[data-mobile-nav]");

function setMobileNav(open) {
  if (!mobileNav || !burger) return;
  mobileNav.classList.toggle("is-open", open);
  burger.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("is-menu-open", open);
}

burger?.addEventListener("click", () => {
  setMobileNav(!mobileNav.classList.contains("is-open"));
});

mobileNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMobileNav(false));
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeCart();
});

renderCatalog();
renderCart();
calcPrice();
