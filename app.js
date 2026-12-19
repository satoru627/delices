'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const icon = name => `<svg aria-hidden="true" class="icon"><use href="#${name}"/></svg>`;
const money = amount => `${amount.toLocaleString('fr-FR')} FCFA`;
const { dishes, categories, braisage, whatsapp } = restaurant;
const sides = dishes.filter(d => d.category === 'side');
const products = [...dishes, ...braisage];
const byId = id => products.find(d => d.id === id);
const photo = d => `assets/${d.image || d.id}.webp`;
const modal = $('#modal');
const panel = $('#panel');
const mobileToggle = $('#nav-toggle');

function toggleNav(open) {
  mobileToggle.setAttribute('aria-expanded', String(open));
  mobileToggle.setAttribute('aria-label', open ? 'Fermer la navigation' : 'Ouvrir la navigation');
  mobileToggle.innerHTML = icon(open ? 'close' : 'hamburger');
  $('#nav').classList.toggle('expanded', open);
}
mobileToggle.onclick = event => {
  const open = mobileToggle.getAttribute('aria-expanded') !== 'true';
  toggleNav(open);
  if (open && !event.detail) $('#nav a').focus();
};
document.addEventListener('click', e => {
  // L’icône change dès l’appui. Le chemin de l’événement conserve le bouton d’origine.
  if (!e.composedPath().includes(mobileToggle) && $('#nav').classList.contains('expanded')) toggleNav(false);
});
window.matchMedia('(max-width:900px)').addEventListener('change', () => toggleNav(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#nav').classList.contains('expanded')) {
    toggleNav(false);
    mobileToggle.focus();
  }
});
const links = $$('#nav a');
function highlightSection() {
  $('.site-head').classList.toggle('solid', window.scrollY > 24);
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
  const active = atEnd ? links.at(-1) : links.findLast(a => $(a.hash).getBoundingClientRect().top < 150);
  for (const a of links) {
    if (a === active) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', highlightSection, { passive: true });
highlightSection();

const slides = $$('.slide');
const featured = $('#featured');
let slide = 0;
function changeSlide(delta) {
  slides[slide].classList.remove('current');
  slide = (slide + delta + slides.length) % slides.length;
  slides[slide].classList.add('current');
  featured.textContent = dishes[slide].name;
  $('#page').textContent = '0' + (slide + 1);
  $('.pages i').style.transform = `translateX(${100 * slide}%)`;
}
$('.prev').onclick = () => changeSlide(-1);
$('.next').onclick = () => changeSlide(1);
featured.onclick = () => openDish(dishes[slide]);

function show(html, variant = '') {
  modal.className = variant;
  panel.innerHTML = html;
  if (!modal.open) {
    // Garder le même état pendant la saisie et les changements de focus.
    modal.toggleAttribute('data-animate', !document.activeElement.matches(':focus-visible'));
    modal.showModal();
  } else {
    $('.dismiss').focus({ preventScroll: true });
  }
  modal.scrollTop = 0;
}
$('.dismiss').onclick = () => modal.close();
modal.addEventListener('click', e => {
  if (e.target === modal) {
    const rect = modal.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) modal.close();
  }
});

const filters = $('#filters');
filters.innerHTML = categories.map(([key, label, glyph]) =>
  `<button type="button" data-category="${key}" aria-pressed="${key === 'all'}">${icon(glyph)}${label}</button>`
).join('');
$('#dishes').innerHTML = dishes.map(d => `
  <button class="dish" data-dish="${d.id}" data-category="${d.category}" aria-haspopup="dialog">
    <span class="dish-image"><img src="${photo(d)}" loading="lazy" alt=""></span>
    <span class="dish-info"><strong>${d.name}</strong>
      <span class="description">${d.description}</span>
      <span class="price">${d.variants.length > 1 ? '<small>Dès</small> ' : ''}${money(d.variants[0][1])}
        <span class="add">${icon('plus')}</span>
      </span>
    </span>
  </button>`).join('');
for (const button of $$('button', filters)) {
  button.onclick = () => {
    const key = button.dataset.category;
    for (const b of filters.children) b.setAttribute('aria-pressed', String(b === button));
    for (const card of $$('.dish')) card.hidden = key !== 'all' && card.dataset.category !== key;
    if (filters.scrollWidth > filters.clientWidth) {
      filters.scrollLeft = button.offsetLeft - (filters.clientWidth - button.offsetWidth) / 2;
    }
  };
}
for (const card of $$('.dish')) card.onclick = () => openDish(byId(card.dataset.dish));

const storeKey = 'kevinne-cart-v1';
function validRow(row) {
  const product = byId(row?.id);
  return product && Number.isInteger(row.variant) && product.variants[row.variant]
    && Array.isArray(row.extras) && row.extras.every(id => sides.some(d => d.id === id))
    && Number.isInteger(row.qty) && row.qty > 0 && row.qty <= 99;
}
function readCart() {
  try {
    return JSON.parse(localStorage.getItem(storeKey) || '[]').filter(validRow);
  } catch { return []; }
}
const cart = readCart();
function refreshCart() {
  const n = cart.reduce((sum, row) => sum + row.qty, 0);
  $('#count').textContent = n;
  $('[data-open-cart]').setAttribute('aria-label', `Mon panier, ${n} article${n > 1 ? 's' : ''}`);
  try { localStorage.setItem(storeKey, JSON.stringify(cart)); } catch { /* Panier en mémoire. */ }
}
refreshCart();

function rowTotal({ id, qty, variant, extras }) {
  return qty * (byId(id).variants[variant][1] + extras.reduce((sum, key) => sum + byId(key).variants[0][1], 0));
}
const total = () => cart.reduce((sum, row) => sum + rowTotal(row), 0);
function addRow(row) {
  const same = cart.find(r => r.id === row.id && r.variant === row.variant
    && r.extras.join() === row.extras.join() && r.qty + row.qty <= 99);
  if (same) same.qty += row.qty;
  else cart.push(row);
  refreshCart();
  openCart();
}

function options(name, values) {
  return values.map((v, i) => `<label><input type="radio" name="${name}" value="${i}" ${i ? '' : 'checked'}><span>${v}</span></label>`).join('');
}
function stepper(qty = 1) {
  return `<div class="stepper">
    <button type="button" data-step="-1" aria-label="Réduire la quantité" ${qty === 1 ? 'disabled' : ''}>${icon('minus')}</button>
    <output aria-label="Quantité">${qty}</output>
    <button type="button" data-step="1" aria-label="Augmenter la quantité" ${qty >= 99 ? 'disabled' : ''}>${icon('plus')}</button>
  </div>`;
}

function setupProduct(form, list) {
  const holder = $('.add-row', form);
  holder.innerHTML = stepper() + '<button type="submit" class="btn primary"></button>';
  const quantity = $('output', form);
  const sizes = $('.sizes, #sizes', form);
  const product = () => list[Number(form.elements.product?.value ?? 0)];
  function loadSizes() {
    const variants = product().variants;
    sizes.hidden = variants.length < 2;
    $('.choices', sizes).innerHTML = options('size', variants.map(v => v[0]));
  }
  function selected() {
    return {
      id: product().id,
      qty: Number(quantity.value),
      variant: Number(form.elements.size.value),
      extras: $$('input[name="extra"]:checked', form).map(input => input.value)
    };
  }
  function update() {
    const row = selected();
    $('[data-step="-1"]', holder).disabled = row.qty === 1;
    $('[data-step="1"]', holder).disabled = row.qty === 99;
    $('button[type="submit"]', holder).textContent = 'Ajouter · ' + money(rowTotal(row));
    const price = $('.unit', form) || $('#grill-price', form);
    price.textContent = money(product().variants[row.variant][1]);
  }
  for (const b of $$('[data-step]', holder)) {
    b.onclick = () => {
      quantity.value = Number(quantity.value) + Number(b.dataset.step);
      update();
    };
  }
  form.onchange = e => {
    if (e.target.name === 'product') loadSizes();
    update();
  };
  form.onsubmit = e => {
    e.preventDefault();
    addRow(selected());
    quantity.value = 1;
    update();
  };
  loadSizes();
  update();
}
$('#products').innerHTML = options('product', braisage.map(d => d.name));
setupProduct($('#grill-form'), braisage);

function openDish(d) {
  const extras = d.category === 'side' ? '' : `
    <fieldset><legend>Accompagnements <small>par portion, au choix</small></legend>
    ${sides.map(side => `<label class="extra"><input name="extra" type="checkbox" value="${side.id}">
      <img alt="" src="${photo(side)}">${side.name}<span>+ ${money(side.variants[0][1])}</span></label>`).join('')}
    </fieldset>`;
  show(`<img class="modal-picture" src="${photo(d)}" alt="">
    <form class="form-body" id="dish-form">
      <div><h2 id="modal-title">${d.name}</h2><strong class="unit"></strong> <small>Prix indicatif</small></div>
      <p class="detail">${d.description}</p>
      <fieldset class="sizes"><legend>Portion</legend><div class="choices"></div></fieldset>
      ${extras}
      <div class="add-row"></div>
    </form>`, 'product');
  setupProduct($('#dish-form'), [d]);
}

function rowInfo(row) {
  const d = byId(row.id);
  const variant = d.variants[row.variant][0];
  return {
    title: d.category ? d.name : 'Braisage · ' + d.name,
    detail: [variant, ...row.extras.map(id => byId(id).name)].join(' + ')
  };
}
function openCart() {
  const content = cart.length ? `
    <div id="lines">${cart.map((row, index) => {
      const info = rowInfo(row);
      return `<div class="line" data-index="${index}">
        <img src="${photo(byId(row.id))}" alt="">
        <div><strong>${info.title}</strong><p>${info.detail}</p>${stepper(row.qty)}</div>
        <div><button class="remove" aria-label="Retirer ${info.title}">${icon('trash')}</button>
          <b>${money(rowTotal(row))}</b></div>
      </div>`;
    }).join('')}</div>
    <div class="totals"><span>Total indicatif</span><strong>${money(total())}</strong></div>
    <p class="hint">Hors frais de livraison éventuels. Prix à confirmer par le restaurant.</p>
    <button id="checkout" class="btn primary">Finaliser ma commande ${icon('right')}</button>`
    : `<div class="empty">${icon('bag')}<h3>Votre panier est vide</h3><p>Choisissez un plat ou réservez un braisage.</p></div>`;
  show(`<div class="form-body">
    <h2 id="modal-title">Mon panier</h2>${content}
    <a href="#menu" class="continue">${cart.length ? 'Continuer mes achats' : 'Découvrir le menu'}</a>
    <a href="#braisage" class="continue">Ajouter un braisage</a>
    </div>`, 'drawer');
  for (const link of $$('.continue', panel)) link.onclick = () => modal.close();
  if (!cart.length) return;
  $('#checkout').onclick = () => openRequest(false);
  $('#lines').onclick = e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const line = btn.closest('.line');
    const i = Number(line.dataset.index);
    if (btn.classList.contains('remove')) {
      cart.splice(i, 1);
      refreshCart();
      openCart();
      return;
    }
    const row = cart[i];
    row.qty += Number(btn.dataset.step);
    refreshCart();
    $('output', line).value = row.qty;
    $('[data-step="-1"]', line).disabled = row.qty <= 1;
    $('[data-step="1"]', line).disabled = row.qty >= 99;
    $('b', line).textContent = money(rowTotal(row));
    $('.totals strong').textContent = money(total());
  };
}
$('[data-open-cart]').onclick = openCart;
for (const btn of $$('[data-book]')) btn.onclick = () => openRequest(true);

