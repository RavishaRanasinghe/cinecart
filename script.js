// CineCart JavaScript + GA4 event placeholders
// Replace G-XXXXXXXXXX with your GA4 Measurement ID when hosting.
window.dataLayer = window.dataLayer || [];
function gtag(){ dataLayer.push(arguments); }
gtag('js', new Date());
gtag('config', 'G-XXXXXXXXXX');

function trackEvent(eventName, params = {}) {
  console.log('GA4 Event Placeholder:', eventName, params);
  if (typeof gtag === 'function') gtag('event', eventName, params);
}

const products = [
  { id: 1, name: 'HeroVerse Hoodie', category: 'clothing', price: 4500, emoji: '🦸', genre: 'action' },
  { id: 2, name: 'Galactic Wars Mug', category: 'accessories', price: 1800, emoji: '🚀', genre: 'sci-fi' },
  { id: 3, name: 'Mystery Manor Poster', category: 'posters', price: 1200, emoji: '🕵️', genre: 'mystery' },
  { id: 4, name: 'RomCom Couple Tee', category: 'clothing', price: 3200, emoji: '💘', genre: 'romance' },
  { id: 5, name: 'Horror Night Cap', category: 'accessories', price: 2100, emoji: '👻', genre: 'horror' },
  { id: 6, name: 'Fantasy Kingdom Keychain', category: 'accessories', price: 950, emoji: '🐉', genre: 'fantasy' }
];

function getCart() { return JSON.parse(localStorage.getItem('cinecartCart')) || []; }
function saveCart(cart) { localStorage.setItem('cinecartCart', JSON.stringify(cart)); updateCartCount(); }
function updateCartCount() {
  const count = getCart().reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll('.cart-count').forEach(el => el.textContent = count);
}
function addToCart(id) {
  const product = products.find(p => p.id === id);
  const cart = getCart();
  const existing = cart.find(item => item.id === id);
  existing ? existing.qty++ : cart.push({ ...product, qty: 1 });
  saveCart(cart);
  trackEvent('add_to_cart', { product_id: id, product_name: product.name, price: product.price });
  alert(product.name + ' added to cart!');
}
function removeFromCart(id) {
  saveCart(getCart().filter(item => item.id !== id));
  renderCart();
}

function productCard(product) {
  return `<div class="card">
    <div class="product-img">${product.emoji}</div>
    <h3>${product.name}</h3>
    <p>Inspired by ${product.genre} movie fans.</p>
    <div class="price">LKR ${product.price.toLocaleString()}</div>
    <div class="row">
      <button class="btn secondary" onclick="trackEvent('product_click', {product_id:${product.id}, product_name:'${product.name}'}); location.href='products.html'">View</button>
      <button class="btn" onclick="addToCart(${product.id})">Add to Cart</button>
    </div>
  </div>`;
}

function renderProducts(list = products) {
  const box = document.getElementById('productGrid');
  if (box) box.innerHTML = list.map(productCard).join('');
}
function setupProductFilters() {
  const search = document.getElementById('searchInput');
  const category = document.getElementById('categoryFilter');
  if (!search || !category) return;
  function filter() {
    const keyword = search.value.toLowerCase();
    const cat = category.value;
    const filtered = products.filter(p =>
      p.name.toLowerCase().includes(keyword) && (cat === 'all' || p.category === cat)
    );
    renderProducts(filtered);
  }
  search.addEventListener('input', filter);
  category.addEventListener('change', filter);
}

function renderCart() {
  const box = document.getElementById('cartItems');
  const totalBox = document.getElementById('cartTotal');
  if (!box) return;
  const cart = getCart();
  if (cart.length === 0) {
    box.innerHTML = '<p>Your cart is empty.</p>';
    totalBox.textContent = 'LKR 0';
    return;
  }
  box.innerHTML = cart.map(item => `<div class="cart-item">
    <div><strong>${item.emoji} ${item.name}</strong><p>Qty: ${item.qty} × LKR ${item.price.toLocaleString()}</p></div>
    <button class="btn outline" onclick="removeFromCart(${item.id})">Remove</button>
  </div>`).join('');
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  totalBox.textContent = 'LKR ' + total.toLocaleString();
}

function setupQuiz() {
  const form = document.getElementById('quizForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const genre = new FormData(form).get('genre');
    trackEvent('recommendation_quiz_submit', { selected_genre: genre });
    const results = products.filter(p => p.genre === genre || p.genre === 'fantasy').slice(0, 3);
    document.getElementById('quizResults').innerHTML = '<h3>Your Personalized Picks</h3><div class="grid">' + results.map(productCard).join('') + '</div>';
  });
}

function setupForms() {
  const register = document.getElementById('registerForm');
  if (register) register.addEventListener('submit', e => {
    e.preventDefault();
    trackEvent('registration_submit', { method: 'website_form' });
    document.getElementById('registerMsg').textContent = 'Registration submitted successfully!';
    register.reset();
  });
  const contact = document.getElementById('contactForm');
  if (contact) contact.addEventListener('submit', e => {
    e.preventDefault();
    document.getElementById('contactMsg').textContent = 'Message sent successfully!';
    contact.reset();
  });
}
function setupSocialTracking() {
  document.querySelectorAll('[data-social]').forEach(link => {
    link.addEventListener('click', () => trackEvent('social_media_click', { platform: link.dataset.social }));
  });
}
function setupMobileNav() {
  const btn = document.querySelector('.menu-btn');
  const links = document.querySelector('.nav-links');
  if (btn) btn.addEventListener('click', () => links.classList.toggle('show'));
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  renderProducts();
  setupProductFilters();
  renderCart();
  setupQuiz();
  setupForms();
  setupSocialTracking();
  setupMobileNav();
});
