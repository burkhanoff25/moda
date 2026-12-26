/* NB — interactions: products, wishlist, cart, menu, reveal, toast */

const products = [
  { id: 1, name: 'Oversize futbolka', category: 'Erkaklar', price: 189000, image: 'images/mahsulot-1.jpg' },
  { id: 2, name: 'Kepka va futbolka', category: 'Erkaklar', price: 219000, image: 'images/mahsulot-2.jpg' },
  { id: 3, name: 'Qora klassik ko\'ylak', category: 'Erkaklar', price: 249000, image: 'images/mahsulot-3.jpg' },
  { id: 4, name: 'Oq boxy futbolka', category: 'Erkaklar', price: 179000, image: 'images/mahsulot-4.jpg' },
  { id: 5, name: 'Uzun ko\'ylak', category: 'Ayollar', price: 329000, image: 'images/mahsulot-5.jpg' },
  { id: 6, name: 'Oq blazer', category: 'Ayollar', price: 549000, image: 'images/mahsulot-6.jpg' },
  { id: 7, name: 'Gulli ko\'ylakcha', category: 'Bolalar', price: 159000, image: 'images/mahsulot-7.jpg' },
  { id: 8, name: 'Chaqaloqlar to\'plami', category: 'Bolalar', price: 139000, image: 'images/mahsulot-8.jpg' },
  { id: 9, name: 'Makiyaj to\'plami', category: 'Go\'zallik', price: 289000, image: 'images/mahsulot-9.jpg' }
];

/* ---------- State (kept in localStorage) ---------- */
const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const save = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
};
const findProduct = (id) => products.find((p) => p.id === id);

const state = {
  cart: new Map(load('nb-cart', []).filter(([id]) => findProduct(id))), // id -> quantity
  wishlist: new Set(load('nb-wish', []).filter(findProduct)),
  user: load('nb-user', null),
  category: ''
};

const formatPrice = (n) => n.toLocaleString('uz-UZ').replace(/,/g, ' ') + ' so\'m';

/* ---------- SVG icons (no emoji) ---------- */
const icons = {
  heart: (filled) => `
    <svg class="w-5 h-5 transition-transform duration-300" viewBox="0 0 24 24"
         fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6">
      <path stroke-linejoin="round" d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>
    </svg>`,
  plus: `
    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24">
      <path stroke-linecap="round" d="M12 5v14M5 12h14"/>
    </svg>`
};

/* ---------- Product grid ---------- */
function renderProducts() {
  const list = products.filter((p) => !state.category || p.category === state.category);
  document.getElementById('gridTitle').textContent = state.category || 'Eng yaxshisi — NB';
  const grid = document.getElementById('productGrid');
  grid.innerHTML = list.map((p, i) => `
    <article class="product-card group reveal" style="transition-delay:${i * 90}ms" data-id="${p.id}">
      <div class="product-media relative aspect-[3/4] overflow-hidden bg-neutral-300">
        <img src="${p.image}" alt="${p.name}" width="900" height="1200" loading="lazy" class="w-full h-full object-cover" />

        <button class="wish-btn ${state.wishlist.has(p.id) ? 'text-red-600' : 'text-black'} absolute top-3 right-3 w-9 h-9 grid place-items-center rounded-full bg-white/90 hover:scale-110 transition"
                aria-label="Sevimlilarga qo'shish" aria-pressed="${state.wishlist.has(p.id)}">
          ${icons.heart(state.wishlist.has(p.id))}
        </button>

        <button class="add-btn absolute bottom-0 inset-x-0 translate-y-full group-hover:translate-y-0 transition-transform duration-500
                       bg-black text-white text-[11px] tracking-[0.2em] uppercase py-3 flex items-center justify-center gap-2">
          ${icons.plus} Savatga qo'shish
        </button>
      </div>

      <div class="mt-3 flex items-start justify-between gap-2">
        <div>
          <p class="text-[10px] tracking-[0.25em] uppercase text-neutral-500">${p.category}</p>
          <h3 class="mt-1 text-xs sm:text-sm tracking-[0.12em] uppercase">${p.name}</h3>
        </div>
        <p class="text-xs sm:text-sm font-medium whitespace-nowrap">${formatPrice(p.price)}</p>
      </div>
    </article>
  `).join('');
  grid.querySelectorAll('.reveal').forEach((el) => io.observe(el));
}

/* ---------- Toast ---------- */
let toastTimer;
function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.remove('hidden', 'animate-toast-in');
  void el.offsetWidth; // restart animation
  el.classList.add('animate-toast-in');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
}

/* ---------- Badges ---------- */
function bump(el) {
  el.classList.remove('animate-pulse-soft');
  void el.offsetWidth;
  el.classList.add('animate-pulse-soft');
}

function updateCart() {
  const el = document.getElementById('cartCount');
  el.textContent = [...state.cart.values()].reduce((a, b) => a + b, 0);
  save('nb-cart', [...state.cart]);
  bump(el);
}

