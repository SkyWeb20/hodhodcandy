const API_URL = 'https://hodhodcandy.ir/api/get_prices.php';
const productImage = '/manus-storage/public/async-images/iIBZHKbMp7s4Fn27rD1WGc/image-1.webp';
const fallbackProducts = [
  ['چهل گیاه', 1000, 1100], ['پسته', 5000, 5100], ['بادام', 3400, 3500], ['فندق', 4500, 4600],
  ['گل گاو زبان مغزی', 3700, 3800], ['هفت مغز', 3000, 3100], ['نارگیل', 1000, 1100], ['نخود نارگیل', 1100, 1200],
  ['گل سرخ نارگیل', 1200, 1300], ['گل گاو زبان نارگیل', 1300, 1400], ['چای ترش نارگیل', 1000, 1100], ['خشخاش', 1000, 1100],
  ['کنجد خشخاش', 900, 1000], ['کنجد - نخود', 800, 900], ['آفتابگردان', 800, 900], ['قهوه', 1700, 1800],
  ['خرفه', 700, 0], ['چهل گیاه رژیمی (بدون شکر)', 2000, 0]
].map(([title, price_powder, price_shape], index) => ({ id: index + 1, title, price_powder, price_shape, num: index + 1 }));

let products = fallbackProducts;
let selectedMode = 'powder';
let activeFilter = 'all';
let cart = JSON.parse(localStorage.getItem('hodhod-cart') || '[]');
let activeModalProduct = null;
let activeModalPackage = '1kg';
const packages = [
  { key: '250g', label: '۲۵۰ گرم', fraction: .25 },
  { key: '500g', label: 'نیم کیلو', fraction: .5 },
  { key: '1kg', label: '۱ کیلوگرم', fraction: 1 }
];
const productProperties = {
  'چهل گیاه رژیمی': 'این ترکیب از چندین گیاه، دانه و ادویه‌ی معطر تهیه می‌شود و بدون شکر افزوده ارائه می‌شود. طعم گیاهی و متعادل آن برای کسانی مناسب است که قوتوی کم‌شیرین را می‌پسندند؛ می‌توانید آن را با شیر، ماست یا به‌تنهایی مصرف کنید.',
  'چهل گیاه': 'چهل گیاه، ترکیبی متنوع از گیاهان و ادویه‌های معطر با رایحه‌ای گرم و چندلایه است. طعم آن از عطر مواد گیاهی و ادویه‌ای می‌آید و برای صبحانه، میان‌وعده یا پذیرایی در کنار چای و شیر انتخابی اصیل و خوش‌عطر است.',
  'پسته': 'در این ترکیب، طعم مشخص و دوست‌داشتنی پسته با بافت مغزدار قوتو همراه شده است. عطر پسته در هر قاشق محسوس است و می‌توان آن را با شیر گرم، ماست یا عسل ترکیب کرد یا به‌صورت ساده برای صبحانه و میان‌وعده خورد.',
  'بادام': 'قوتوی بادام عطر ملایم و بافت نرم‌تری دارد و برای کسانی مناسب است که طعم متعادل مغزها را دوست دارند. همراه‌کردن آن با شیر، ماست یا عسل، بافتی روان‌تر و طعمی لطیف برای صبحانه و میان‌وعده می‌سازد.',
  'فندق': 'طعم گرم و عطر مشخص فندق، ویژگی اصلی این قوتو است و بعد از آسیاب هم حس مغزدار آن باقی می‌ماند. برای صبحانه، میان‌وعده و پذیرایی مناسب است و در کنار شیر گرم یا ماست، طعم فندق آن بیشتر خودش را نشان می‌دهد.',
  'گل گاو زبان مغزی': 'ترکیبی از رایحه‌ی گل گاوزبان و بافت مغزهاست که طعمی معطر و متفاوت ایجاد می‌کند. این قوتو را می‌توان با شیر گرم یا عسل نوشیدنی‌وار ترکیب کرد یا به‌صورت ساده در وعده‌ی صبحانه و میان‌وعده مصرف کرد.',
  'هفت مغز': 'هفت مغز برای کسانی است که تنوع طعم و بافت مغزها را می‌پسندند. ترکیب چند مغز، مزه‌ای لایه‌لایه و دلچسب می‌سازد و با شیر، ماست، عسل یا به‌تنهایی برای صبحانه و میان‌وعده قابل مصرف است.',
  'نارگیل': 'عطر شیرین و بافت لطیف نارگیل، این قوتو را به انتخابی خوش‌بو و ساده تبدیل کرده است. طعم آن در کنار شیر و ماست هماهنگ می‌شود و برای مصرف مستقیم، صبحانه یا پذیرایی نیز انتخابی راحت و دلپذیر است.',
  'نخود نارگیل': 'ترکیب نخود و نارگیل، طعمی متعادل میان دانه‌ای و شیرین ایجاد می‌کند و بافتی متفاوت به قوتو می‌دهد. برای شروع روز، میان‌وعده یا ترکیب با شیر و ماست مناسب است و می‌توان مقدار آن را مطابق ذائقه تنظیم کرد.',
  'گل سرخ نارگیل': 'رایحه‌ی گل سرخ در کنار عطر و شیرینی ملایم نارگیل، ترکیبی لطیف و معطر ساخته است. این نوع برای پذیرایی، صبحانه و مصرف روزانه مناسب است و با ماست یا شیر، طعم گلی آن ملایم‌تر و خوش‌خوراک‌تر می‌شود.',
  'گل گاو زبان نارگیل': 'این ترکیب، عطر گل گاوزبان را با بافت و رایحه‌ی نارگیل همراه می‌کند و طعمی متفاوت نسبت به قوتوهای کلاسیک می‌سازد. آن را می‌توان با شیر گرم، ماست یا به‌تنهایی در وعده‌ی صبحانه و میان‌وعده مصرف کرد.',
  'چای ترش نارگیل': 'ترکیب چای ترش و نارگیل، طعمی متمایز با رگه‌ای ترش و عطری شیرین ایجاد می‌کند. این نوع برای کسانی مناسب است که طعم‌های غیرتکراری را دوست دارند و در کنار ماست یا به‌صورت ساده، تجربه‌ی متفاوتی از قوتو می‌دهد.',
  'خشخاش': 'دانه‌های خشخاش عطر گرم و طعمی آشنا به این قوتو می‌دهند و بافت آن را دانه‌ای و دلچسب می‌کنند. مصرف ساده، ترکیب با شیر و عسل یا استفاده در یک صبحانه‌ی سبک، راه‌های پیشنهادی برای لذت‌بردن از آن است.',
  'کنجد خشخاش': 'کنجد و خشخاش در کنار هم طعمی برشته، دانه‌ای و خوش‌عطر می‌سازند. این قوتو برای صبحانه و پذیرایی مناسب است و در ترکیب با شیر، ماست یا عسل، عطر دانه‌ها و بافت آن بهتر احساس می‌شود.',
  'کنجد - نخود': 'ترکیب کنجد و نخود، طعمی دانه‌ای با بافتی دلچسب و نسبتاً گرم ایجاد می‌کند. این نوع برای میان‌وعده و صبحانه مناسب است و می‌توان آن را با شیر، ماست یا مقدار کمی عسل مصرف کرد.',
  'آفتابگردان': 'طعم آشنای تخمه‌ی آفتابگردان و عطر ملایم دانه‌ها، شخصیت اصلی این قوتو است. انتخابی ساده برای مصرف روزانه است و در کنار شیر یا ماست، بافت دانه‌ای و طعم آن به‌خوبی حفظ می‌شود.',
  'قهوه': 'این قوتو برای دوستداران عطر و طعم عمیق قهوه طراحی شده است و رایحه‌ی قهوه در ترکیب آن حضور پررنگی دارد. می‌توانید آن را با شیر گرم برای صبحانه یا میان‌وعده ترکیب کنید و مقدار مصرف را بر اساس ذائقه‌ی خودتان تنظیم کنید.',
  'خرفه': 'قوتوی خرفه طعمی خاص و متفاوت دارد و برای کسانی مناسب است که می‌خواهند ترکیب‌های کمتر معمول را امتحان کنند. ادویه‌های همراه، طعم گیاهی خرفه را متعادل می‌کنند و مصرف آن با شیر، ماست یا به‌صورت ساده امکان‌پذیر است.'
};
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const formatPrice = (number) => `${Number(number).toLocaleString('fa-IR')} تومان`;
const modeLabel = () => selectedMode === 'powder' ? 'پودری' : 'قالبی';

