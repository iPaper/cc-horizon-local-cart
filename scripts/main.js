// ─── HORIZON INIT ─────────────────────────────────────────
import { initFeed, getProductBySku } from './feed.js';
import { initModal, openModal } from './modal.js';
import { initCart, updateBadge } from './cart.js';
import { initCheckout } from './checkout.js';

function whenHorizonReady(horizonEl) {
  if (horizonEl.getAttribute('ready') === 'true') {
    return Promise.resolve(true);
  } 
  return new Promise((resolve) => {
    horizonEl.addEventListener('ready', () => resolve(true), { once: true });
  });
}

async function init() {
  initModal();
  initCart();
  updateBadge();
  await initCheckout();
  await initFeed();

  const horizonElement = document.getElementById('horizon');

  whenHorizonReady(horizonElement).then(async () => {

    const api = await horizonElement.getApi();

    api.content.subscribe((contentEvent) => {
      const { action, source, value } = contentEvent;

      if (action !== 'click' || source !== 'cta' || value.$type !== 'offer') return;

      const skus = value.products.map(p => p.sku);

      const enrichedProducts = skus
        .map(sku => getProductBySku(sku))
        .filter(Boolean);

      const offer = {
        contentGuid: value.contentGuid,
        header:      value.header,
        summary:     value.summary,
        products:    enrichedProducts,
      };

  
      openModal(offer);
    });
  });
}

init();