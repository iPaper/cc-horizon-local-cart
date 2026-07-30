// ─── CHECKOUT ─────────────────────────────────────────────
import { getCart, getCartTotal, closeCartSidebar, clearCart } from './cart.js';

let countries = [];
let representatives = [];
let activeRep = null;

const DUMMY_EMAIL = 'dummy@example.com';

// ─── LOAD DATA ────────────────────────────────────────────
async function loadData() {
  const [repsRes, countriesRes] = await Promise.all([
    fetch('./data/representatives.json'),
    fetch('./data/countries.json'),
  ]);
  representatives = await repsRes.json();
  countries = await countriesRes.json();
}

// ─── READ QUERYSTRING REP ─────────────────────────────────
function resolveRepFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const repId = params.get('rep-id');
  if (!repId) return;

  const found = representatives.find(r => r.repId === repId);
  if (!found) {
    window.location.replace(window.location.pathname);
    return;
  }
  activeRep = found;
}

// ─── REP BANNER ───────────────────────────────────────────
function buildRepBanner() {
  if (!activeRep) return;

  const banner = document.getElementById('repBanner');
  const img = document.getElementById('repBannerImage');
  const imgWrap = document.getElementById('repBannerImageWrap');
  const text = document.getElementById('repBannerText');
  const mainContent = document.getElementById('mainContent');

  const firstName = activeRep.name.split(' ')[0];

  img.src = `media/${activeRep.image}`;
  img.alt = activeRep.name;
  img.onerror = () => {
    imgWrap.style.display = 'none';
  };

  text.textContent = 'You are shopping with ';
  const bold = document.createElement('strong');
  bold.textContent = firstName;
  text.appendChild(bold);

  banner.classList.add('visible');
  banner.style.display = '';
  mainContent?.classList.add('main-content--with-banner');

  let lastScrollY = window.scrollY;
  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;

        if (currentScrollY < lastScrollY || currentScrollY < 10) {
          banner.classList.remove('hidden');
        } else {
          banner.classList.add('hidden');
        }

        lastScrollY = currentScrollY;
        ticking = false;
      });
      ticking = true;
    }
  });
}

// ─── ORDER MESSAGE HELPERS ────────────────────────────────
function buildWhatsAppMessage() {
  const cart = getCart();
  const total = getCartTotal();
  const url = window.location.href;

  const lines = cart.map(item => {
    const itemTotal = (item.price * item.quantity).toFixed(2);
    return `• ${item.name} €${item.price.toFixed(2)} x ${item.quantity} = €${itemTotal}`;
  });

  return [
    `This is my order from ${url}`,
    '',
    ...lines,
    '',
    `Total: €${total.toFixed(2)}`,
  ].join('\n');
}

function buildEmailBody(formData) {
  const cart = getCart();
  const total = getCartTotal();
  const url = window.location.href;

  const itemLines = cart.map(item => {
    const itemTotal = (item.price * item.quantity).toFixed(2);
    return `• ${item.name} — €${item.price.toFixed(2)} x ${item.quantity} = €${itemTotal}`;
  });

  return [
    'Kleemarkt Demo Order',
    '',
    'Customer details',
    `Full Name: ${formData.fullName}`,
    `Mobile Phone: ${formData.mobilePhone}`,
    `City: ${formData.city}`,
    `Delivery Address: ${formData.deliveryAddress}`,
    `Delivery Time: ${formData.deliveryTime}`,
    `Payment Method: ${formData.paymentMethod}`,
    formData.notes ? `Notes: ${formData.notes}` : null,
    '',
    'Order link',
    url,
    '',
    'Items',
    ...itemLines,
    '',
    `Total: €${total.toFixed(2)}`,
  ].filter(Boolean).join('\n');
}

// ─── SEND ORDER ───────────────────────────────────────────
function sendOrder(phone) {
  const message = buildWhatsAppMessage();
  const encoded = encodeURIComponent(message);
  const url = `https://wa.me/${phone}?text=${encoded}`;
  window.open(url, '_blank');
  closeCheckoutModal();
  clearCartAfterOrder();
}

function shareOrderViaWhatsApp() {
  const message = buildWhatsAppMessage();
  const encoded = encodeURIComponent(message);
  const url = `https://wa.me/?text=${encoded}`;
  window.open(url, '_blank');
  closeCheckoutModal();
  clearCartAfterOrder();
}

function sendEmailOrder(formData) {
  const subject = encodeURIComponent('Kleemarkt Demo Order');
  const body = encodeURIComponent(buildEmailBody(formData));
  window.location.href = `mailto:${DUMMY_EMAIL}?subject=${subject}&body=${body}`;
  closeCheckoutModal();
  clearCartAfterOrder();
}

