// ─── TOAST ────────────────────────────────────────────────

let toastContainer = null;

function getContainer() {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.classList.add('toast-container');
    document.body.appendChild(toastContainer);
  }
  return toastContainer;
}
 
function removeToast(toastEl) {
  toastEl.classList.add('toast--leaving');
  toastEl.addEventListener('animationend', () => {
    toastEl.remove();
  }, { once: true });
}

function removeAllToasts() {
  const container = getContainer();
  const toasts = [...container.querySelectorAll('.toast')];
  toasts.forEach(toast => removeToast(toast));
}

export function showToast(product, quantity, onCartClick) {
  const container = getContainer();

  const toast = document.createElement('div');
  toast.classList.add('toast');

  // ── Image
  const imageWrap = document.createElement('div');
  imageWrap.classList.add('toast__image-wrap');

  if (product.image) {
    const img = document.createElement('img');
    img.classList.add('toast__image');
    img.src = product.image;
    img.alt = product.title || product.name;
    imageWrap.appendChild(img);
  }

  // ── Content
  const content = document.createElement('div');
  content.classList.add('toast__content');

  const title = document.createElement('span');
  title.classList.add('toast__title');
  title.textContent = product.title || product.name;

  const price = product.sale_price || product.price;

  const meta = document.createElement('span');
  meta.classList.add('toast__meta');
  meta.textContent = `${quantity} × €${price.toFixed(2)}`;

  const link = document.createElement('button');
  link.classList.add('toast__link');
  link.textContent = 'View cart →';
  link.addEventListener('click', () => {
    removeAllToasts();
    onCartClick();
  });

  content.appendChild(title);
  content.appendChild(meta);
  content.appendChild(link);

  // ── Close button
  const closeBtn = document.createElement('button');
  closeBtn.classList.add('toast__close');
  closeBtn.setAttribute('aria-label', 'Dismiss');

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '14');
  svg.setAttribute('height', '14');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');

  const l1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  l1.setAttribute('x1', '18'); l1.setAttribute('y1', '6');
  l1.setAttribute('x2', '6');  l1.setAttribute('y2', '18');

  const l2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  l2.setAttribute('x1', '6');  l2.setAttribute('y1', '6');
  l2.setAttribute('x2', '18'); l2.setAttribute('y2', '18');

  svg.appendChild(l1);
  svg.appendChild(l2);
  closeBtn.appendChild(svg);
  closeBtn.addEventListener('click', () => removeToast(toast));

  toast.appendChild(imageWrap);
  toast.appendChild(content);
  toast.appendChild(closeBtn);

  container.appendChild(toast);

  // Auto remove after 5 seconds
  setTimeout(() => {
    // Check it hasn't already been removed
    if (toast.isConnected) {
      removeToast(toast);
    }
  }, 5000);
}