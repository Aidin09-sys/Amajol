
/* =====================================
   CONFIGURACIÓN
===================================== */

const WHATSAPP = "";
// Coloca aquí el número de WhatsApp de la tienda.
// Ejemplo: 18091234567

const $ = selector => document.querySelector(selector);

const money = value =>
  "RD$" + value.toLocaleString("es-DO");

let currentCategory = "Todos";
let searchText = "";
let carouselPosition = 0;
let heroPosition = 0;

let cart = [];

try {
  const savedCart = JSON.parse(localStorage.getItem("amajolCart")) || [];

  cart = Array.isArray(savedCart)
    ? savedCart.filter(item =>
        Number.isInteger(item.index) &&
        item.index >= 0 &&
        item.index < DB.length &&
        typeof item.size === "string" &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
      )
    : [];
} catch {
  cart = [];
}

/* =====================================
   CATEGORÍAS CON SÍMBOLOS
===================================== */

const categories = [
  {
    name: "Mujer",
    symbol: "♕",
    description: "Moda femenina"
  },
  {
    name: "Hombre",
    symbol: "♔",
    description: "Estilo masculino"
  },
  {
    name: "Niños",
    symbol: "♧",
    description: "Moda infantil"
  },
  {
    name: "Accesorios",
    symbol: "♢",
    description: "Detalles especiales"
  },
  {
    name: "Maquillaje",
    symbol: "✿",
    description: "Belleza y cuidado"
  }
];

// Permite abrir el catálogo desde otras páginas.
const requestedCategory = new URLSearchParams(window.location.search).get("categoria");

if (
  requestedCategory === "Todos" ||
  requestedCategory === "Ofertas" ||
  categories.some(item => item.name === requestedCategory)
) {
  currentCategory = requestedCategory;
}

/* =====================================
   NAVEGACIÓN
===================================== */

function renderNavigation() {
  const nav = $("#nav");

  if (!nav) return;

  nav.innerHTML = `
    <a href="index.html" class="nav-link">Inicio</a>

    <button type="button" data-category="Ofertas">
      Ofertas
    </button>

    <button type="button" data-category="Todos">
      Todos
    </button>

    ${categories.map(item => `
      <button type="button" data-category="${item.name}">
        ${item.name}
      </button>
    `).join("")}

    <a href="nosotros.html" class="nav-link">Nosotros</a>

    <a href="contacto.html" class="nav-link">Contacto</a>
  `;

  nav.querySelectorAll("[data-category]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.category === currentCategory
    );

    button.addEventListener("click", () => {
      selectCategory(button.dataset.category);

      const collection = $("#collection");

      if (collection) {
        collection.scrollIntoView({
          behavior: "smooth"
        });
      }
    });
  });
}

function renderCategoryTiles() {
  $("#tiles").innerHTML = categories.map(item => `
    <button class="category-card" data-category="${item.name}">
      <div class="category-symbol">${item.symbol}</div>

      <div class="category-information">
        <span>${item.name}</span>
        <small>${item.description}</small>
      </div>

      <span class="category-arrow">↗</span>
    </button>
  `).join("");

  $("#tiles").querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
      selectCategory(button.dataset.category);

      $("#collection").scrollIntoView({
        behavior: "smooth"
      });
    });
  });
}

/* =====================================
   TARJETAS DE PRODUCTOS
===================================== */

function productCard(product, index) {
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0;

  return `
    <article class="product-card">

      ${discount > 0
        ? `<span class="product-badge">-${discount}%</span>`
        : ""}

      <div class="product-image">
        <img
          src="${product.image}"
          alt="${product.name}"
          loading="lazy"
          onerror="this.onerror=null;this.src='https://placehold.co/500x600/f4f5f8/101d3b?text=AMAJOL';">
      </div>

      <h3 class="product-name">${product.name}</h3>
      <p class="product-category">${product.category}</p>

      <select class="product-size" data-size="${index}">
        ${product.sizes.map(size => `
          <option value="${size}">${size}</option>
        `).join("")}
      </select>

      <div class="product-bottom">
        <div class="product-price">
          ${product.oldPrice
            ? `<span class="old-price">${money(product.oldPrice)}</span>`
            : ""}
          ${money(product.price)}
        </div>

        <button
          class="add-product"
          type="button"
          data-add="${index}"
          aria-label="Agregar ${product.name}">
          +
        </button>
      </div>
    </article>
  `;
}