// Tous les créneaux sont évalués à l’heure de Yaoundé, même pour un client à l’étranger.
const clock = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Africa/Douala', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
function nowInYaounde() {
  const {year, month, day, hour, minute} = Object.fromEntries(
    clock.formatToParts(new Date()).map(part => [part.type, part.value])
  );
  return { date: [year, month, day].join('-'), time: hour + ':' + minute };
}
const nextDay = date => new Date(Date.parse(date) + 86400000).toISOString().slice(0, 10);
function slots(date, delivery = false) {
  const now = nowInYaounde();
  if (!date || date < now.date) return [];
  const day = new Date(date).getUTCDay();
  const first = !delivery && day === 0 ? 9.5 : 9;
  const end = delivery ? (day === 5 || day === 6 ? 18.5 : 20) : 22;
  const result = [];
  for (let h = first; h < end; h += 0.5) {
    const time = String(Math.floor(h)).padStart(2, '0') + (h % 1 ? ':30' : ':00');
    if (date > now.date || time > now.time) result.push(time);
  }
  return result;
}

function openRequest(table) {
  const grill = !table && cart.some(row => !byId(row.id).category);
  const modes = table ? ['Réservation de table'] : grill ? ['Dépôt au restaurant'] : ['À emporter', 'Sur place', 'Livraison'];
  const title = table ? 'Réserver une table' : 'Ma commande';
  const formIntro = table ? 'Marché Rond-point Express, Biyem-Assi' :
    grill ? 'Choisissez votre heure de dépôt. Apportez vos produits au restaurant pour le braisage.' :
    'Choisissez comment recevoir votre commande.';
  show(`<form id="request" class="form-body">
    ${table ? '' : '<button type="button" class="back">← Mon panier</button>'}
    <h2 id="modal-title">${title}</h2>
    <p class="detail">${formIntro}</p>
    ${modes.length > 1 ? `<fieldset><legend>Service</legend><div class="choices">${options('mode', modes)}</div></fieldset>` : ''}
    <label class="field">Votre nom<input type="text" autocomplete="name" name="customer" required maxlength="80" placeholder="Prénom et nom"></label>
    <label class="field" hidden>Nombre de personnes<input type="number" name="guests" value="2" min="1" step="1" required></label>
    <label class="field" hidden>Quartier et adresse de livraison<input name="address" maxlength="180" placeholder="Quartier, rue ou repère" required></label>
    <div class="when">
      <label class="field">Date<input name="day" type="date" required></label>
      <label class="field">${grill ? 'Heure de dépôt' : 'Heure'}<select name="time" required></select></label>
    </div>
    <p class="hint" id="schedule" aria-live="polite"></p>
    <label class="field">Précisions (facultatif)<textarea name="note" maxlength="300" rows="2" placeholder="${table ? 'Une demande particulière ?' : 'Piment à part, cuisson…'}"></textarea></label>
    ${table ? '' : `<div class="totals"><span>Total indicatif</span><strong>${money(total())}</strong></div>`}
    <p class="hint">WhatsApp s’ouvrira avec votre demande. Envoyez le message puis attendez la confirmation du restaurant.</p>
    <button class="btn wa" type="submit">${icon('whatsapp')}${table ? 'Réserver' : 'Commander'} sur WhatsApp</button>
    <p id="retry" hidden>Si WhatsApp ne s’ouvre pas, appelez le <a href="tel:+237691929442">+237 691 929 442</a>.</p>
  </form>`, table ? 'booking' : 'drawer');
  if (!table) $('.back').onclick = openCart;
  const form = $('#request');
  const { day, time, guests, address, customer, note } = form.elements;
  const service = () => modes[Number(form.elements.mode?.value ?? 0)];
  function schedule() {
    const delivery = service() === 'Livraison';
    address.parentElement.hidden = address.disabled = !delivery;
    guests.parentElement.hidden = guests.disabled = !table && service() !== 'Sur place';
    const today = nowInYaounde().date;
    day.min = slots(today, delivery).length ? today : nextDay(today);
    if (!day.value || day.value < day.min) day.value = day.min;
    const oldTime = time.value;
    const choices = slots(day.value, delivery);
    time.replaceChildren(...choices.map(value => new Option(value, value)));
    if (choices.includes(oldTime)) time.value = oldTime;
    const requestedDate = new Date(day.value).toLocaleDateString('fr-FR', {
      timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long'
    });
    $('#schedule').textContent = 'Créneau du ' + requestedDate + ' à Yaoundé.' + (delivery ? ' Frais de livraison à confirmer.' : '');
  }
  schedule();
  day.onchange = schedule;
  for (const el of $$('input[name="mode"]', form)) el.onchange = schedule;
  for (const field of [customer, address]) {
    field.oninput = () => field.setCustomValidity(field.value.trim() ? '' : 'Renseignez ce champ.');
  }
  form.onsubmit = event => {
    event.preventDefault();
    if (!slots(day.value, service() === 'Livraison').includes(time.value)) {
      schedule();
      $('#schedule').textContent = 'Ce créneau est passé. Choisissez une autre heure.';
      time.focus();
      return;
    }
    const date = day.value.split('-').reverse().join('/');
    const message = [
      'Bonjour Les Délices de Kevinne !',
      table ? 'Je souhaite réserver une table.' : 'Je souhaite passer commande.',
      'Nom : ' + customer.value.trim(),
      service() + ' le ' + date + ' à ' + time.value + ' (Yaoundé)',
    ];
    if (!guests.disabled) message.push('Nombre de personnes : ' + guests.value);
    if (!address.disabled) message.push('Adresse : ' + address.value.trim());
    if (!table) {
      message.push('');
      for (const row of cart) {
        const { title, detail } = rowInfo(row);
        message.push(`• ${row.qty} × ${title} (${detail}) — ${money(rowTotal(row))}`);
      }
      message.push('Total indicatif : ' + money(total()) + (address.disabled ? '' : ' hors livraison'));
      if (grill) message.push('J’apporte les produits à braiser.');
    }
    if (note.value.trim()) message.push('Précisions : ' + note.value.trim());
    message.push(table ? 'Merci de me confirmer la réservation.' : 'Merci de confirmer le prix et le créneau.');
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(message.join('\n'))}`, '_blank', 'noopener,noreferrer');
    $('#retry').hidden = false;
  };
}