// ─── CLEAR CART ───────────────────────────────────────────
function clearCartAfterOrder() {
  clearCart();
}

// ─── OPEN / CLOSE ─────────────────────────────────────────
export function openCheckoutModal() {
  closeCartSidebar();

  const scrollY = window.scrollY;
  document.body.style.top = `-${scrollY}px`;
  document.body.classList.add('no-scroll');

  if (activeRep) {
    showRepDirectView();
  } else {
    showOptionsView();
  }

  document.getElementById('checkoutModal').classList.add('modal--visible');
}

export function closeCheckoutModal() {
  const scrollY = Math.abs(parseInt(document.body.style.top || '0'));
  document.body.classList.remove('no-scroll');
  document.body.style.top = '';
  window.scrollTo(0, scrollY);
  document.getElementById('checkoutModal').classList.remove('modal--visible');
}

// ─── TERMS MODAL ──────────────────────────────────────────
function openTermsModal() {
  document.getElementById('termsModal').classList.add('modal--visible');
}

function closeTermsModal() {
  document.getElementById('termsModal').classList.remove('modal--visible');
}

// ─── VIEWS ────────────────────────────────────────────────
function hideAllViews() {
  document.getElementById('checkoutViewOptions').style.display = 'none';
  document.getElementById('checkoutViewReps').style.display = 'none';
  document.getElementById('checkoutViewManual').style.display = 'none';
  document.getElementById('checkoutViewRepDirect').style.display = 'none';
  document.getElementById('checkoutViewEmail').style.display = 'none';
}

function showOptionsView() {
  hideAllViews();
  document.getElementById('checkoutTitle').textContent = 'Checkout';
  document.getElementById('checkoutViewOptions').style.display = 'block';
}

function showRepsView() {
  hideAllViews();
  document.getElementById('checkoutTitle').textContent = 'Select a Representative';
  document.getElementById('checkoutViewReps').style.display = 'block';
}

function showManualView() {
  hideAllViews();
  document.getElementById('checkoutTitle').textContent = 'Enter Phone Number';
  document.getElementById('checkoutViewManual').style.display = 'block';
}

function showRepDirectView() {
  hideAllViews();
  document.getElementById('checkoutTitle').textContent = 'Checkout';
  document.getElementById('checkoutViewRepDirect').style.display = 'block';
  buildRepDirectView(activeRep.name.split(' ')[0]);
}

function showEmailView() {
  hideAllViews();
  document.getElementById('checkoutTitle').textContent = 'Send via Email';
  document.getElementById('checkoutViewEmail').style.display = 'block';
}

// ─── BUILD OPTIONS VIEW ───────────────────────────────────
function buildOptionsView() {
  const container = document.getElementById('checkoutViewOptions');
  container.replaceChildren();

  const grid = document.createElement('div');
  grid.classList.add('checkout-options');

  const repCard = buildOptionCard(
    'Select a Representative',
    'Choose from our team to send your order',
    `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>`,
    () => showRepsView()
  );

  const manualCard = buildOptionCard(
    'Enter Number Manually',
    'Type in a phone number to send your order',
    `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.4 2 2 0 0 1 3.6 1.22h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.77a16 16 0 0 0 6.29 6.29l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>`,
    () => showManualView()
  );

  const shareCard = buildOptionCard(
    'Share via WhatsApp',
    'Open WhatsApp and choose the conversation there',
    `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M21 11.5a8.38 8.38 0 0 1-1.9 5.4A8.5 8.5 0 0 1 12.5 20a8.38 8.38 0 0 1-5.4-1.9L3 19l1-4.1A8.38 8.38 0 0 1 2 9.5 8.5 8.5 0 0 1 10.5 1a8.38 8.38 0 0 1 5.4 1.9A8.5 8.5 0 0 1 21 11.5z"/>
    </svg>`,
    () => shareOrderViaWhatsApp()
  );
  
  const emailCard = buildOptionCard(
    'Send via Email',
    'Fill in your delivery details and open a prefilled email',
    `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2"/>
      <path d="m22 7-10 7L2 7"/>
    </svg>`,
    () => showEmailView()
  );
  
  grid.appendChild(repCard);
  grid.appendChild(manualCard);
  grid.appendChild(shareCard);
  grid.appendChild(emailCard);

  container.appendChild(grid);
}

