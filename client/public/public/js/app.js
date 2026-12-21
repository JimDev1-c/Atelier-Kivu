const API = '/api';
const productsById = new Map();

// Affiche le raccourci adapté à la position de défilement.
const scrollBottomControl = document.querySelector('#scrollBottomControl');
const scrollTopControl = document.querySelector('#scrollTopControl');

function updateScrollControls() {
  const scrollableHeight =
    document.documentElement.scrollHeight - window.innerHeight;
  const isAtPageBottom = scrollableHeight > 0 && window.scrollY >= scrollableHeight - 24;

  scrollBottomControl.hidden = window.scrollY > 40 || isAtPageBottom;
  scrollTopControl.hidden = !isAtPageBottom;
}

window.addEventListener('scroll', updateScrollControls, { passive: true });
window.addEventListener('resize', updateScrollControls);
updateScrollControls();

const safe = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = value => `${Number(value).toLocaleString('fr-FR')} $`;

async function api(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
  const data = await response.json();
  if (!response.ok) throw new Error(data.erreur || 'Une erreur est survenue.');
  return data;
}

function card(item, gallery = false) {
  const image = safe(item.image_url);
  if (gallery) return `<article class="gallery-card ${item.est_vedette ? 'gallery-card-large' : ''}"><img src="${image}" alt="${safe(item.nom)}" loading="lazy"><div class="card-caption"><h3>${safe(item.nom)}</h3><p>${safe(item.categorie)} · ${money(item.prix)}</p></div></article>`;
  return `<article class="product-card"><img src="${image}" alt="${safe(item.nom)}" loading="lazy"><div class="product-info"><h3>${safe(item.nom)}</h3><p>${safe(item.description)}</p><span>${money(item.prix)}</span><button class="btn btn-primary order-button" type="button" data-product="${Number(item.id)}" ${Number(item.stock) < 1 ? 'disabled' : ''}>${Number(item.stock) < 1 ? 'Indisponible' : 'Commander'}</button></div></article>`;
}

async function loadProducts() {
  const gallery = document.querySelector('#galleryGrid'), favorites = document.querySelector('#productGrid');
  try {
    const [products, coups] = await Promise.all([api(`${API}/produits`), api(`${API}/produits/coups-de-coeur`)]);
    [...products, ...coups].forEach(item => productsById.set(String(item.id), item));
    gallery.innerHTML = products.length ? products.map(item => card(item, true)).join('') : '<p>Aucune création disponible.</p>';
    favorites.innerHTML = coups.length ? coups.map(item => card(item)).join('') : '<p>Aucun coup de cœur pour le moment.</p>';
  } catch {
    gallery.innerHTML = '<p role="status">Catalogue momentanément indisponible.</p>';
    favorites.innerHTML = '<p role="status">Les coups de cœur seront bientôt disponibles.</p>';
  }
}

document.querySelector('#newsletterForm')?.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget, feedback = form.querySelector('.form-feedback');
  feedback.textContent = 'Inscription en cours…';
  try { const result = await api(`${API}/newsletter`, { method: 'POST', body: JSON.stringify({ email: form.elements.email.value }) }); feedback.textContent = result.message; form.reset(); }
  catch (error) { feedback.textContent = error.message; }
});

document.querySelector('#contactForm')?.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget, feedback = form.querySelector('.contact-feedback');
  const submit = form.querySelector('button[type="submit"]');
  feedback.textContent = 'Envoi en cours…';
  submit.disabled = true;
  try {
    const result = await api(`${API}/contact`, {
      method: 'POST',
      body: JSON.stringify({
        nom: form.elements.nom.value.trim(),
        email: form.elements.email.value.trim(),
        message: form.elements.message.value.trim(),
      }),
    });
    feedback.textContent = result.message || 'Votre message a bien été envoyé.';
    form.reset();
  } catch (error) {
    feedback.textContent = error.message || 'Envoi impossible. Réessayez dans un instant.';
  } finally {
    submit.disabled = false;
  }
});

const orderDialog = document.querySelector('#orderDialog');
const orderForm = document.querySelector('#orderForm');
const orderFeedback = document.querySelector('#orderFeedback');
const orderQuantity = document.querySelector('#orderQuantity');
let activeOrderProduct = null;

function updateOrderTotal() {
  if (!activeOrderProduct) return;
  const quantity = Math.max(1, Number(orderQuantity.value) || 1);
  document.querySelector('#orderTotal').textContent = money(activeOrderProduct.prix * quantity);
}

function openOrderForm(productId) {
  const product = productsById.get(String(productId));
  if (!product) return;
  activeOrderProduct = product;
  orderForm.reset();
  orderQuantity.max = String(product.stock);
  orderQuantity.value = '1';
  document.querySelector('#orderProduct').innerHTML = `<strong>${safe(product.nom)}</strong><span>${money(product.prix)} / pièce</span>`;
  orderFeedback.textContent = '';
  const submit = orderForm.querySelector('.order-submit');
  submit.disabled = false;
  submit.textContent = 'Confirmer la commande';
  updateOrderTotal();
  orderDialog.showModal();
  document.querySelector('#orderName').focus();
}

orderQuantity.addEventListener('input', updateOrderTotal);
document.querySelector('.order-dialog-close').addEventListener('click', () => orderDialog.close());
orderDialog.addEventListener('click', event => {
  if (event.target === orderDialog) orderDialog.close();
});

orderForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!activeOrderProduct) return;
  const submit = orderForm.querySelector('.order-submit');
  const quantity = Number(orderQuantity.value);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > Number(activeOrderProduct.stock)) {
    orderFeedback.textContent = `Choisissez une quantité entre 1 et ${activeOrderProduct.stock}.`;
    orderQuantity.focus();
    return;
  }

  submit.disabled = true;
  orderFeedback.textContent = 'Enregistrement de votre commande…';
  try {
    const result = await api(`${API}/commandes`, {
      method: 'POST',
      body: JSON.stringify({
        client: {
          nom: orderForm.elements.nom.value.trim(),
          email: orderForm.elements.email.value.trim(),
          telephone: orderForm.elements.telephone.value.trim(),
        },
        lignes: [{ produit_id: Number(activeOrderProduct.id), quantite: quantity }],
      }),
    });
    orderFeedback.textContent = `Merci ! Votre commande n°${result.commande.id} est enregistrée. Total : ${money(result.commande.total)}.`;
    submit.textContent = 'Commande confirmée';
    await loadProducts();
  } catch (error) {
    orderFeedback.textContent = error.message || 'La commande n’a pas pu être enregistrée. Réessayez.';
    submit.disabled = false;
  }
});

document.addEventListener('click', event => {
  const button = event.target.closest('.order-button');
  if (!button) return;
  openOrderForm(button.dataset.product);
});

loadProducts();
