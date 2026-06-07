/* =============================================================
   Heladería Slowpoke — JavaScript principal (Vanilla JS)
   Funcionalidades: catálogo dinámico, carrito (LocalStorage),
   búsqueda en tiempo real, filtros, favoritos y validación.
   ============================================================= */

/* ---------------- Catálogo de productos ---------------- */
const PRODUCTS = [
  { id: 'p1',  name: 'Helado Fresa Slowpoke',     cat: 'clasicos',  price: 3.50, img: 'assets/images/p-fresa.jpg',           desc: 'Cremoso helado de fresa con trozos reales de fruta. Suave y dulce.' },
  { id: 'p2',  name: 'Helado Vainilla Relax',     cat: 'clasicos',  price: 3.20, img: 'assets/images/p-vainilla.jpg',         desc: 'Vainilla de Madagascar batida lentamente para una textura sedosa.' },
  { id: 'p3',  name: 'Helado Frutos del Bosque',  cat: 'frutales',  price: 3.80, img: 'assets/images/p-frutos.jpg',           desc: 'Mezcla de moras, arándanos y frambuesas en una base láctea.' },
  { id: 'p4',  name: 'Sundae Rosado',             cat: 'especiales',price: 5.50, img: 'assets/images/p-sundae.jpg',           desc: 'Sundae de fresa con crema batida, sirope y grageas pastel.' },
  { id: 'p5',  name: 'Banana Split Slowpoke',     cat: 'especiales',price: 6.90, img: 'assets/images/p-banana.jpg',           desc: 'Tres bolas, plátano, caramelo y cerezas. El clásico reinventado.' },
  { id: 'p6',  name: 'Milkshake de Fresa',        cat: 'especiales',price: 4.50, img: 'assets/images/p-milkshake.jpg',        desc: 'Batido espeso de fresa con crema y nuestra firma rosa.' },
  { id: 'p7',  name: 'Copa Tropical',             cat: 'frutales',  price: 5.20, img: 'assets/images/p-tropical.jpg',         desc: 'Mango, piña y coco en una copa fresca y vibrante.' },
  { id: 'p8',  name: 'Helado Premium de Chocolate', cat: 'premium', price: 4.80, img: 'assets/images/p-chocolate.jpg',        desc: 'Chocolate belga 70% con virutas finas. Intenso y aterciopelado.' },
  { id: 'p9',  name: 'Helado Arcoíris',           cat: 'especiales',price: 4.20, img: 'assets/images/p-arcoiris.jpg',         desc: 'Cinco sabores en una sola copa: fresa, vainilla, limón, menta y mango.' },
  { id: 'p10', name: 'Edición Sweet Dreams',      cat: 'temporales',price: 5.90, img: 'assets/images/p-sweetdreams.jpg',      desc: 'Swirl pastel de algodón de azúcar con destellos comestibles.' },
  { id: 'p11', name: 'Helado de Pistacho',        cat: 'premium',   price: 4.60, img: 'assets/images/p-pistacho.jpg',         desc: 'Pistachos sicilianos triturados a mano sobre base cremosa.' },
  { id: 'p12', name: 'Menta Chip',                cat: 'clasicos',  price: 3.70, img: 'assets/images/p-menta.jpg',            desc: 'Refrescante menta con chispas de chocolate amargo.' },
  { id: 'p13', name: 'Dulce de Leche Artesanal',  cat: 'premium',   price: 4.40, img: 'assets/images/p-dulce.jpg',            desc: 'Dulce de leche cocido a fuego lento, rico y reconfortante.' },
  { id: 'p14', name: 'Cookies & Cream',           cat: 'clasicos',  price: 3.90, img: 'assets/images/p-cookies.jpg',          desc: 'Crema dulce con generosos trozos de galleta de chocolate.' },
  { id: 'p15', name: 'Calabaza Otoñal',           cat: 'temporales',price: 4.30, img: 'assets/images/p-otono.jpg',            desc: 'Edición limitada de calabaza especiada con un toque de canela.' },
  { id: 'p16', name: 'Especial Slowpoke',         cat: 'especiales',price: 6.50, img: 'assets/images/p-slowpoke-special.jpg', desc: 'Nuestra creación insignia: rosa cremoso con corazón de fresa.' },
];

const CATEGORIES = [
  { id: 'all',       label: 'Todos' },
  { id: 'clasicos',  label: 'Clásicos' },
  { id: 'frutales',  label: 'Frutales' },
  { id: 'especiales',label: 'Especiales Slowpoke' },
  { id: 'premium',   label: 'Premium' },
  { id: 'temporales',label: 'Ediciones Temporales' },
];