function buildOptionCard(title, subtitle, svgStr, onClick) {
  const card = document.createElement('button');
  card.classList.add('checkout-option-card');
  card.addEventListener('click', onClick);

  const icon = document.createElement('div');
  icon.classList.add('checkout-option-card__icon');
  icon.innerHTML = svgStr;

  const textWrap = document.createElement('div');
  textWrap.classList.add('checkout-option-card__text');

  const h3 = document.createElement('h3');
  h3.textContent = title;

  const p = document.createElement('p');
  p.textContent = subtitle;

  textWrap.appendChild(h3);
  textWrap.appendChild(p);
  card.appendChild(icon);
  card.appendChild(textWrap);
  return card;
}

// ─── BUILD REPS VIEW ──────────────────────────────────────
function buildRepsView() {
  const container = document.getElementById('checkoutViewReps');
  container.replaceChildren();
  container.appendChild(buildBackButton(() => showOptionsView()));

  const grid = document.createElement('div');
  grid.classList.add('checkout-reps-grid');

  representatives.forEach(rep => {
    const card = document.createElement('button');
    card.classList.add('rep-card');
    card.addEventListener('click', () => sendOrder(rep.phone));

    const imgWrap = document.createElement('div');
    imgWrap.classList.add('rep-card__image-wrap');

    const img = document.createElement('img');
    img.classList.add('rep-card__image');
    img.src = `media/${rep.image}`;
    img.alt = rep.name;
    img.onerror = () => {
      imgWrap.classList.add('rep-card__image-wrap--placeholder');
      img.style.display = 'none';
    };

    imgWrap.appendChild(img);

    const name = document.createElement('p');
    name.classList.add('rep-card__name');
    name.textContent = rep.name;

    card.appendChild(imgWrap);
    card.appendChild(name);
    grid.appendChild(card);
  });

  container.appendChild(grid);
}

// ─── BUILD REP DIRECT VIEW ────────────────────────────────
function buildRepDirectView(firstName) {
  const container = document.getElementById('checkoutViewRepDirect');
  container.replaceChildren();

  const wrap = document.createElement('div');
  wrap.classList.add('checkout-rep-direct');

  const imgWrap = document.createElement('div');
  imgWrap.classList.add('rep-card__image-wrap', 'checkout-rep-direct__image');

  const img = document.createElement('img');
  img.classList.add('rep-card__image');
  img.src = `media/${activeRep.image}`;
  img.alt = activeRep.name;
  img.onerror = () => {
    imgWrap.classList.add('rep-card__image-wrap--placeholder');
    img.style.display = 'none';
  };

  imgWrap.appendChild(img);

  const name = document.createElement('p');
  name.classList.add('checkout-rep-direct__name');
  name.textContent = activeRep.name;

  const btn = document.createElement('button');
  btn.classList.add('modal__add-to-cart');
  btn.textContent = `Send order to ${firstName}`;
  btn.addEventListener('click', () => sendOrder(activeRep.phone));

  wrap.appendChild(imgWrap);
  wrap.appendChild(name);
  wrap.appendChild(btn);
  container.appendChild(wrap);
}

// ─── BUILD MANUAL VIEW ────────────────────────────────────
function buildManualView() {
  const container = document.getElementById('checkoutViewManual');
  container.replaceChildren();
  container.appendChild(buildBackButton(() => showOptionsView()));

  const form = document.createElement('div');
  form.classList.add('checkout-manual-form');

  const selectWrap = document.createElement('div');
  selectWrap.classList.add('checkout-manual-form__country');

  const countryLabel = document.createElement('label');
  countryLabel.textContent = 'Country Code';
  countryLabel.setAttribute('for', 'countrySelect');

  const select = document.createElement('select');
  select.classList.add('modal__product-select');
  select.id = 'countrySelect';

  countries.forEach(country => {
    const option = document.createElement('option');
    option.value = country.dial.replace(/\D/g, '');
    option.textContent = `${country.name} (${country.dial})`;
    if (country.code === 'DE') option.selected = true;
    select.appendChild(option);
  });

  selectWrap.appendChild(countryLabel);
  selectWrap.appendChild(select);

  const inputWrap = document.createElement('div');
  inputWrap.classList.add('checkout-manual-form__number');

  const numberLabel = document.createElement('label');
  numberLabel.textContent = 'Phone Number';
  numberLabel.setAttribute('for', 'phoneInput');

  const input = document.createElement('input');
  input.classList.add('checkout-phone-input');
  input.id = 'phoneInput';
  input.type = 'tel';
  input.placeholder = 'e.g. 1701234567';

  inputWrap.appendChild(numberLabel);
  inputWrap.appendChild(input);

  const sendBtn = document.createElement('button');
  sendBtn.classList.add('modal__add-to-cart');
  sendBtn.textContent = 'Send Order via WhatsApp';
  sendBtn.addEventListener('click', () => {
    const dialCode = select.value;
    const number = input.value.trim().replace(/\D/g, '');
    if (!number) {
      input.classList.add('checkout-phone-input--error');
      return;
    }
    input.classList.remove('checkout-phone-input--error');
    sendOrder(`${dialCode}${number}`);
  });

  form.appendChild(selectWrap);
  form.appendChild(inputWrap);
  form.appendChild(sendBtn);
  container.appendChild(form);
}