function getFilteredProducts() {
  let result = DB.map((product, index) => ({
    product,
    index
  }));

  if (currentCategory !== "Todos" && currentCategory !== "Ofertas") {
    result = result.filter(item =>
      item.product.category === currentCategory
    );
  }

  if (currentCategory === "Ofertas") {
    result = result.filter(item =>
      item.product.oldPrice &&
      item.product.oldPrice > item.product.price
    );
  }

  if (searchText) {
    result = result.filter(item =>
      item.product.name.toLowerCase().includes(searchText) ||
      item.product.category.toLowerCase().includes(searchText)
    );
  }

  const sort = $("#sort")?.value || "0";

  if (sort === "1") {
    result.sort((a, b) =>
      a.product.price - b.product.price
    );
  }

  if (sort === "-1") {
    result.sort((a, b) =>
      b.product.price - a.product.price
    );
  }

  return result;
}

function renderProducts() {
  const result = getFilteredProducts();

  $("#title").textContent =
    currentCategory === "Todos"
      ? "Toda la colección"
      : currentCategory;

  $("#resultCount").textContent =
    `${result.length} productos disponibles`;

  $("#grid").innerHTML = result.length
    ? result.map(item =>
        productCard(item.product, item.index)
      ).join("")
    : "<p>No se encontraron productos.</p>";

  $("#grid").querySelectorAll("[data-add]").forEach(button => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.add);
      const size = button.closest(".product-card")
        .querySelector(".product-size").value;

      addToCart(index, size);
    });
  });
}

function selectCategory(name) {
  currentCategory = name;
  renderNavigation();
  renderProducts();
}

/* =====================================
   BÚSQUEDA Y ORDEN
===================================== */

function setupSearch() {
  $("#q").addEventListener("input", event => {
    searchText = event.target.value.trim().toLowerCase();
    renderProducts();
  });

  $("#searchBtn").addEventListener("click", () => {
    searchText = $("#q").value.trim().toLowerCase();
    renderProducts();

    $("#collection").scrollIntoView({
      behavior: "smooth"
    });
  });

  $("#q").addEventListener("keydown", event => {
    if (event.key === "Enter") {
      $("#searchBtn").click();
    }
  });

  $("#sort").addEventListener("change", renderProducts);
}

/* =====================================
   CARRITO
===================================== */

function saveCart() {
  try {
    localStorage.setItem("amajolCart", JSON.stringify(cart));
  } catch (error) {
    console.error("No se pudo guardar el carrito:", error);
    notify("No se pudo guardar el carrito en este navegador.");
  }
}

function addToCart(index, size) {
  const existing = cart.find(item =>
    item.index === index && item.size === size
  );

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      index,
      size,
      quantity: 1
    });
  }

  saveCart();
  updateCart();
  notify("¡Producto agregado al carrito!");
}

function changeQuantity(position, amount) {
  if (!cart[position]) return;

  cart[position].quantity += amount;

  if (cart[position].quantity <= 0) {
    cart.splice(position, 1);
  }

  saveCart();
  updateCart();
}

function removeFromCart(position) {
  cart.splice(position, 1);
  saveCart();
  updateCart();
}

function updateCart() {
  const count = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const total = cart.reduce((sum, item) => {
    const product = DB[item.index];
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  $("#n").textContent = count;
  $("#total").textContent = money(total);

  if (!cart.length) {
    $("#list").innerHTML = `
      <div class="empty-cart">
        <p>🛍️</p>
        <h3>Tu carrito está vacío</h3>
        <p>Agrega tus productos favoritos.</p>
      </div>
    `;
    return;
  }

  $("#list").innerHTML = cart.map((item, position) => {
    const product = DB[item.index];

    if (!product) return "";

    return `
      <div class="cart-item">
        <div>
          <strong>${product.name}</strong>
          <p>${item.size}</p>
          <p>Cantidad: ${item.quantity}</p>
          <p><strong>${money(product.price * item.quantity)}</strong></p>
        </div>

        <div class="cart-item-actions">
          <button type="button" data-minus="${position}">−</button>
          <button type="button" data-plus="${position}">+</button>
          <button type="button" data-delete="${position}">×</button>
        </div>
      </div>
    `;
  }).join("");

  $("#list").querySelectorAll("[data-minus]").forEach(button => {
    button.addEventListener("click", () => {
      changeQuantity(Number(button.dataset.minus), -1);
    });
  });

  $("#list").querySelectorAll("[data-plus]").forEach(button => {
    button.addEventListener("click", () => {
      changeQuantity(Number(button.dataset.plus), 1);
    });
  });

  $("#list").querySelectorAll("[data-delete]").forEach(button => {
    button.addEventListener("click", () => {
      removeFromCart(Number(button.dataset.delete));
    });
  });
}

function setupCart() {
  $("#open").addEventListener("click", () => {
    $("#cartPanel").classList.add("open");
    $("#overlay").classList.add("show");
  });

  $("#close").addEventListener("click", closeCart);
  $("#overlay").addEventListener("click", closeCart);

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeCart();
  });
}

