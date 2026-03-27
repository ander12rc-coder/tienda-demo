/* =============================================
   MODA — app.js
   Tienda de ropa con carrito y checkout WhatsApp
   ============================================= */

// ─── NUMERO DE WHATSAPP ─────────────────────
// Cambia este numero por el tuyo (sin +, sin espacios)
const WHATSAPP_NUMBER = '50378640375';

// ─── CATALOGO DE PRODUCTOS ──────────────────
// Agrega, edita o elimina productos aqui.
// Si tienes imagenes reales, pon la ruta en "img".
// Si dejas "img" vacio o en null, se mostrara un emoji.
const PRODUCTS = [
  {
    id: 1,
    name: 'Polo Ralph Lauren Camiseta Sleeve marrón',
    desc: 'Confeccionado con una suave mezcla de algodón, este suéter de manga corta tiene un cuello redondo clásico y está bordado con nuestro Pony característico en el pecho.M.',
    price: 59.90,
    img: "img/sleeve-marron.png"
  },
  {
    id: 2,
    name: 'Pantalones de trabajo rústicos de sarga plisada RL color caqui',
    desc: 'Pantalones Newport de corte ajustado de Polo Ralph Lauren, color caqui náutico, talla 40x32',
    price: 159.90,
    img: "img/pantalon-caqui.png"
  },
  {
    id: 3,
    name: 'Blazer azul negro',
    desc: 'Exterior: Algodón 97%, Poliamida 3% Cupro 100%, Viscosa 52%, Acetato 48%.',
    price: 190.90,
    img: "img/blazer-azulnegro.png"
  },
  {
    id: 4,
    name: 'Vestido largo en mezcla de algodón y lana en azul',
    desc: 'Vestido largo en mezcla de algodón y lana..',
    price: 499.90,
    img: "img/vestido-azul.png",
  },
  {
    id: 5,
    name: 'Sudadera Polo Ralph Lauren fleece logo Hoddie navy',
    desc: 'Algodon grueso, Tipo sudadera con capucha, color Azul marino algodón ',
    price: 90.90,
    img: "img/sudadera-azulnavy.png"
  },
  {
    id: 6,
    name: 'Falda pantalón de Wimbledon Ralp Lauren',
    desc: 'Plisado fino, cintura elastica. Combina con todo. Tallas XS-L.',
    price: 115.90,
    img: "img/falda-pantalon.png"
  },
];

// ─── ESTADO DEL CARRITO ─────────────────────
// cart es un objeto: { [productId]: { product, qty } }
let cart = {};

// ─── REFERENCIAS AL DOM ─────────────────────
const productsGrid = document.getElementById('productsGrid');
const cartBtn      = document.getElementById('cartBtn');
const cartCount    = document.getElementById('cartCount');
const cartPanel    = document.getElementById('cartPanel');
const cartOverlay  = document.getElementById('cartOverlay');
const cartClose    = document.getElementById('cartClose');
const cartBody     = document.getElementById('cartBody');
const cartFooter   = document.getElementById('cartFooter');
const menuToggle   = document.getElementById('menuToggle');
const nav          = document.getElementById('nav');
const header       = document.getElementById('header');