function categoryFor(product) {
  if (product.title.includes('نارگیل')) return 'coconut';
  if (['پسته', 'بادام', 'فندق', 'گل گاو زبان مغزی', 'هفت مغز'].some((word) => product.title.includes(word))) return 'nuts';
  return 'special';
}

function productTag(product) {
  if (product.title.includes('رژیمی')) return 'بدون شکر';
  if (product.title.includes('پسته') || product.title.includes('هفت مغز')) return 'مغزدار';
  if (product.title.includes('نارگیل')) return 'خوش‌عطر';
  return 'اصیل کرمانی';
}

function priceFor(product) {
  const rawPrice = Number(selectedMode === 'powder' ? product.price_powder : product.price_shape);
  return rawPrice > 0 ? rawPrice * 1000 : 0;
}
function packageFor(key = '1kg') { return packages.find((item) => item.key === key) || packages[2]; }
function packagePrice(product, packageKey = '1kg') { return Math.round(priceFor(product) * packageFor(packageKey).fraction); }
function packageLabel(packageKey = '1kg') { return packageFor(packageKey).label; }
function propertiesFor(product) {
  const match = Object.keys(productProperties).find((title) => product.title.includes(title));
  return productProperties[match] || 'ترکیبی خوش‌عطر از مواد اولیه‌ی قوتو؛ مناسب صبحانه، میان‌وعده و پذیرایی.';
}
function cartKey(productId, mode = selectedMode, packageKey = '1kg') { return `${productId}-${mode}-${packageKey}`; }