// ─── BUILD EMAIL VIEW ─────────────────────────────────────
function buildEmailView() {
  const container = document.getElementById('checkoutViewEmail');
  container.replaceChildren();
  container.appendChild(buildBackButton(() => showOptionsView()));

  const form = document.createElement('div');
  form.classList.add('checkout-email-form');

  const helper = document.createElement('p');
  helper.classList.add('checkout-email-form__helper');
  helper.textContent = 'Fill in your delivery details below. This will open a prefilled email to a dummy email address.';
  form.appendChild(helper);

  const row1 = document.createElement('div');
  row1.classList.add('checkout-email-form__row');

  const fullNameGroup = buildEmailInputGroup('Full Name', 'emailFullName', 'text', 'John Doe');
  const mobileGroup = buildEmailInputGroup('Mobile Phone', 'emailMobilePhone', 'tel', 'e.g. 1701234567');
  row1.appendChild(fullNameGroup);
  row1.appendChild(mobileGroup);

  const row2 = document.createElement('div');
  row2.classList.add('checkout-email-form__row');

  const cityGroup = buildEmailInputGroup('City', 'emailCity', 'text', 'Berlin');
  const addressGroup = buildEmailInputGroup('Delivery Address', 'emailDeliveryAddress', 'text', 'Example Street 12');
  row2.appendChild(cityGroup);
  row2.appendChild(addressGroup);

  const deliveryTimeGroup = document.createElement('div');
  deliveryTimeGroup.classList.add('checkout-email-form__group');

  const deliveryTimeLabel = document.createElement('label');
  deliveryTimeLabel.setAttribute('for', 'emailDeliveryTime');
  deliveryTimeLabel.textContent = 'Choose Delivery Time';

  const deliveryTimeSelect = document.createElement('select');
  deliveryTimeSelect.classList.add('checkout-email-form__select');
  deliveryTimeSelect.id = 'emailDeliveryTime';

  [
    '09.00 – 11.00',
    '11.00 – 13.00',
    '13.00 – 16.00',
  ].forEach(value => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    deliveryTimeSelect.appendChild(option);
  });

  deliveryTimeGroup.appendChild(deliveryTimeLabel);
  deliveryTimeGroup.appendChild(deliveryTimeSelect);

  const paymentGroup = document.createElement('div');
  paymentGroup.classList.add('checkout-email-form__group');

  const paymentLabel = document.createElement('label');
  paymentLabel.textContent = 'Pay with cash or POS';

  const radios = document.createElement('div');
  radios.classList.add('checkout-email-form__radios');

  const cashLabel = document.createElement('label');
  cashLabel.classList.add('checkout-email-form__radio');
  const cashInput = document.createElement('input');
  cashInput.type = 'radio';
  cashInput.name = 'emailPaymentMethod';
  cashInput.value = 'Cash';
  cashInput.checked = true;
  cashLabel.appendChild(cashInput);
  cashLabel.appendChild(document.createTextNode('Cash'));

  const posLabel = document.createElement('label');
  posLabel.classList.add('checkout-email-form__radio');
  const posInput = document.createElement('input');
  posInput.type = 'radio';
  posInput.name = 'emailPaymentMethod';
  posInput.value = 'POS';
  posLabel.appendChild(posInput);
  posLabel.appendChild(document.createTextNode('POS'));

  radios.appendChild(cashLabel);
  radios.appendChild(posLabel);

  paymentGroup.appendChild(paymentLabel);
  paymentGroup.appendChild(radios);

  const notesGroup = document.createElement('div');
  notesGroup.classList.add('checkout-email-form__group');

  const notesLabel = document.createElement('label');
  notesLabel.setAttribute('for', 'emailNotes');
  notesLabel.textContent = 'Notes (Optional)';

  const notesTextarea = document.createElement('textarea');
  notesTextarea.classList.add('checkout-email-form__textarea');
  notesTextarea.id = 'emailNotes';
  notesTextarea.placeholder = 'Any additional delivery notes';

  notesGroup.appendChild(notesLabel);
  notesGroup.appendChild(notesTextarea);

  const termsWrap = document.createElement('div');
  termsWrap.classList.add('checkout-email-form__terms');

  const termsCheckbox = document.createElement('input');
  termsCheckbox.type = 'checkbox';
  termsCheckbox.id = 'emailTerms';

  const termsLabel = document.createElement('label');
  termsLabel.setAttribute('for', 'emailTerms');

  const termsTextBefore = document.createTextNode('I agree to the ');
  const termsLink = document.createElement('button');
  termsLink.type = 'button';
  termsLink.classList.add('checkout-email-form__terms-link');
  termsLink.textContent = 'Terms and Conditions';
  termsLink.addEventListener('click', openTermsModal);

  termsLabel.appendChild(termsTextBefore);
  termsLabel.appendChild(termsLink);

  termsWrap.appendChild(termsCheckbox);
  termsWrap.appendChild(termsLabel);

  const sendBtn = document.createElement('button');
  sendBtn.classList.add('modal__add-to-cart');
  sendBtn.textContent = 'Send Order via Email';
  sendBtn.addEventListener('click', () => {
    const requiredIds = [
      'emailFullName',
      'emailMobilePhone',
      'emailCity',
      'emailDeliveryAddress',
      'emailDeliveryTime',
    ];

    let isValid = true;

    requiredIds.forEach(id => {
      const field = document.getElementById(id);
      const value = field.value.trim();
      field.classList.remove(
        'checkout-email-form__input--error',
        'checkout-email-form__select--error',
        'checkout-email-form__textarea--error'
      );

      if (!value) {
        isValid = false;
        if (field.tagName === 'SELECT') {
          field.classList.add('checkout-email-form__select--error');
        } else if (field.tagName === 'TEXTAREA') {
          field.classList.add('checkout-email-form__textarea--error');
        } else {
          field.classList.add('checkout-email-form__input--error');
        }
      }
    });

    if (!termsCheckbox.checked) {
      isValid = false;
    }

    if (!isValid) return;

    const paymentMethod = document.querySelector('input[name="emailPaymentMethod"]:checked')?.value || 'Cash';

    sendEmailOrder({
      fullName: document.getElementById('emailFullName').value.trim(),
      mobilePhone: document.getElementById('emailMobilePhone').value.trim(),
      city: document.getElementById('emailCity').value.trim(),
      deliveryAddress: document.getElementById('emailDeliveryAddress').value.trim(),
      deliveryTime: document.getElementById('emailDeliveryTime').value.trim(),
      paymentMethod,
      notes: document.getElementById('emailNotes').value.trim(),
    });
  });

  form.appendChild(row1);
  form.appendChild(row2);
  form.appendChild(deliveryTimeGroup);
  form.appendChild(paymentGroup);
  form.appendChild(notesGroup);
  form.appendChild(termsWrap);
  form.appendChild(sendBtn);

  container.appendChild(form);
}