/* ---------------- Estado persistente ---------------- */
const LS_CART = 'slowpoke_cart';
const LS_FAVS = 'slowpoke_favs';

const state = {
  cart: loadLS(LS_CART, {}),     // { id: qty }
  favs: loadLS(LS_FAVS, []),     // [id, ...]
  filter: 'all',
  query: '',
};

function loadLS(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function saveLS(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

/* ---------------- Helpers ---------------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const fmt = n => `$${n.toFixed(2)}`;
function getProduct(id) { return PRODUCTS.find(p => p.id === id); }

function toast(msg) {
  let el = $('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 1800);
}

/* ---------------- Carrito ---------------- */
function addToCart(id) {
  state.cart[id] = (state.cart[id] || 0) + 1;
  saveLS(LS_CART, state.cart);
  updateCartUI();
  toast('Añadido al carrito 🍦');
}
function changeQty(id, delta) {
  state.cart[id] = (state.cart[id] || 0) + delta;
  if (state.cart[id] <= 0) delete state.cart[id];
  saveLS(LS_CART, state.cart);
  updateCartUI();
}
function removeFromCart(id) {
  delete state.cart[id];
  saveLS(LS_CART, state.cart);
  updateCartUI();
}
function cartCount() { return Object.values(state.cart).reduce((s, n) => s + n, 0); }
function cartTotal() {
  return Object.entries(state.cart).reduce((s, [id, q]) => {
    const p = getProduct(id); return p ? s + p.price * q : s;
  }, 0);
}

function updateCartUI() {
  const badge = $('#cartCount');
  if (badge) {
    const n = cartCount();
    badge.textContent = n;
    badge.style.display = n > 0 ? 'inline-flex' : 'none';
  }

  const body = $('#cartBody');
  if (!body) return;

  const entries = Object.entries(state.cart);
  if (entries.length === 0) {
    body.innerHTML = `<div class="cart-empty"><span>🍨</span><p>Tu carrito está vacío.<br>¡Añade un helado relajante!</p></div>`;
  } else {
    body.innerHTML = entries.map(([id, qty]) => {
      const p = getProduct(id);
      if (!p) return '';
      return `
        <div class="cart-item">
          <img src="${p.img}" alt="${p.name}" loading="lazy">
          <div>
            <h4>${p.name}</h4>
            <div class="price">${fmt(p.price)}</div>
            <div class="qty">
              <button aria-label="Restar" data-act="dec" data-id="${p.id}">−</button>
              <span>${qty}</span>
              <button aria-label="Sumar" data-act="inc" data-id="${p.id}">+</button>
              <button class="remove" data-act="rm" data-id="${p.id}" style="margin-left:10px">Eliminar</button>
            </div>
          </div>
          <strong>${fmt(p.price * qty)}</strong>
        </div>`;
    }).join('');
  }

  const total = $('#cartTotal');
  if (total) total.textContent = fmt(cartTotal());
}

/* ---------------- Favoritos ---------------- */
function toggleFav(id) {
  const i = state.favs.indexOf(id);
  if (i === -1) { state.favs.push(id); toast('Añadido a favoritos 💗'); }
  else { state.favs.splice(i, 1); toast('Quitado de favoritos'); }
  saveLS(LS_FAVS, state.favs);
  $$('.fav-btn[data-id="' + id + '"]').forEach(b => b.classList.toggle('active', state.favs.includes(id)));
}

/* ---------------- Renderizado del catálogo ---------------- */
function productCard(p) {
  const isFav = state.favs.includes(p.id);
  const catLabel = CATEGORIES.find(c => c.id === p.cat)?.label ?? '';
  return `
    <article class="product-card" data-cat="${p.cat}" data-name="${p.name.toLowerCase()}">
      <button class="fav-btn ${isFav ? 'active' : ''}" data-id="${p.id}" aria-label="Marcar favorito" data-act="fav">
        <svg viewBox="0 0 24 24"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z"/></svg>
      </button>
      <div class="thumb"><img src="${p.img}" alt="${p.name}" loading="lazy"></div>
      <div class="body">
        <span class="cat">${catLabel}</span>
        <h3>${p.name}</h3>
        <p class="desc">${p.desc}</p>
        <div class="row">
          <span class="price">${fmt(p.price)}</span>
          <button class="btn btn-primary btn-sm" data-act="add" data-id="${p.id}">Añadir</button>
        </div>
      </div>
    </article>`;
}

function renderProducts(targetSel = '#productGrid', list = PRODUCTS) {
  const grid = $(targetSel);
  if (!grid) return;
  const q = state.query.trim().toLowerCase();
  const filtered = list.filter(p =>
    (state.filter === 'all' || p.cat === state.filter) &&
    (q === '' || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q))
  );
  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <strong>Sin resultados</strong>
      <p>No encontramos helados para "${q || state.filter}". Prueba otra búsqueda.</p>
    </div>`;
    return;
  }
  grid.innerHTML = filtered.map(productCard).join('');
}

function renderFilters() {
  const wrap = $('#filters');
  if (!wrap) return;
  wrap.innerHTML = CATEGORIES.map(c =>
    `<button class="chip ${state.filter === c.id ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>`
  ).join('');
}