function closeCart() {
  $("#cartPanel").classList.remove("open");
  $("#overlay").classList.remove("show");
}

/* =====================================
   CARRUSEL DE ACCESORIOS Y MAQUILLAJE
===================================== */

function setupBeautyCarousel() {
  const extras = DB.map((product, index) => ({
    product,
    index
  })).filter(item =>
    ["Accesorios", "Maquillaje"].includes(item.product.category)
  );

  $("#beautyTrack").innerHTML = extras.map(item =>
    productCard(item.product, item.index)
  ).join("");

  $("#beautyTrack").querySelectorAll("[data-add]").forEach(button => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.add);
      const size = button.closest(".product-card")
        .querySelector(".product-size").value;

      addToCart(index, size);
    });
  });

  $("#beautyPrev").addEventListener("click", () => {
    moveCarousel(-1);
  });

  $("#beautyNext").addEventListener("click", () => {
    moveCarousel(1);
  });

  $("#beautyMore").addEventListener("click", () => {
    selectCategory("Accesorios");

    $("#collection").scrollIntoView({
      behavior: "smooth"
    });
  });

  updateCarousel();
}

function visibleCarouselCards() {
  const width = window.innerWidth;

  if (width <= 650) return 2;
  if (width <= 1000) return 3;

  return 4;
}

function updateCarousel() {
  const track = $("#beautyTrack");
  const card = track.querySelector(".product-card");

  if (!card) return;

  const gap = parseFloat(getComputedStyle(track).gap) || 0;
  const step = card.getBoundingClientRect().width + gap;

  const visible = visibleCarouselCards();
  const maximum = Math.max(0, track.children.length - visible);

  carouselPosition = Math.min(carouselPosition, maximum);

  track.style.transform =
    `translateX(-${carouselPosition * step}px)`;
}

function moveCarousel(direction) {
  const track = $("#beautyTrack");

  const maximum = Math.max(
    0,
    track.children.length - visibleCarouselCards()
  );

  if (maximum === 0) return;

  carouselPosition += direction;

  if (carouselPosition > maximum) carouselPosition = 0;
  if (carouselPosition < 0) carouselPosition = maximum;

  updateCarousel();
}

window.addEventListener("resize", updateCarousel);

/* =====================================
   BANNER AUTOMÁTICO AMAJOL
===================================== */

const slides = [
  {
    title: "Estilo con carácter",
    text: "Descubre prendas que reflejan tu personalidad.",
    symbol: "♔",
    category: "Hombre"
  },
  {
    title: "Elegancia para ella",
    text: "Encuentra el look ideal para cada ocasión.",
    symbol: "♕",
    category: "Mujer"
  },
  {
    title: "Detalles que enamoran",
    text: "Accesorios para completar tu estilo.",
    symbol: "♢",
    category: "Accesorios"
  },
  {
    title: "Pequeños estilos, grandes sonrisas",
    text: "Descubre nuestra colección infantil.",
    symbol: "♧",
    category: "Niños"
  },
  {
    title: "Tu belleza, tu esencia",
    text: "Encuentra tus favoritos de maquillaje.",
    symbol: "✿",
    category: "Maquillaje"
  }
];

let heroTimer = null;

function showHero(index) {
  heroPosition = (index + slides.length) % slides.length;

  const slide = slides[heroPosition];

  $("#ht").textContent = slide.title;
  $("#hp").textContent = slide.text;

  $("#hi").innerHTML = `
    <div class="hero-symbol">${slide.symbol}</div>
  `;

  $("#hb").onclick = () => {
    selectCategory(slide.category);

    $("#collection").scrollIntoView({
      behavior: "smooth"
    });
  };

  $("#dots").querySelectorAll("button").forEach((dot, i) => {
    dot.classList.toggle("active", i === heroPosition);
  });
}

