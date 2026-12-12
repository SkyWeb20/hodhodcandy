const productImage = '/manus-storage/public/async-images/iIBZHKbMp7s4Fn27rD1WGc/image-1.webp';

const products = [
  { id: 'classic', name: 'قوتوی کلاسیک کرمانی', weight: '۲۵۰ گرم', category: 'classic', tag: 'پرفروش', price: 285000, ingredients: 'پسته · بادام · هل · دارچین', description: 'قاووت سنتی کرمانی با طعم متعادل و عطر هل؛ مناسب صبحانه، عصرانه و مصرف روزانه.' },
  { id: 'energy', name: 'قوتوی انرژی هدهد', weight: '۲۵۰ گرم', category: 'energy', tag: 'انرژی روزانه', price: 315000, ingredients: 'گردو · کنجد · خرما · دارچین', description: 'قوتو با مغزها و دانه‌های مقوی برای صبح‌های شلوغ و میان‌وعده‌ای خوش‌طعم و سیرکننده.' },
  { id: 'rose', name: 'قوتوی گل‌محمدی', weight: '۲۵۰ گرم', category: 'classic', tag: 'خوش‌عطر', price: 298000, ingredients: 'بادام · گل محمدی · هل · شکر سرخ', description: 'قاووت لطیف و معطر با رایحه‌ی گل محمدی؛ انتخابی دوست‌داشتنی برای عصرانه و هدیه.' },
  { id: 'gift', name: 'پک هدیه قوتو هدهد', weight: '۲ × ۲۵۰ گرم', category: 'gift', tag: 'برای هدیه', price: 625000, ingredients: 'کلاسیک · انرژی · کارت دست‌نویس', description: 'دو شیشه قوتو کرمانی در جعبه‌ای شکیل؛ یک هدیه‌ی اصیل، خوش‌طعم و ماندگار برای عزیزان.' }
];

let cart = JSON.parse(localStorage.getItem('hodhod-cart') || '[]');
let activeModalProduct = null;
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const formatPrice = (number) => `${number.toLocaleString('fa-IR')} تومان`;

function renderProducts(filter = 'all') {
  const grid = $('#productGrid');
  grid.innerHTML = products.map((product) => `
    <article class="product-card reveal is-visible ${filter !== 'all' && product.category !== filter ? 'is-hidden' : ''}" data-category="${product.category}">
      <div class="product-art"><span class="product-chip">${product.tag}</span><img src="${productImage}" alt="${product.name}" /></div>
      <div class="product-info">
        <div class="product-topline"><h3>${product.name}</h3><span class="product-weight">${product.weight}</span></div>
        <p class="product-desc">${product.description}</p>
        <div class="product-bottom"><div class="product-price"><strong>${formatPrice(product.price)}</strong><small>${product.ingredients}</small></div><button class="add-btn" type="button" data-add="${product.id}" aria-label="افزودن ${product.name}">+</button></div>
      </div>
    </article>`).join('');
}

function cartCount() { return cart.reduce((sum, item) => sum + item.qty, 0); }
function cartTotal() { return cart.reduce((sum, item) => sum + item.price * item.qty, 0); }
function persistCart() { localStorage.setItem('hodhod-cart', JSON.stringify(cart)); renderCart(); }

function renderCart() {
  const items = $('#cartItems');
  $('.cart-count').textContent = cartCount().toLocaleString('fa-IR');
  $('#cartTotal').textContent = formatPrice(cartTotal());
  $('#checkoutTrigger').disabled = cart.length === 0;
  $('#checkoutTrigger').style.opacity = cart.length === 0 ? '.5' : '1';
  if (!cart.length) {
    items.innerHTML = '<div class="empty-cart"><div><div class="empty-mark">◌</div><strong>سبدت هنوز خالی است</strong><small>یک ترکیب خوش‌عطر برای شروع انتخاب کن.</small></div></div>';
    return;
  }
  items.innerHTML = cart.map((item) => `
    <div class="cart-line">
      <img src="${item.image}" alt="${item.name}" />
      <div><h3>${item.name}</h3><small>${item.weight}</small><strong>${formatPrice(item.price * item.qty)}</strong><div class="qty-controls"><button type="button" data-qty="minus" data-id="${item.id}">−</button><span>${item.qty.toLocaleString('fa-IR')}</span><button type="button" data-qty="plus" data-id="${item.id}">+</button></div></div>
      <button class="remove-line" type="button" data-remove="${item.id}" aria-label="حذف ${item.name}">×</button>
    </div>`).join('');
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;
  const existing = cart.find((item) => item.id === productId);
  if (existing) existing.qty += 1;
  else cart.push({ ...product, qty: 1, image: productImage });
  persistCart();
  showToast(`${product.name} به سبد اضافه شد`);
}