// =============================================
// RENDERIZAR PRODUCTOS
// =============================================
function renderProducts() {
  productsGrid.innerHTML = '';

  PRODUCTS.forEach(product => {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-card__img">
        ${product.img
          ? `<img src="${product.img}" alt="${product.name}" loading="lazy" />`
          : `<div class="product-card__img-placeholder">${product.emoji}</div>`
        }
      </div>
      <div class="product-card__info">
        <h3 class="product-card__name">${product.name}</h3>
        <p class="product-card__desc">${product.desc}</p>
        <p class="product-card__price">$${product.price.toFixed(2)}</p>
        <button class="product-card__btn" data-id="${product.id}">
          Agregar al carrito
        </button>
      </div>
    `;

    // Evento del boton "Agregar al carrito"
    card.querySelector('.product-card__btn').addEventListener('click', (e) => {
      addToCart(product.id);
      // Feedback visual en el boton
      const btn = e.currentTarget;
      btn.textContent = '✓ Agregado';
      btn.classList.add('added');
      setTimeout(() => {
        btn.textContent = 'Agregar al carrito';
        btn.classList.remove('added');
      }, 1200);
    });

    productsGrid.appendChild(card);
  });
}

// =============================================
// LOGICA DEL CARRITO
// =============================================

/** Agrega 1 unidad de un producto al carrito */
function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  if (cart[productId]) {
    cart[productId].qty += 1;
  } else {
    cart[productId] = { product, qty: 1 };
  }

  updateCartUI();
  openCart();
}

/** Cambia la cantidad de un item (+1 o -1) */
function changeQty(productId, delta) {
  if (!cart[productId]) return;
  cart[productId].qty += delta;

  if (cart[productId].qty <= 0) {
    removeFromCart(productId);
  } else {
    updateCartUI();
  }
}

/** Elimina un producto del carrito */
function removeFromCart(productId) {
  delete cart[productId];
  updateCartUI();
}

/** Calcula el total del carrito */
function getTotal() {
  return Object.values(cart).reduce((sum, item) => {
    return sum + item.product.price * item.qty;
  }, 0);
}

/** Cuenta el total de unidades en el carrito */
function getTotalQty() {
  return Object.values(cart).reduce((sum, item) => sum + item.qty, 0);
}

// =============================================
// ACTUALIZAR INTERFAZ DEL CARRITO
// =============================================
function updateCartUI() {
  const qty = getTotalQty();

  // Actualizar contador en el header
  cartCount.textContent = qty;
  if (qty > 0) {
    cartCount.classList.add('visible');
  } else {
    cartCount.classList.remove('visible');
  }

  renderCartItems();
  renderCartFooter();
}

/** Renderiza los items dentro del panel del carrito */
function renderCartItems() {
  const items = Object.values(cart);

  if (items.length === 0) {
    cartBody.innerHTML = `
      <div class="cart-empty">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 01-8 0"/>
        </svg>
        <p>Tu carrito esta vacio</p>
      </div>
    `;
    return;
  }

  cartBody.innerHTML = items.map(({ product, qty }) => `
    <div class="cart-item" data-id="${product.id}">
      <div class="cart-item__img-placeholder">${product.emoji}</div>
      <div class="cart-item__info">
        <span class="cart-item__name">${product.name}</span>
        <span class="cart-item__price">$${product.price.toFixed(2)} c/u</span>
        <div class="qty-controls">
          <button class="qty-btn" data-action="dec" data-id="${product.id}">−</button>
          <span class="qty-value">${qty}</span>
          <button class="qty-btn" data-action="inc" data-id="${product.id}">+</button>
        </div>
      </div>
      <button class="cart-item__remove" data-id="${product.id}" aria-label="Eliminar">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
          <path d="M10 11v6M14 11v6"/>
          <path d="M9 6V4h6v2"/>
        </svg>
      </button>
    </div>
  `).join('');

  // Delegar eventos en los controles de cantidad y eliminacion
  cartBody.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      const delta = btn.dataset.action === 'inc' ? 1 : -1;
      changeQty(id, delta);
    });
  });

  cartBody.querySelectorAll('.cart-item__remove').forEach(btn => {
    btn.addEventListener('click', () => {
      removeFromCart(Number(btn.dataset.id));
    });
  });
}

/** Renderiza el total y el boton de WhatsApp */
function renderCartFooter() {
  const items = Object.values(cart);

  if (items.length === 0) {
    cartFooter.innerHTML = '';
    return;
  }

  const total = getTotal();

  cartFooter.innerHTML = `
    <div class="cart-total-row">
      <span class="cart-total-label">Total</span>
      <span class="cart-total-amount">$${total.toFixed(2)}</span>
    </div>
    <button class="btn--whatsapp" id="whatsappBtn">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
        <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.532 5.861L.057 23.41a.75.75 0 00.929.929l5.549-1.475A11.943 11.943 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.891 0-3.67-.5-5.21-1.377l-.375-.219-3.292.875.875-3.292-.219-.375A9.963 9.963 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
      </svg>
      Finalizar pedido por WhatsApp
    </button>
  `;

  document.getElementById('whatsappBtn').addEventListener('click', sendWhatsApp);
}

// =============================================
// CHECKOUT POR WHATSAPP
// =============================================
function sendWhatsApp() {
  const items = Object.values(cart);
  if (items.length === 0) return;

  // Construir la lista de productos para el mensaje
  const lines = items.map(({ product, qty }) => {
    const subtotal = (product.price * qty).toFixed(2);
    return `- ${product.name} x${qty} - $${subtotal}`;
  });

  const total = getTotal().toFixed(2);

  const message =
    `Hola, quiero hacer este pedido:\n\n` +
    lines.join('\n') +
    `\n\nTotal: $${total}`;

  // Codificar el mensaje para la URL de WhatsApp
  const encoded = encodeURIComponent(message);
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;

  window.open(url, '_blank');
}

// =============================================
// ABRIR / CERRAR CARRITO
// =============================================
function openCart() {
  cartPanel.classList.add('active');
  cartOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartPanel.classList.remove('active');
  cartOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

// Cerrar con tecla Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeCart();
});

// =============================================
// MENU MOBILE
// =============================================
menuToggle.addEventListener('click', () => {
  nav.classList.toggle('open');
});

// Cerrar el menu al hacer click en un enlace (mobile)
nav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
  });
});

// =============================================
// HEADER — sombra al hacer scroll
// =============================================
window.addEventListener('scroll', () => {
  if (window.scrollY > 10) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
}, { passive: true });

// =============================================
// INICIALIZAR
// =============================================
renderProducts();
updateCartUI();