function startHeroAutoplay() {
  clearInterval(heroTimer);

  heroTimer = setInterval(() => {
    showHero(heroPosition + 1);
  }, 4000);
}

function setupHero() {
  $("#dots").innerHTML = slides.map((slide, index) => `
    <button
      type="button"
      class="${index === 0 ? "active" : ""}"
      data-slide="${index}"
      aria-label="Mostrar banner ${index + 1}">
    </button>
  `).join("");

  $("#dots").querySelectorAll("[data-slide]").forEach(button => {
    button.addEventListener("click", () => {
      showHero(Number(button.dataset.slide));
      startHeroAutoplay();
    });
  });

  showHero(0);
  startHeroAutoplay();
}

/* =====================================
   OFERTAS
===================================== */

function setupOffers() {
  $("#offersBtn").addEventListener("click", () => {
    selectCategory("Ofertas");

    $("#collection").scrollIntoView({
      behavior: "smooth"
    });
  });
}

/* =====================================
   PEDIDOS POR WHATSAPP
===================================== */

function setupCheckout() {
  $("#entrega").addEventListener("change", () => {
    $("#dir").required = $("#entrega").value === "Delivery";
  });

  $("#pedido").addEventListener("submit", event => {
    event.preventDefault();

    if (!cart.length) {
      notify("Tu carrito está vacío.");
      return;
    }

    if (!$("#pedido").reportValidity()) return;

    const nombre = $("#nombre").value.trim();
    const tel = $("#tel").value.trim();
    const entrega = $("#entrega").value;
    const dir = $("#dir").value.trim();

    const validCart = cart.filter(item =>
      DB[item.index] && item.quantity > 0
    );

    if (!validCart.length) {
      notify("No hay productos válidos en el carrito.");
      return;
    }

    const total = validCart.reduce((sum, item) =>
      sum + DB[item.index].price * item.quantity, 0);

    const products = validCart.map(item => {
      const product = DB[item.index];

      return `${product.name} | ${item.size} | Cantidad: ${item.quantity} | ${money(product.price * item.quantity)}`;
    }).join("\n");

    const message =
      `Hola, quiero realizar un pedido en AMAJOL.\n\n` +
      `Nombre: ${nombre}\n` +
      `Teléfono: ${tel}\n` +
      `Entrega: ${entrega}\n` +
      `Dirección: ${dir || "No aplica"}\n\n` +
      `PRODUCTOS:\n${products}\n\n` +
      `TOTAL: ${money(total)}`;

    if (!/^\d{8,15}$/.test(WHATSAPP)) {
      notify("Configura el número de WhatsApp en app.js.");
      return;
    }

    const url =
      `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;

    window.open(url, "_blank");
  });
}

/* =====================================
   NIEVE NAVIDEÑA
===================================== */

function createSnowflake() {
  const snow = document.createElement("span");

  snow.className = "snowflake";
  snow.textContent = Math.random() > .5 ? "❄" : "❅";

  snow.style.left = Math.random() * 100 + "%";
  snow.style.fontSize = (9 + Math.random() * 17) + "px";
  snow.style.animationDuration = (7 + Math.random() * 9) + "s";
  snow.style.opacity = .4 + Math.random() * .6;

  $("#snowContainer").appendChild(snow);

  setTimeout(() => snow.remove(), 17000);
}

let snowTimer = null;

function setupSnow() {
  if (snowTimer) clearInterval(snowTimer);

  for (let i = 0; i < 25; i++) {
    setTimeout(createSnowflake, i * 180);
  }

  snowTimer = setInterval(createSnowflake, 450);
}

/* =====================================
   NOTIFICACIONES
===================================== */

function notify(message) {
  const toast = $("#toast");

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(notify.timer);

  notify.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

/* =====================================
   INICIAR AMAJOL
===================================== */

function startAMAJOL() {
  renderNavigation();
  renderCategoryTiles();
  setupSearch();
  setupCart();
  setupBeautyCarousel();
  setupHero();
  setupOffers();
  setupCheckout();
  setupSnow();

  renderProducts();
  updateCart();

  if (requestedCategory) {
    const collection = $("#collection");

    if (collection) {
      setTimeout(() => {
        collection.scrollIntoView({
          behavior: "smooth"
        });
      }, 100);
    }
  }
}

document.addEventListener("DOMContentLoaded", startAMAJOL);