/* ---------------- Drawer del carrito ---------------- */
function openCart()  { $('#drawer')?.classList.add('open');    $('#drawerOverlay')?.classList.add('open'); }
function closeCart() { $('#drawer')?.classList.remove('open'); $('#drawerOverlay')?.classList.remove('open'); }

/* ---------------- Validación de contacto ---------------- */
function validateContactForm(form) {
  let ok = true;
  const fields = {
    name:    { el: form.name,    test: v => v.trim().length >= 2,    msg: 'Ingresa tu nombre (mínimo 2 caracteres).' },
    email:   { el: form.email,   test: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()), msg: 'Ingresa un correo válido.' },
    subject: { el: form.subject, test: v => v.trim().length >= 3,    msg: 'El asunto es muy corto.' },
    message: { el: form.message, test: v => v.trim().length >= 10,   msg: 'Cuéntanos un poco más (mínimo 10 caracteres).' },
  };
  Object.values(fields).forEach(f => {
    const wrap = f.el.closest('.field');
    const err  = wrap.querySelector('.error');
    if (!f.test(f.el.value)) { wrap.classList.add('invalid'); err.textContent = f.msg; ok = false; }
    else { wrap.classList.remove('invalid'); }
  });
  return ok;
}

/* ---------------- Animaciones de entrada ---------------- */
function setupReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12 });
  $$('.reveal').forEach(el => io.observe(el));
}

/* ---------------- Inicialización global ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  // Año en footer
  $$('.year').forEach(e => e.textContent = new Date().getFullYear());

  // Resaltar enlace activo
  const path = location.pathname.split('/').pop() || 'index.html';
  $$('.nav-links a').forEach(a => { if (a.getAttribute('href') === path) a.classList.add('active'); });

  // Menú móvil
  $('#menuToggle')?.addEventListener('click', () => $('#navLinks')?.classList.toggle('open'));

  // Carrito
  $('#openCart')?.addEventListener('click', openCart);
  $('#closeCart')?.addEventListener('click', closeCart);
  $('#drawerOverlay')?.addEventListener('click', closeCart);
  $('#cartBody')?.addEventListener('click', e => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const { act, id } = btn.dataset;
    if (act === 'inc') changeQty(id, +1);
    if (act === 'dec') changeQty(id, -1);
    if (act === 'rm')  removeFromCart(id);
  });
  $('#checkoutBtn')?.addEventListener('click', () => {
    if (cartCount() === 0) return toast('Tu carrito está vacío 🥲');
    toast('¡Pedido enviado! Te contactaremos pronto ✨');
    state.cart = {}; saveLS(LS_CART, state.cart); updateCartUI(); closeCart();
  });

  // Render inicial
  renderFilters();
  renderProducts('#productGrid');
  renderProducts('#featuredGrid', PRODUCTS.slice(0, 4));
  renderProducts('#bestGrid', [PRODUCTS[0], PRODUCTS[3], PRODUCTS[8], PRODUCTS[15]]);

  // Filtros
  $('#filters')?.addEventListener('click', e => {
    const chip = e.target.closest('.chip'); if (!chip) return;
    state.filter = chip.dataset.cat;
    renderFilters(); renderProducts('#productGrid');
  });

  // Búsqueda en tiempo real
  $('#search')?.addEventListener('input', e => {
    state.query = e.target.value;
    renderProducts('#productGrid');
  });

  // Delegación: añadir y favoritos en cualquier grid
  document.body.addEventListener('click', e => {
    const btn = e.target.closest('button[data-act]');
    if (!btn || !btn.dataset.id) return;
    if (btn.dataset.act === 'add') addToCart(btn.dataset.id);
    if (btn.dataset.act === 'fav') toggleFav(btn.dataset.id);
  });

  // Formulario de contacto
  const form = $('#contactForm');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validateContactForm(form)) return;
      $('#formSuccess')?.classList.add('show');
      form.reset();
      setTimeout(() => $('#formSuccess')?.classList.remove('show'), 5000);
    });
    // Validación en vivo
    $$('#contactForm input, #contactForm textarea').forEach(i => {
      i.addEventListener('input', () => i.closest('.field')?.classList.remove('invalid'));
    });
  }

  updateCartUI();
  setupReveal();
});