function renderProducts() {
  const visible = products.filter((product) => priceFor(product) > 0 && (activeFilter === 'all' || categoryFor(product) === activeFilter));
  const grid = $('#productGrid');
  grid.innerHTML = visible.map((product) => {
    const price = packagePrice(product);
    return `<article class="product-card reveal is-visible" data-category="${categoryFor(product)}" data-product-id="${product.id}">
      <div class="product-art"><span class="product-chip">${productTag(product)}</span><img src="${productImage}" alt="قاووت ${product.title} هدهد" /></div>
      <div class="product-info">
        <div class="product-topline"><h3>قاووت ${product.title}</h3><span class="product-weight">انتخاب بسته</span></div>
        <p class="product-desc">قوتوی ${product.title} هدهد؛ مناسب صبحانه، میان‌وعده و پذیرایی با طعم اصیل کرمانی.</p>
        <div class="package-options" role="group" aria-label="انتخاب بسته قاووت ${product.title}">${packages.map((item) => `<button class="package-option${item.key === '1kg' ? ' is-active' : ''}" type="button" data-package="${item.key}" data-product-id="${product.id}" aria-pressed="${item.key === '1kg'}">${item.label}</button>`).join('')}</div>
        <div class="product-bottom"><div class="product-price"><strong data-product-price>${formatPrice(price)}</strong><small data-product-unit>${modeLabel()} · ${packageLabel()}</small></div><button class="add-btn" type="button" data-add="${product.id}" data-package="1kg" aria-label="افزودن قاووت ${product.title} یک کیلوگرم">+</button></div>
      </div>
    </article>`;
  }).join('');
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
  items.innerHTML = cart.map((item) => `<div class="cart-line"><img src="${item.image}" alt="${item.name}" /><div><h3>${item.name}</h3><small>${item.modeLabel} · ${item.packageLabel || item.weight || '۱ کیلوگرم'}</small><strong>${formatPrice(item.price * item.qty)}</strong><div class="qty-controls"><button type="button" data-qty="minus" data-id="${item.key}">−</button><span>${item.qty.toLocaleString('fa-IR')}</span><button type="button" data-qty="plus" data-id="${item.key}">+</button></div></div><button class="remove-line" type="button" data-remove="${item.key}" aria-label="حذف ${item.name}">×</button></div>`).join('');
}

function addToCart(productId, packageKey = '1kg') {
  const product = products.find((item) => String(item.id) === String(productId));
  if (!product) return;
  const price = packagePrice(product, packageKey);
  if (!price) { showToast('این محصول در نوع قالبی موجود نیست'); return; }
  const key = cartKey(product.id, selectedMode, packageKey);
  const existing = cart.find((item) => item.key === key);
  if (existing) existing.qty += 1;
  else cart.push({ key, id: product.id, name: `قاووت ${product.title}`, modeLabel: modeLabel(), packageKey, packageLabel: packageLabel(packageKey), price, qty: 1, image: productImage });
  persistCart();
  showToast(`قاووت ${product.title} (${packageLabel(packageKey)}) به سبد اضافه شد`);
}

function changeQuantity(key, direction) {
  const item = cart.find((cartItem) => cartItem.key === key);
  if (!item) return;
  item.qty += direction;
  if (item.qty <= 0) cart = cart.filter((cartItem) => cartItem.key !== key);
  persistCart();
}

function showToast(message) {
  $('#toastText').textContent = message;
  $('#toast').classList.add('is-visible');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => $('#toast').classList.remove('is-visible'), 2600);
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
  const product = products.find((item) => String(item.id) === String(productId));
  if (!product) return;
  activeModalProduct = product;
  activeModalPackage = '1kg';
  const price = packagePrice(product, activeModalPackage);
  $('#modalProductImage').src = productImage;
  $('#modalProductImage').alt = `قاووت ${product.title} هدهد`;
  $('#modalProductTag').textContent = `${productTag(product)} · ${modeLabel()}`;
  $('#modalProductName').textContent = `قاووت ${product.title}`;
  $('#modalProductDescription').textContent = propertiesFor(product);
  $('#modalProductIngredients').textContent = `نوع ارائه: ${modeLabel()} · بسته: ${packageLabel(activeModalPackage)}`;
  $('#modalProductPrice').textContent = price ? formatPrice(price) : 'در این نوع موجود نیست';
  $$('.modal-package-option').forEach((button) => { button.classList.toggle('is-active', button.dataset.package === activeModalPackage); button.setAttribute('aria-pressed', String(button.dataset.package === activeModalPackage)); });
  $('#modalAddButton').disabled = !price;
  $('#modalAddButton').style.opacity = price ? '1' : '.5';
  toggleModal('productModal', true);
}