function buildEmailInputGroup(labelText, id, type, placeholder = '') {
  const group = document.createElement('div');
  group.classList.add('checkout-email-form__group');

  const label = document.createElement('label');
  label.setAttribute('for', id);
  label.textContent = labelText;

  const input = document.createElement('input');
  input.classList.add('checkout-email-form__input');
  input.id = id;
  input.type = type;
  input.placeholder = placeholder;

  group.appendChild(label);
  group.appendChild(input);

  return group;
}

// ─── BACK BUTTON ──────────────────────────────────────────
function buildBackButton(onClick) {
  const btn = document.createElement('button');
  btn.classList.add('checkout-back-btn');
  btn.addEventListener('click', onClick);

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');

  const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
  polyline.setAttribute('points', '15 18 9 12 15 6');
  svg.appendChild(polyline);
  btn.appendChild(svg);

  const span = document.createElement('span');
  span.textContent = 'Back';
  btn.appendChild(span);

  return btn;
}

// ─── INIT ─────────────────────────────────────────────────
export async function initCheckout() {
  await loadData();
  resolveRepFromUrl();
  buildOptionsView();
  buildRepsView();
  buildManualView();
  buildEmailView();
  buildRepBanner();

  document.getElementById('checkoutModalClose').addEventListener('click', closeCheckoutModal);
  document.getElementById('termsModalClose').addEventListener('click', closeTermsModal);

  document.getElementById('checkoutModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeCheckoutModal();
  });

  document.getElementById('termsModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeTermsModal();
  });

  document.getElementById('checkoutBtn').addEventListener('click', openCheckoutModal);
}