function changeQuantity(productId, direction) {
  const item = cart.find((cartItem) => cartItem.id === productId);
  if (!item) return;
  item.qty += direction;
  if (item.qty <= 0) cart = cart.filter((cartItem) => cartItem.id !== productId);
  persistCart();
}

function showToast(message) {
  $('#toastText').textContent = message;
  $('#toast').classList.add('is-visible');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => $('#toast').classList.remove('is-visible'), 2400);
}

function toggleCart(open) {
  const drawer = $('#cartDrawer');
  drawer.classList.toggle('is-open', open);
  drawer.setAttribute('aria-hidden', String(!open));
  $('#overlay').classList.toggle('is-visible', open);
  document.body.classList.toggle('is-locked', open);
}

function toggleModal(id, open) {
  const modal = $(`#${id}`);
  modal.classList.toggle('is-open', open);
  modal.setAttribute('aria-hidden', String(!open));
  document.body.classList.toggle('is-locked', open);
}

function openProduct(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;
  activeModalProduct = product;
  $('#modalProductImage').src = productImage;
  $('#modalProductImage').alt = product.name;
  $('#modalProductTag').textContent = product.tag;
  $('#modalProductName').textContent = product.name;
  $('#modalProductDescription').textContent = product.description;
  $('#modalProductIngredients').textContent = product.ingredients;
  $('#modalProductPrice').textContent = formatPrice(product.price);
  toggleModal('productModal', true);
}

function setupReveal() {
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
  }), { threshold: .12 });
  $$('.reveal').forEach((element) => observer.observe(element));
}

renderProducts();
renderCart();
setupReveal();

document.addEventListener('click', (event) => {
  const addButton = event.target.closest('[data-add]');
  if (addButton) { addToCart(addButton.dataset.add); return; }
  const productCard = event.target.closest('.product-card');
  if (productCard && !event.target.closest('button')) { openProduct(productCard.dataset.category === 'classic' ? productCard.querySelector('[data-add]').dataset.add : productCard.querySelector('[data-add]').dataset.add); return; }
  const quantityButton = event.target.closest('[data-qty]');
  if (quantityButton) { changeQuantity(quantityButton.dataset.id, quantityButton.dataset.qty === 'plus' ? 1 : -1); return; }
  const removeButton = event.target.closest('[data-remove]');
  if (removeButton) { cart = cart.filter((item) => item.id !== removeButton.dataset.remove); persistCart(); return; }
  if (event.target.closest('.cart-trigger')) { toggleCart(true); return; }
  if (event.target.closest('[data-close-cart]') || event.target.id === 'overlay') { toggleCart(false); return; }
  if (event.target.closest('[data-close-modal]')) { toggleModal('productModal', false); return; }
  if (event.target.closest('[data-close-checkout]')) { toggleModal('checkoutModal', false); return; }
  if (event.target.closest('#checkoutTrigger') && cart.length) { toggleCart(false); toggleModal('checkoutModal', true); return; }
  if (event.target.closest('#modalAddButton') && activeModalProduct) { addToCart(activeModalProduct.id); toggleModal('productModal', false); return; }
  if (event.target.closest('.menu-toggle')) { $('.main-nav').classList.toggle('is-open'); return; }
  if (event.target.closest('.main-nav a')) { $('.main-nav').classList.remove('is-open'); }
});

$$('.filter-chip').forEach((chip) => chip.addEventListener('click', () => {
  $$('.filter-chip').forEach((item) => item.classList.remove('is-active'));
  chip.classList.add('is-active');
  renderProducts(chip.dataset.filter);
}));

$('#checkoutForm').addEventListener('submit', (event) => {
  event.preventDefault();
  toggleModal('checkoutModal', false);
  cart = [];
  persistCart();
  showToast('درخواست سفارشت ثبت شد؛ به‌زودی با تو تماس می‌گیریم');
  event.target.reset();
});

$('#newsletterForm').addEventListener('submit', (event) => {
  event.preventDefault();
  event.target.reset();
  showToast('ایمیل تو با موفقیت ثبت شد');
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') { toggleCart(false); toggleModal('productModal', false); toggleModal('checkoutModal', false); }
});