function setupReveal() {
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
  }), { threshold: .12 });
  $$('.reveal').forEach((element) => observer.observe(element));
}

async function loadProducts() {
  try {
    const response = await fetch(API_URL, { headers: { Accept: 'application/json' } });
    const payload = await response.json();
    if (payload.success && Array.isArray(payload.data) && payload.data.length) products = payload.data;
  } catch (error) {
    console.info('فهرست داخلی قوتو استفاده شد؛ API در دسترس نبود.', error);
  }
  renderProducts();
}

renderProducts();
renderCart();
setupReveal();
loadProducts();

document.addEventListener('click', (event) => {
  const packageButton = event.target.closest('.package-option');
  if (packageButton && packageButton.closest('.product-card')) {
    const card = packageButton.closest('.product-card');
    const product = products.find((item) => String(item.id) === String(card.dataset.productId));
    const packageKey = packageButton.dataset.package;
    if (!product) return;
    card.querySelectorAll('.package-option').forEach((button) => { const active = button === packageButton; button.classList.toggle('is-active', active); button.setAttribute('aria-pressed', String(active)); });
    card.querySelector('[data-product-price]').textContent = formatPrice(packagePrice(product, packageKey));
    card.querySelector('[data-product-unit]').textContent = `${modeLabel()} · ${packageLabel(packageKey)}`;
    card.querySelector('[data-add]').dataset.package = packageKey;
    card.querySelector('[data-add]').setAttribute('aria-label', `افزودن قاووت ${product.title} ${packageLabel(packageKey)}`);
    return;
  }
  const modalPackageButton = event.target.closest('.modal-package-option');
  if (modalPackageButton && activeModalProduct) {
    activeModalPackage = modalPackageButton.dataset.package;
    const price = packagePrice(activeModalProduct, activeModalPackage);
    $$('.modal-package-option').forEach((button) => { const active = button === modalPackageButton; button.classList.toggle('is-active', active); button.setAttribute('aria-pressed', String(active)); });
    $('#modalProductIngredients').textContent = `نوع ارائه: ${modeLabel()} · بسته: ${packageLabel(activeModalPackage)}`;
    $('#modalProductPrice').textContent = price ? formatPrice(price) : 'در این نوع موجود نیست';
    $('#modalAddButton').disabled = !price;
    return;
  }
  const addButton = event.target.closest('[data-add]');
  if (addButton) { addToCart(addButton.dataset.add, addButton.dataset.package); return; }
  const productCard = event.target.closest('.product-card');
  if (productCard && !event.target.closest('button')) { openProduct(productCard.dataset.productId); return; }
  const quantityButton = event.target.closest('[data-qty]');
  if (quantityButton) { changeQuantity(quantityButton.dataset.id, quantityButton.dataset.qty === 'plus' ? 1 : -1); return; }
  const removeButton = event.target.closest('[data-remove]');
  if (removeButton) { cart = cart.filter((item) => item.key !== removeButton.dataset.remove); persistCart(); return; }
  if (event.target.closest('.cart-trigger')) { toggleCart(true); return; }
  if (event.target.closest('[data-close-cart]') || event.target.id === 'overlay') { toggleCart(false); return; }
  if (event.target.closest('[data-close-modal]')) { toggleModal('productModal', false); return; }
  if (event.target.closest('[data-close-checkout]')) { toggleModal('checkoutModal', false); return; }
  if (event.target.closest('#checkoutTrigger') && cart.length) { toggleCart(false); toggleModal('checkoutModal', true); return; }
  if (event.target.closest('#modalAddButton') && activeModalProduct) { addToCart(activeModalProduct.id, activeModalPackage); toggleModal('productModal', false); return; }
  if (event.target.closest('.menu-toggle')) { $('.main-nav').classList.toggle('is-open'); return; }
  if (event.target.closest('.main-nav a')) $('.main-nav').classList.remove('is-open');
});

$$('.filter-chip').forEach((chip) => chip.addEventListener('click', () => {
  $$('.filter-chip').forEach((item) => item.classList.remove('is-active'));
  chip.classList.add('is-active');
  activeFilter = chip.dataset.filter;
  renderProducts();
}));

$$('.format-chip').forEach((chip) => chip.addEventListener('click', () => {
  $$('.format-chip').forEach((item) => item.classList.remove('is-active'));
  chip.classList.add('is-active');
  selectedMode = chip.dataset.mode;
  renderProducts();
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