function updateWish() {
  const badge = document.getElementById('wishCount');
  badge.textContent = state.wishlist.size;
  save('nb-wish', [...state.wishlist]);
  badge.classList.toggle('hidden', state.wishlist.size === 0);
  bump(badge);
}

function addToCart(id, step = 1) {
  const qty = (state.cart.get(id) || 0) + step;
  qty > 0 ? state.cart.set(id, qty) : state.cart.delete(id);
  updateCart();
}

/* ---------- Event delegation for product actions ---------- */
document.getElementById('productGrid').addEventListener('click', (e) => {
  const card = e.target.closest('.product-card');
  if (!card) return;
  const id = Number(card.dataset.id);
  const product = findProduct(id);

  if (e.target.closest('.wish-btn')) {
    const btn = e.target.closest('.wish-btn');
    const on = !state.wishlist.has(id);
    on ? state.wishlist.add(id) : state.wishlist.delete(id);
    btn.innerHTML = icons.heart(on);
    btn.setAttribute('aria-pressed', String(on));
    btn.classList.toggle('text-red-600', on);
    btn.classList.toggle('text-black', !on);
    updateWish();
    toast(on ? `${product.name} sevimlilarga qo'shildi` : `${product.name} sevimlilardan olindi`);
  }

  if (e.target.closest('.add-btn')) {
    addToCart(id);
    toast(`${product.name} savatga qo'shildi`);
  }
});

/* ---------- Mobile menu ---------- */
const menu = document.getElementById('mobileMenu');
document.getElementById('menuBtn').addEventListener('click', () => {
  menu.classList.remove('hidden');
  menu.classList.add('flex', 'animate-slide-in-right');
});
document.getElementById('closeMenu').addEventListener('click', () => {
  menu.classList.add('hidden');
  menu.classList.remove('flex', 'animate-slide-in-right');
});
menu.querySelectorAll('a, [data-panel]').forEach((a) =>
  a.addEventListener('click', () => document.getElementById('closeMenu').click())
);

