// ─── CART ─────────────────────────────────────────────────

const CART_KEY = 'kleemarkt_cart';

// ─── GET CART ─────────────────────────────────────────────
export function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

// ─── SAVE CART ────────────────────────────────────────────
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateBadge();
}

// ─── CLEAR CART ───────────────────────────────────────────
export function clearCart() {
  localStorage.removeItem(CART_KEY);
  updateBadge();
  renderCartSidebar();
}

// ─── ADD TO CART ──────────────────────────────────────────
export function addToCart(product, quantity = 1) {
  const cart = getCart();
  const existing = cart.find(item => item.id === product.id);

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({
      id:       product.id,
      name:     product.title,
      price:    product.sale_price || product.price,
      image:    product.image,
      quantity: quantity,
    });
  }

  saveCart(cart);
}

// ─── UPDATE QUANTITY ──────────────────────────────────────
export function updateQuantity(id, delta) {
  const cart = getCart();
  const item = cart.find(item => item.id === id);
  if (!item) return;

  item.quantity += delta;

  if (item.quantity <= 0) {
    removeFromCart(id);
    return;
  }

  saveCart(cart);
  renderCartSidebar();
}

// ─── REMOVE FROM CART ─────────────────────────────────────
export function removeFromCart(id) {
  const cart = getCart().filter(item => item.id !== id);
  saveCart(cart);
  renderCartSidebar();
}

// ─── GET CART COUNT ───────────────────────────────────────
export function getCartCount() {
  return getCart().reduce((total, item) => total + item.quantity, 0);
}

// ─── GET CART TOTAL ───────────────────────────────────────
export function getCartTotal() {
  return getCart().reduce((total, item) => total + item.price * item.quantity, 0);
}

// ─── UPDATE BADGE ─────────────────────────────────────────
export function updateBadge() {
  const badge = document.getElementById('cartBadge');
  if (!badge) return;
  const count = getCartCount();
  badge.textContent = count;
  badge.classList.toggle('visible', count > 0);
}

// ─── OPEN SIDEBAR ─────────────────────────────────────────
export function openCartSidebar() {
  const scrollY = window.scrollY;
  document.body.style.top = `-${scrollY}px`;
  document.body.classList.add('no-scroll');

  document.getElementById('cartSidebar').classList.add('open');
  document.getElementById('sidebarOverlay').classList.add('visible');
  renderCartSidebar();
}

// ─── CLOSE SIDEBAR ────────────────────────────────────────
export function closeCartSidebar() {
  const scrollY = Math.abs(parseInt(document.body.style.top || '0'));
  document.body.classList.remove('no-scroll');
  document.body.style.top = '';
  window.scrollTo(0, scrollY);

  document.getElementById('cartSidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('visible');
}

// ─── BUILD EMPTY STATE ────────────────────────────────────
function buildEmptyState() {
  const wrapper = document.createElement('div');
  wrapper.classList.add('cart-empty');

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '48');
  svg.setAttribute('height', '48');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.5');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');

  const c1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  c1.setAttribute('cx', '9');
  c1.setAttribute('cy', '21');
  c1.setAttribute('r', '1');

  const c2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  c2.setAttribute('cx', '20');
  c2.setAttribute('cy', '21');
  c2.setAttribute('r', '1');

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6');

  svg.appendChild(c1);
  svg.appendChild(c2);
  svg.appendChild(path);

  const text = document.createElement('p');
  text.textContent = 'Your cart is empty';

  wrapper.appendChild(svg);
  wrapper.appendChild(text);

  return wrapper;
}

// ─── BUILD CART ITEM ──────────────────────────────────────
function buildCartItem(item) {
  const article = document.createElement('article');
  article.classList.add('cart-item');
  article.dataset.id = item.id;

  const imageWrap = document.createElement('div');
  imageWrap.classList.add('cart-item__image-wrap');

  if (item.image) {
    const img = document.createElement('img');
    img.classList.add('cart-item__image');
    img.src = item.image;
    img.alt = item.name;
    imageWrap.appendChild(img);
  } else {
    const placeholder = document.createElement('div');
    placeholder.classList.add('cart-item__image-placeholder');
    imageWrap.appendChild(placeholder);
  }

  const details = document.createElement('div');
  details.classList.add('cart-item__details');

  const name = document.createElement('p');
  name.classList.add('cart-item__name');
  name.textContent = item.name;

  const price = document.createElement('p');
  price.classList.add('cart-item__price');
  price.textContent = `€${item.price.toFixed(2)}`;

  const controls = document.createElement('div');
  controls.classList.add('cart-item__controls');

  const minusBtn = document.createElement('button');
  minusBtn.classList.add('cart-item__qty-btn', 'cart-item__qty-btn--remove');
  minusBtn.setAttribute('aria-label', 'Decrease');
  minusBtn.textContent = '−';
  minusBtn.addEventListener('click', () => updateQuantity(item.id, -1));

  const qtySpan = document.createElement('span');
  qtySpan.classList.add('cart-item__qty');
  qtySpan.textContent = item.quantity;

  const plusBtn = document.createElement('button');
  plusBtn.classList.add('cart-item__qty-btn');
  plusBtn.setAttribute('aria-label', 'Increase');
  plusBtn.textContent = '+';
  plusBtn.addEventListener('click', () => updateQuantity(item.id, 1));

  controls.appendChild(minusBtn);
  controls.appendChild(qtySpan);
  controls.appendChild(plusBtn);

  details.appendChild(name);
  details.appendChild(price);
  details.appendChild(controls);

  article.appendChild(imageWrap);
  article.appendChild(details);

  return article;
}

// ─── RENDER SIDEBAR ───────────────────────────────────────
export function renderCartSidebar() {
  const cart = getCart();
  const itemsEl = document.getElementById('cartItems');
  const subtotalEl = document.getElementById('cartSubtotal');
  const footerEl = document.getElementById('cartFooter');

  itemsEl.replaceChildren();
  subtotalEl.textContent = `€${getCartTotal().toFixed(2)}`;

  if (cart.length === 0) {
    footerEl.style.display = 'none';
    itemsEl.appendChild(buildEmptyState());
    return;
  }

  footerEl.style.display = 'flex';

  cart.forEach(item => {
    itemsEl.appendChild(buildCartItem(item));
  });
}

// ─── INIT CART ────────────────────────────────────────────
export function initCart() {
  document.getElementById('cartBtn').addEventListener('click', openCartSidebar);
  document.getElementById('sidebarClose').addEventListener('click', closeCartSidebar);
  document.getElementById('sidebarOverlay').addEventListener('click', closeCartSidebar);
  updateBadge();
} 