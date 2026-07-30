// ─── MODAL ────────────────────────────────────────────────
import { addToCart, updateBadge } from './cart.js';

let currentOffer = null;
let currentProductIndex = 0;
let currentQuantity = 1;

// ─── OPEN MODAL ───────────────────────────────────────────
export function openModal(offer) {
  currentOffer = offer;
  currentProductIndex = 0;
  currentQuantity = 1;

  renderModal();

  const modal = document.getElementById('offerModal');
  modal.classList.add('modal--visible');
  document.body.classList.add('no-scroll');
}

// ─── CLOSE MODAL ──────────────────────────────────────────
export function closeModal() {
  const modal = document.getElementById('offerModal');
  modal.classList.remove('modal--visible');
  document.body.classList.remove('no-scroll');
  currentOffer = null;
  currentProductIndex = 0;
  currentQuantity = 1;
}

// ─── RENDER ───────────────────────────────────────────────
function renderModal() {
  const offer = currentOffer;
  const product = offer.products[currentProductIndex];

  // Full width title
  document.getElementById('modalOfferHeader').textContent = offer.header;

  // Summary / description
  document.getElementById('modalOfferSummary').textContent = offer.summary;

  // Product image
  const img = document.getElementById('modalProductImage');
  if (product.image) {
    img.src = product.image;
    img.alt = product.title;
    img.style.display = 'block';
  } else {
    img.style.display = 'none';
  }

  // Price — sale price big, original strikethrough
  const priceEl = document.getElementById('modalProductPrice');
  const salePriceEl = document.getElementById('modalProductSalePrice');

  if (product.sale_price && product.sale_price < product.price) {
    salePriceEl.textContent = `€${product.sale_price.toFixed(2)}`;
    priceEl.textContent = `€${product.price.toFixed(2)}`;
  } else {
    salePriceEl.textContent = `€${product.price.toFixed(2)}`;
    priceEl.textContent = '';
  }

  // Quantity
  document.getElementById('modalQuantity').textContent = currentQuantity;

  // Product selector dropdown (only if multiple products)
  renderProductDropdown();
}

// ─── PRODUCT DROPDOWN ─────────────────────────────────────
function renderProductDropdown() {
  const container = document.getElementById('modalProductTabs');
  const offer = currentOffer;

  if (offer.products.length <= 1) {
    container.style.display = 'none';
    return;
  }

  container.style.display = 'flex';
  container.innerHTML = `
    <label for="modalProductSelect">Select option</label>
    <select class="modal__product-select" id="modalProductSelect">
      ${offer.products.map((p, i) => `
        <option value="${i}" ${i === currentProductIndex ? 'selected' : ''}>
          ${p.title}
        </option>
      `).join('')}
    </select>
  `;

  document.getElementById('modalProductSelect').addEventListener('change', (e) => {
    currentProductIndex = parseInt(e.target.value);
    currentQuantity = 1;
    renderModal();
  });
}

// ─── QUANTITY CONTROLS ────────────────────────────────────
function setupQuantityControls() {
  document.getElementById('modalQtyMinus').addEventListener('click', () => {
    if (currentQuantity > 1) {
      currentQuantity--;
      document.getElementById('modalQuantity').textContent = currentQuantity;
    }
  });

  document.getElementById('modalQtyPlus').addEventListener('click', () => {
    currentQuantity++;
    document.getElementById('modalQuantity').textContent = currentQuantity;
  });
}

// ─── ADD TO CART BUTTON ───────────────────────────────────
function setupAddToCart() {
  document.getElementById('modalAddToCart').addEventListener('click', () => {
    const product = currentOffer.products[currentProductIndex];
    addToCart(product, currentQuantity);
    updateBadge();
    closeModal();
  });
}

// ─── CLOSE CONTROLS ───────────────────────────────────────
function setupCloseControls() {
  document.getElementById('modalClose').addEventListener('click', closeModal);

  document.getElementById('offerModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
  });
}

// ─── INIT ─────────────────────────────────────────────────
export function initModal() {
  setupQuantityControls();
  setupAddToCart();
  setupCloseControls();
}