/* ---------- Header shadow on scroll ---------- */
const header = document.getElementById('siteHeader');
const onScroll = () => {
  header.classList.toggle('shadow-md', window.scrollY > 10);
  header.classList.toggle('shadow-black/5', window.scrollY > 10);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Scroll reveal ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

/* ---------- Side panel (search, login, wishlist, cart, info) ---------- */
const panel = document.getElementById('panel');
const panelBody = document.getElementById('panelBody');
let currentPanel = '';

const empty = (text) => `<p class="text-sm text-neutral-600">${text}</p>`;
const row = (p, controls) => `
  <li class="flex gap-4 py-4 border-b border-black/10" data-id="${p.id}">
    <img src="${p.image}" alt="" width="900" height="1200" class="w-16 h-20 object-cover shrink-0" />
    <div class="flex-1 min-w-0">
      <p class="text-xs tracking-[0.1em] uppercase">${p.name}</p>
      <p class="mt-1 text-sm font-medium">${formatPrice(p.price)}</p>
      <div class="mt-2 flex items-center gap-3 text-xs">${controls}</div>
    </div>
  </li>`;
const addControl = '<button data-act="add" class="underline underline-offset-4">Savatga qo\'shish</button>';
const input = 'w-full bg-transparent border-b border-black/40 focus:border-black py-3 outline-none text-base';

const panels = {
  search: ['Qidiruv', () => `
    <input id="searchInput" type="search" autocomplete="off" autofocus aria-label="Mahsulot qidirish" placeholder="Masalan: futbolka" class="${input}" />
    <div id="searchResults" class="mt-4" aria-live="polite"></div>`],

  login: ['Kirish', () => state.user
    ? `<p class="text-sm">Salom, <strong id="userName"></strong>!</p>
       <button data-act="logout" class="btn-dark mt-6">Chiqish</button>`
    : `<form id="loginForm" class="space-y-5">
         <input name="name" required maxlength="40" autocomplete="given-name" autofocus aria-label="Ismingiz" placeholder="Ismingiz" class="${input}" />
         <button class="btn-dark">Kirish</button>
         <p class="text-xs text-neutral-600">Ismingiz faqat shu brauzerda saqlanadi.</p>
       </form>`],

  wish: ['Sevimlilar', () => state.wishlist.size
    ? `<ul>${[...state.wishlist].map((id) => row(findProduct(id),
        `${addControl}<button data-act="unwish" class="text-neutral-600">O'chirish</button>`)).join('')}</ul>`
    : empty('Sevimlilar hozircha bo\'sh. Mahsulotdagi yurakchani bosing.')],

  cart: ['Savat', () => {
    if (!state.cart.size) return empty('Savatingiz hozircha bo\'sh.');
    const total = [...state.cart].reduce((sum, [id, qty]) => sum + findProduct(id).price * qty, 0);
    return `
      <ul>${[...state.cart].map(([id, qty]) => row(findProduct(id), `
        <button data-act="dec" class="w-8 h-8 border border-black/30" aria-label="Kamaytirish">−</button>
        <span>${qty}</span>
        <button data-act="inc" class="w-8 h-8 border border-black/30" aria-label="Ko'paytirish">+</button>
        <button data-act="remove" class="ml-auto text-neutral-600">O'chirish</button>`)).join('')}</ul>
      <p class="mt-6 flex justify-between font-semibold"><span>Jami</span><span id="cartTotal">${formatPrice(total)}</span></p>
      <p class="mt-2 text-xs text-neutral-600">${total > 500000 ? 'Yetkazib berish bepul.' : '500 000 so\'mdan yuqori buyurtmalarga yetkazib berish bepul.'}</p>
      <button disabled class="mt-6 w-full bg-neutral-300 text-neutral-600 py-4 text-[11px] tracking-[0.2em] uppercase cursor-not-allowed">Onlayn buyurtma tez orada</button>`;
  }],

  track: ['Buyurtmani kuzatish', () => empty('Buyurtmani onlayn kuzatish tez orada ishga tushadi.')],
  app: ['NB ilovasi', () => empty('NB mobil ilovasi tez orada chiqadi.')],
  help: ['Yordam', () => `
    <dl class="space-y-6 text-sm">
      <div><dt class="font-semibold">Yetkazib berish</dt><dd class="mt-1 text-neutral-600">500 000 so'mdan yuqori buyurtmalarga bepul.</dd></div>
      <div><dt class="font-semibold">Qaytarish</dt><dd class="mt-1 text-neutral-600">Mahsulotni 15 kun ichida qaytarish mumkin.</dd></div>
      <div><dt class="font-semibold">Aloqa</dt><dd class="mt-1 text-neutral-600">Aloqa ma'lumotlari tez orada qo'shiladi.</dd></div>
    </dl>`]
};

function renderPanel() {
  const [title, body] = panels[currentPanel];
  document.getElementById('panelTitle').textContent = title;
  panelBody.innerHTML = body();
  if (currentPanel === 'search') renderSearch('');
  const name = document.getElementById('userName');
  if (name) name.textContent = state.user; // textContent: user input is never parsed as HTML
}

function openPanel(name) {
  currentPanel = name;
  renderPanel();
  if (!panel.open) panel.showModal();
}

// Ignore case and every apostrophe variant (o' / o‘ / oʻ / o`)
const normalize = (s) => s.toLowerCase().replace(/['‘’ʻʼ`]/g, '').trim();

function renderSearch(query) {
  const q = normalize(query);
  const found = products.filter((p) => normalize(`${p.name} ${p.category}`).includes(q));
  document.getElementById('searchResults').innerHTML = found.length
    ? `<ul>${found.map((p) => row(p, addControl)).join('')}</ul>`
    : empty('Hech narsa topilmadi.');
}

function updateUser() {
  save('nb-user', state.user);
  document.querySelectorAll('[data-user]').forEach((el) => { el.textContent = state.user || 'Kirish'; });
}

document.addEventListener('click', (e) => {
  const opener = e.target.closest('[data-panel]');
  if (opener) {
    e.preventDefault();
    openPanel(opener.dataset.panel);
    return;
  }
  const link = e.target.closest('[data-cat]'); // the href="#best" does the scrolling
  if (link) {
    state.category = link.dataset.cat;
    renderProducts();
  }
});

document.getElementById('panelClose').addEventListener('click', () => panel.close());
panel.addEventListener('click', (e) => {
  if (e.target === panel) { panel.close(); return; } // backdrop
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const id = Number(btn.closest('[data-id]')?.dataset.id);
  const act = btn.dataset.act;

  if (act === 'add') {
    addToCart(id);
    btn.textContent = 'Qo\'shildi ✓';
    return;
  }
  if (act === 'inc') addToCart(id);
  if (act === 'dec') addToCart(id, -1);
  if (act === 'remove') { state.cart.delete(id); updateCart(); }
  if (act === 'unwish') { state.wishlist.delete(id); updateWish(); renderProducts(); }
  if (act === 'logout') { state.user = null; updateUser(); }
  renderPanel();
});
panel.addEventListener('input', (e) => {
  if (e.target.id === 'searchInput') renderSearch(e.target.value);
});
panel.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = new FormData(e.target).get('name').trim();
  if (!name) return;
  state.user = name;
  updateUser();
  renderPanel();
});

/* ---------- Newsletter ---------- */
document.getElementById('subscribeForm').addEventListener('submit', (e) => {
  e.preventDefault();
  e.target.reset();
  toast('Obunangiz uchun rahmat!');
});

/* ---------- Init ---------- */
renderProducts();
updateCart();
updateWish();
updateUser();
document.querySelectorAll('[data-reveal], .reveal').forEach((el) => {
  el.classList.add('reveal');
  io.observe(el);
});
