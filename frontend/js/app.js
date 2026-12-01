import { api } from './api.js';
import {
  state,
  addToCart,
  updateCartQty,
  removeFromCart,
  clearCart,
  toggleWishlist,
  computeCartTotals,
  savePromo,
  setAuth,
  refreshSession
} from './store.js';

const money = (n) => `$${Number(n).toFixed(2)}`;

const els = {
  productGrid: document.getElementById('productGrid'),
  categoryPills: document.getElementById('categoryPills'),
  catalogTitle: document.getElementById('catalogTitle'),
  resultsMeta: document.getElementById('resultsMeta'),
  searchInput: document.getElementById('searchInput'),
  sizeFilter: document.getElementById('sizeFilter'),
  sortSelect: document.getElementById('sortSelect'),
  cartCount: document.getElementById('cartCount'),
  wishlistCount: document.getElementById('wishlistCount'),
  wishlistFilterBtn: document.getElementById('wishlistFilterBtn'),
  accountBtn: document.getElementById('accountBtn'),
  accountLabel: document.getElementById('accountLabel'),
  cartBackdrop: document.getElementById('cartBackdrop'),
  cartDrawer: document.getElementById('cartDrawer'),
  drawerItemCount: document.getElementById('drawerItemCount'),
  shippingProgress: document.getElementById('shippingProgress'),
  cartItemsContainer: document.getElementById('cartItemsContainer'),
  cartTotals: document.getElementById('cartTotals'),
  cartFooter: document.getElementById('cartFooter'),
  promoForm: document.getElementById('promoForm'),
  promoInput: document.getElementById('promoInput'),
  promoMessage: document.getElementById('promoMessage'),
  productModalBackdrop: document.getElementById('productModalBackdrop'),
  productModalContent: document.getElementById('productModalContent'),
  checkoutModalBackdrop: document.getElementById('checkoutModalBackdrop'),
  checkoutModalContent: document.getElementById('checkoutModalContent'),
  accountModalBackdrop: document.getElementById('accountModalBackdrop'),
  accountModalContent: document.getElementById('accountModalContent'),
  toastContainer: document.getElementById('toastContainer'),
  apiStatusIndicator: document.getElementById('apiStatusIndicator')
};

function toast(message, isError = false) {
  const node = document.createElement('div');
  node.className = `toast ${isError ? 'error' : ''}`;
  node.textContent = message;
  els.toastContainer.appendChild(node);
  setTimeout(() => node.remove(), 3400);
}

function updateHeaderCounters() {
  const totalQty = state.cart.reduce((s, i) => s + i.quantity, 0);
  els.cartCount.textContent = totalQty;
  els.drawerItemCount.textContent = `(${totalQty})`;
  els.wishlistCount.textContent = state.wishlist.length;
  els.wishlistFilterBtn.classList.toggle('active', state.filters.wishlistOnly);
  els.accountLabel.textContent = state.user ? state.user.name.split(' ')[0] : 'Account';
}

function renderCategories() {
  els.categoryPills.innerHTML = state.categories
    .map(
      (cat) => `
      <button class="pill ${state.filters.category === cat ? 'active' : ''}" data-category="${cat}">
        ${cat}
      </button>
    `
    )
    .join('');

  els.categoryPills.querySelectorAll('.pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filters.category = btn.dataset.category;
      state.filters.wishlistOnly = false;
      loadCatalog();
    });
  });
}

function renderProducts() {
  let items = [...state.products];
  if (state.filters.wishlistOnly) {
    items = items.filter((p) => state.wishlist.includes(p.id));
  }

  const label = state.filters.wishlistOnly
    ? 'Saved Pieces'
    : state.filters.gender !== 'All' && state.filters.category === 'All'
      ? `${state.filters.gender}'s Collection`
      : state.filters.category === 'All'
        ? 'All Pieces'
        : state.filters.category;

  els.catalogTitle.textContent = label;
  els.resultsMeta.textContent = `${items.length} ${items.length === 1 ? 'garment' : 'garments'}`;

  if (items.length === 0) {
    els.productGrid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <p>No garments matched your current filters.</p>
        <button class="btn btn-secondary" id="clearFiltersBtn">Reset Filters</button>
      </div>
    `;
    document.getElementById('clearFiltersBtn')?.addEventListener('click', resetFilters);
    return;
  }

  els.productGrid.innerHTML = items
    .map((p) => {
      const isSaved = state.wishlist.includes(p.id);
      return `
      <article class="product-card" data-id="${p.id}">
        <div class="product-thumb" data-open-product="${p.id}">
          <img src="${p.image}" alt="${p.name}" loading="lazy" />
          ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
          <button
            class="wishlist-btn ${isSaved ? 'saved' : ''}"
            data-wishlist="${p.id}"
            aria-label="Toggle wishlist for ${p.name}"
          >
            ${isSaved ? '&#9829;' : '&#9825;'}
          </button>
          <div class="quick-add-bar" data-stop-open="true">
            <span class="quick-add-label">Quick Add</span>
            <div class="quick-sizes">
              ${p.sizes
                .map((s) => {
                  const left = p.stockBySize?.[s] ?? 0;
                  return `<button class="quick-size-btn" data-quick-add="${p.id}" data-size="${s}" ${
                    left <= 0 ? 'disabled' : ''
                  }>${s}</button>`;
                })
                .join('')}
            </div>
          </div>
        </div>
        <div class="product-info">
          <div class="product-meta-row">
            <span>${p.category}</span>
            <span>&#9733; ${p.rating.toFixed(1)} (${p.reviewCount})</span>
          </div>
          <h3 class="product-title" data-open-product="${p.id}">${p.name}</h3>
          <div class="product-price-row">
            <strong>${money(p.price)}</strong>
            ${p.compareAtPrice ? `<span class="price-compare">${money(p.compareAtPrice)}</span>` : ''}
          </div>
          <div class="swatch-row">
            ${p.colors
              .map((c) => `<span class="swatch-dot" title="${c.name}" style="background:${c.hex}"></span>`)
              .join('')}
          </div>
        </div>
      </article>
    `;
    })
    .join('');

  els.productGrid.querySelectorAll('[data-open-product]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-stop-open]') || e.target.closest('[data-wishlist]')) return;
      openProductModal(el.dataset.openProduct);
    });
  });

  els.productGrid.querySelectorAll('[data-wishlist]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const added = toggleWishlist(btn.dataset.wishlist);
      updateHeaderCounters();
      renderProducts();
      toast(added ? 'Saved to wishlist' : 'Removed from wishlist');
    });
  });

  els.productGrid.querySelectorAll('[data-quick-add]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const product = state.products.find((p) => p.id === btn.dataset.quickAdd);
      if (!product) return;
      try {
        addToCart(product, btn.dataset.size, product.colors[0]?.name, 1);
        updateHeaderCounters();
        renderCart();
        openCart();
        toast(`Added ${product.name} (${btn.dataset.size}) to bag`);
      } catch (err) {
        toast(err.message, true);
      }
    });
  });
}

async function loadCatalog() {
  try {
    const data = await api.getProducts({
      category: state.filters.category,
      gender: state.filters.gender,
      size: state.filters.size,
      sort: state.filters.sort,
      search: state.filters.search
    });
    state.products = data.products;
    state.categories = data.categories;
    renderCategories();
    renderProducts();
  } catch (err) {
    els.productGrid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <p>Unable to load catalog from backend (${err.message}).</p>
        <p style="font-size:13px;">Start the backend server on port 5000 and refresh.</p>
      </div>
    `;
  }
}

function resetFilters() {
  state.filters = {
    category: 'All',
    gender: 'All',
    size: '',
    sort: 'featured',
    search: '',
    wishlistOnly: false
  };
  els.searchInput.value = '';
  els.sizeFilter.value = '';
  els.sortSelect.value = 'featured';
  document.querySelectorAll('.nav-link').forEach((n) => {
    n.classList.toggle('active', n.dataset.gender === 'All' && n.dataset.category === 'All');
  });
  updateHeaderCounters();
  loadCatalog();
}

// Product Detail Modal
function openProductModal(productId) {
  const p = state.products.find((item) => item.id === productId);
  if (!p) return;

  let selectedColor = p.colors[0]?.name || 'Default';
  let selectedSize = p.sizes.find((s) => (p.stockBySize?.[s] ?? 0) > 0) || p.sizes[0];

  const renderModal = () => {
    const stockLeft = p.stockBySize?.[selectedSize] ?? 0;
    els.productModalContent.innerHTML = `
      <img class="product-modal-img" src="${p.image}" alt="${p.name}" />
      <div>
        <span class="eyebrow">${p.gender} · ${p.category}</span>
        <h2 class="modal-title" id="modalProductName">${p.name}</h2>
        <div class="product-price-row" style="margin-bottom:14px;">
          <strong style="font-size:18px;">${money(p.price)}</strong>
          ${p.compareAtPrice ? `<span class="price-compare">${money(p.compareAtPrice)}</span>` : ''}
          <span style="margin-left:auto;color:var(--muted);font-size:13px;">
            &#9733; ${p.rating.toFixed(1)} (${p.reviewCount} reviews)
          </span>
        </div>
        <p style="margin:0 0 12px;color:var(--muted);">${p.description}</p>

        <span class="option-label">Color: ${selectedColor}</span>
        <div class="color-chip-row">
          ${p.colors
            .map(
              (c) => `
            <button class="color-chip ${selectedColor === c.name ? 'selected' : ''}" data-color="${c.name}">
              <span class="swatch-dot" style="background:${c.hex}"></span>
              <span>${c.name}</span>
            </button>
          `
            )
            .join('')}
        </div>

        <span class="option-label">
          Size: ${selectedSize}
          <span style="font-weight:400;text-transform:none;letter-spacing:0;color:var(--muted);">
            (${stockLeft > 0 ? `${stockLeft} in stock` : 'Out of stock'})
          </span>
        </span>
        <div class="size-grid">
          ${p.sizes
            .map((s) => {
              const left = p.stockBySize?.[s] ?? 0;
              return `<button class="size-chip ${selectedSize === s ? 'selected' : ''}" data-size="${s}" ${
                left <= 0 ? 'disabled' : ''
              }>${s}</button>`;
            })
            .join('')}
        </div>

        <div style="margin-top:22px;display:flex;gap:10px;">
          <button class="btn btn-primary" style="flex:1;" id="modalAddToCartBtn" ${stockLeft <= 0 ? 'disabled' : ''}>
            ${stockLeft > 0 ? `Add to Bag — ${money(p.price)}` : 'Sold Out'}
          </button>
        </div>

        <div class="spec-box">
          <div><strong>Fabric:</strong> ${p.fabric}</div>
          <div><strong>Care:</strong> ${p.care}</div>
        </div>
      </div>
    `;

    els.productModalContent.querySelectorAll('[data-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedColor = btn.dataset.color;
        renderModal();
      });
    });

    els.productModalContent.querySelectorAll('[data-size]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedSize = btn.dataset.size;
        renderModal();
      });
    });

    document.getElementById('modalAddToCartBtn')?.addEventListener('click', () => {
      try {
        addToCart(p, selectedSize, selectedColor, 1);
        updateHeaderCounters();
        renderCart();
        els.productModalBackdrop.hidden = true;
        openCart();
        toast(`Added ${p.name} (${selectedSize}) to bag`);
      } catch (err) {
        toast(err.message, true);
      }
    });
  };

  renderModal();
  els.productModalBackdrop.hidden = false;
}

// Shopping Bag Drawer
function openCart() {
  renderCart();
  els.cartBackdrop.hidden = false;
  els.cartDrawer.hidden = false;
}

function closeCart() {
  els.cartBackdrop.hidden = true;
  els.cartDrawer.hidden = true;
}

function renderCart() {
  const totals = computeCartTotals();
  const pct = Math.min(100, Math.round(((150 - totals.freeShippingRemaining) / 150) * 100));

  els.shippingProgress.innerHTML =
    totals.freeShippingRemaining === 0 && state.cart.length > 0
      ? `<strong>You've unlocked complimentary express shipping.</strong>`
      : `Add <strong>${money(totals.freeShippingRemaining)}</strong> more for complimentary express shipping
         <div class="progress-track"><div class="progress-fill" style="width:${state.cart.length ? pct : 0}%"></div></div>`;

  if (state.cart.length === 0) {
    els.cartItemsContainer.innerHTML = `
      <div class="empty-state">
        <p>Your shopping bag is currently empty.</p>
        <button class="btn btn-secondary" id="emptyContinueBtn">Continue Shopping</button>
      </div>
    `;
    document.getElementById('emptyContinueBtn')?.addEventListener('click', closeCart);
    els.cartFooter.hidden = true;
    return;
  }

  els.cartFooter.hidden = false;
  els.cartItemsContainer.innerHTML = state.cart
    .map(
      (item, idx) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" />
        <div>
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-meta">${item.color} · Size ${item.size} · ${money(item.price)}</div>
          <div class="cart-item-actions">
            <div class="qty-control">
              <button data-qty-dec="${idx}" aria-label="Decrease quantity">-</button>
              <span>${item.quantity}</span>
              <button data-qty-inc="${idx}" aria-label="Increase quantity">+</button>
            </div>
            <strong>${money(item.price * item.quantity)}</strong>
            <button class="remove-link" data-remove="${idx}">Remove</button>
          </div>
        </div>
      </div>
    `
    )
    .join('');

  els.cartItemsContainer.querySelectorAll('[data-qty-dec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateCartQty(Number(btn.dataset.qtyDec), -1);
      updateHeaderCounters();
      renderCart();
    });
  });

  els.cartItemsContainer.querySelectorAll('[data-qty-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateCartQty(Number(btn.dataset.qtyInc), 1);
      updateHeaderCounters();
      renderCart();
    });
  });

  els.cartItemsContainer.querySelectorAll('[data-remove]').forEach((btn) => {
    btn.addEventListener('click', () => {
      removeFromCart(Number(btn.dataset.remove));
      updateHeaderCounters();
      renderCart();
    });
  });

  els.promoInput.value = state.promo?.code || '';
  els.promoMessage.textContent = state.promo ? `${state.promo.code} applied (${state.promo.label})` : '';
  els.promoMessage.className = `promo-message ${state.promo ? 'ok' : ''}`;

  els.cartTotals.innerHTML = `
    <div class="totals-row"><span>Subtotal</span><span>${money(totals.subtotal)}</span></div>
    ${
      totals.discount > 0
        ? `<div class="totals-row" style="color:var(--success);"><span>Discount (${state.promo.code})</span><span>-${money(totals.discount)}</span></div>`
        : ''
    }
    <div class="totals-row"><span>Shipping</span><span>${totals.shipping === 0 ? 'Complimentary' : money(totals.shipping)}</span></div>
    <div class="totals-row"><span>Estimated Tax (8%)</span><span>${money(totals.tax)}</span></div>
    <div class="totals-row grand"><span>Total</span><span>${money(totals.total)}</span></div>
  `;
}

// Checkout Modal
function openCheckoutModal() {
  if (state.cart.length === 0) return;
  closeCart();
  const totals = computeCartTotals();

  els.checkoutModalContent.innerHTML = `
    <span class="eyebrow">SECURE CHECKOUT</span>
    <h2 class="modal-title" id="checkoutModalTitle">Shipping &amp; Order Review</h2>
    <form id="checkoutForm" class="form-stack">
      <div class="field-row">
        <div class="field">
          <label for="shipName">Full Name</label>
          <input id="shipName" required value="${state.user?.name || ''}" placeholder="Elena Vance" />
        </div>
        <div class="field">
          <label for="shipEmail">Email</label>
          <input id="shipEmail" type="email" required value="${state.user?.email || ''}" placeholder="elena@example.com" />
        </div>
      </div>
      <div class="field">
        <label for="shipAddress">Street Address</label>
        <input id="shipAddress" required placeholder="412 Mercer Street, Apt 4B" />
      </div>
      <div class="field-row">
        <div class="field">
          <label for="shipCity">City</label>
          <input id="shipCity" required placeholder="New York" />
        </div>
        <div class="field">
          <label for="shipPostal">Postal Code</label>
          <input id="shipPostal" required placeholder="10013" />
        </div>
      </div>
      <div class="totals-list" style="background:var(--surface);padding:14px;border-radius:6px;margin:4px 0;">
        <div class="totals-row"><span>Items (${state.cart.reduce((s, i) => s + i.quantity, 0)})</span><span>${money(totals.subtotal)}</span></div>
        ${totals.discount > 0 ? `<div class="totals-row" style="color:var(--success);"><span>Promo (${state.promo.code})</span><span>-${money(totals.discount)}</span></div>` : ''}
        <div class="totals-row"><span>Shipping</span><span>${totals.shipping === 0 ? 'Complimentary' : money(totals.shipping)}</span></div>
        <div class="totals-row"><span>Tax</span><span>${money(totals.tax)}</span></div>
        <div class="totals-row grand"><span>Order Total</span><span>${money(totals.total)}</span></div>
      </div>
      <button type="submit" class="btn btn-primary btn-block" id="placeOrderBtn">
        Place Order — ${money(totals.total)}
      </button>
    </form>
  `;

  els.checkoutModalBackdrop.hidden = false;

  document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('placeOrderBtn');
    btn.disabled = true;
    btn.textContent = 'Processing Order...';

    try {
      const { order } = await api.createOrder({
        items: state.cart.map((i) => ({
          productId: i.productId,
          size: i.size,
          color: i.color,
          quantity: i.quantity
        })),
        shipping: {
          fullName: document.getElementById('shipName').value,
          email: document.getElementById('shipEmail').value,
          address: document.getElementById('shipAddress').value,
          city: document.getElementById('shipCity').value,
          postalCode: document.getElementById('shipPostal').value,
          country: 'United States'
        },
        promoCode: state.promo?.code || undefined
      });

      clearCart();
      updateHeaderCounters();
      await loadCatalog();

      els.checkoutModalContent.innerHTML = `
        <span class="eyebrow" style="color:var(--success);">ORDER CONFIRMED</span>
        <h2 class="modal-title">Thank you, ${order.shipping.fullName}</h2>
        <p style="color:var(--muted);margin-top:0;">
          Your order <strong>${order.orderNumber}</strong> has been confirmed and inventory reserved.
        </p>
        <div class="order-card">
          ${order.items
            .map(
              (item) => `
            <div class="totals-row" style="margin-bottom:6px;">
              <span>${item.quantity} &times; ${item.name} (${item.size}, ${item.color})</span>
              <span>${money(item.lineTotal)}</span>
            </div>
          `
            )
            .join('')}
          <div class="totals-row grand">
            <span>Total Paid</span>
            <span>${money(order.pricing.total)}</span>
          </div>
        </div>
        <button class="btn btn-primary btn-block" id="doneCheckoutBtn">Continue Shopping</button>
      `;
      document.getElementById('doneCheckoutBtn').addEventListener('click', () => {
        els.checkoutModalBackdrop.hidden = true;
      });
      toast(`Order ${order.orderNumber} confirmed!`);
    } catch (err) {
      toast(err.message, true);
      btn.disabled = false;
      btn.textContent = `Place Order — ${money(totals.total)}`;
    }
  });
}

// Account & Orders Modal
async function openAccountModal(defaultTab = 'auth') {
  els.accountModalBackdrop.hidden = false;

  if (state.user) {
    els.accountModalContent.innerHTML = `
      <span class="eyebrow">CLIENT PROFILE</span>
      <h2 class="modal-title" id="accountModalTitle">${state.user.name}</h2>
      <p style="color:var(--muted);margin-top:0;">${state.user.email}</p>
      <div style="display:flex;justify-content:space-between;align-items:center;margin:18px 0 12px;">
        <h3 style="margin:0;font-size:16px;">Order History</h3>
        <button class="btn btn-secondary" id="logoutBtn" style="padding:7px 14px;">Sign Out</button>
      </div>
      <div id="userOrdersList"><p style="color:var(--muted);">Loading orders...</p></div>
    `;

    document.getElementById('logoutBtn').addEventListener('click', () => {
      setAuth(null, null);
      updateHeaderCounters();
      openAccountModal('auth');
      toast('Signed out');
    });

    try {
      const { orders } = await api.getOrders();
      const container = document.getElementById('userOrdersList');
      if (!orders.length) {
        container.innerHTML = `<p style="color:var(--muted);">You haven't placed an order yet.</p>`;
      } else {
        container.innerHTML = orders
          .map(
            (o) => `
          <div class="order-card">
            <div class="order-card-head">
              <span>${o.orderNumber}</span>
              <span>${money(o.pricing.total)}</span>
            </div>
            <div style="font-size:12.5px;color:var(--muted);margin-bottom:6px;">
              ${new Date(o.createdAt).toLocaleDateString()} · ${o.status}
            </div>
            <div style="font-size:13px;">
              ${o.items.map((i) => `${i.quantity}x ${i.name} (${i.size})`).join(', ')}
            </div>
          </div>
        `
          )
          .join('');
      }
    } catch (err) {
      document.getElementById('userOrdersList').innerHTML = `<p style="color:var(--danger);">${err.message}</p>`;
    }
    return;
  }

  let tab = defaultTab;
  const renderGuestModal = () => {
    els.accountModalContent.innerHTML = `
      <span class="eyebrow">CLIENT SERVICES</span>
      <h2 class="modal-title" id="accountModalTitle">Account &amp; Orders</h2>
      <div class="tab-row">
        <button class="tab-btn ${tab === 'auth' ? 'active' : ''}" data-tab="auth">Sign In</button>
        <button class="tab-btn ${tab === 'register' ? 'active' : ''}" data-tab="register">Create Account</button>
        <button class="tab-btn ${tab === 'lookup' ? 'active' : ''}" data-tab="lookup">Track Order</button>
      </div>

      ${
        tab === 'auth'
          ? `
        <form id="loginForm" class="form-stack">
          <div class="field"><label>Email</label><input id="loginEmail" type="email" required /></div>
          <div class="field"><label>Password</label><input id="loginPassword" type="password" required /></div>
          <button class="btn btn-primary btn-block" type="submit">Sign In</button>
        </form>
      `
          : tab === 'register'
            ? `
        <form id="registerForm" class="form-stack">
          <div class="field"><label>Full Name</label><input id="regName" required /></div>
          <div class="field"><label>Email</label><input id="regEmail" type="email" required /></div>
          <div class="field"><label>Password (6+ chars)</label><input id="regPassword" type="password" minlength="6" required /></div>
          <button class="btn btn-primary btn-block" type="submit">Create Account</button>
        </form>
      `
            : `
        <form id="lookupForm" class="form-stack">
          <div class="field"><label>Order Number</label><input id="lookupOrderNum" placeholder="AV-123456" required /></div>
          <div class="field"><label>Order Email</label><input id="lookupEmail" type="email" required /></div>
          <button class="btn btn-primary btn-block" type="submit">Find Order</button>
        </form>
        <div id="lookupResult" style="margin-top:16px;"></div>
      `
      }
    `;

    els.accountModalContent.querySelectorAll('[data-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        tab = b.dataset.tab;
        renderGuestModal();
      });
    });

    document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const { user, token } = await api.login({
          email: document.getElementById('loginEmail').value,
          password: document.getElementById('loginPassword').value
        });
        setAuth(user, token);
        updateHeaderCounters();
        toast(`Welcome back, ${user.name}`);
        openAccountModal();
      } catch (err) {
        toast(err.message, true);
      }
    });

    document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const { user, token } = await api.register({
          name: document.getElementById('regName').value,
          email: document.getElementById('regEmail').value,
          password: document.getElementById('regPassword').value
        });
        setAuth(user, token);
        updateHeaderCounters();
        toast(`Account created for ${user.name}`);
        openAccountModal();
      } catch (err) {
        toast(err.message, true);
      }
    });

    document.getElementById('lookupForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const { orders } = await api.getOrders({
          orderNumber: document.getElementById('lookupOrderNum').value,
          email: document.getElementById('lookupEmail').value
        });
        const box = document.getElementById('lookupResult');
        if (!orders.length) {
          box.innerHTML = `<p style="color:var(--muted);">No matching order found.</p>`;
          return;
        }
        const o = orders[0];
        box.innerHTML = `
          <div class="order-card">
            <div class="order-card-head"><span>${o.orderNumber}</span><span>${o.status}</span></div>
            <div style="font-size:13px;">${o.items.map((i) => `${i.quantity}x ${i.name} (${i.size})`).join(', ')}</div>
            <div style="margin-top:6px;font-weight:600;">Total: ${money(o.pricing.total)}</div>
          </div>
        `;
      } catch (err) {
        toast(err.message, true);
      }
    });
  };

  renderGuestModal();
}

// Event Wiring
function bindEvents() {
  document.querySelectorAll('.nav-link').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-link').forEach((n) => n.classList.remove('active'));
      btn.classList.add('active');
      state.filters.gender = btn.dataset.gender;
      state.filters.category = btn.dataset.category;
      state.filters.wishlistOnly = false;
      updateHeaderCounters();
      loadCatalog();
      document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
    });
  });

  document.getElementById('resetHomeBtn').addEventListener('click', resetFilters);
  document.getElementById('heroOuterwearBtn').addEventListener('click', () => {
    state.filters.category = 'Outerwear';
    state.filters.gender = 'All';
    loadCatalog();
    document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
  });

  let searchTimer;
  els.searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.filters.search = els.searchInput.value.trim();
      loadCatalog();
    }, 220);
  });

  els.sizeFilter.addEventListener('change', () => {
    state.filters.size = els.sizeFilter.value;
    loadCatalog();
  });

  els.sortSelect.addEventListener('change', () => {
    state.filters.sort = els.sortSelect.value;
    loadCatalog();
  });

  els.wishlistFilterBtn.addEventListener('click', () => {
    state.filters.wishlistOnly = !state.filters.wishlistOnly;
    updateHeaderCounters();
    renderProducts();
    document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('openCartBtn').addEventListener('click', openCart);
  document.getElementById('closeCartBtn').addEventListener('click', closeCart);
  els.cartBackdrop.addEventListener('click', closeCart);
  document.getElementById('checkoutBtn').addEventListener('click', openCheckoutModal);

  els.promoForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const code = els.promoInput.value.trim();
    if (!code) {
      savePromo(null);
      renderCart();
      return;
    }
    const { subtotal } = computeCartTotals();
    try {
      const { promo } = await api.validatePromo(code, subtotal);
      savePromo(promo);
      renderCart();
      toast(`Promo ${promo.code} applied!`);
    } catch (err) {
      els.promoMessage.textContent = err.message;
      els.promoMessage.className = 'promo-message err';
    }
  });

  els.accountBtn.addEventListener('click', () => openAccountModal('auth'));
  document.getElementById('footerTrackOrderBtn').addEventListener('click', () => openAccountModal('lookup'));
  document.getElementById('footerAccountBtn').addEventListener('click', () => openAccountModal('auth'));

  document.querySelectorAll('[data-footer-cat]').forEach((link) => {
    link.addEventListener('click', () => {
      state.filters.category = link.dataset.footerCat;
      state.filters.gender = 'All';
      loadCatalog();
    });
  });

  document.getElementById('closeProductModal').addEventListener('click', () => {
    els.productModalBackdrop.hidden = true;
  });
  els.productModalBackdrop.addEventListener('click', (e) => {
    if (e.target === els.productModalBackdrop) els.productModalBackdrop.hidden = true;
  });

  document.getElementById('closeCheckoutModal').addEventListener('click', () => {
    els.checkoutModalBackdrop.hidden = true;
  });

  document.getElementById('closeAccountModal').addEventListener('click', () => {
    els.accountModalBackdrop.hidden = true;
  });
  els.accountModalBackdrop.addEventListener('click', (e) => {
    if (e.target === els.accountModalBackdrop) els.accountModalBackdrop.hidden = true;
  });

  document.getElementById('newsletterForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('newsletterEmail');
    try {
      const res = await api.subscribeNewsletter(input.value);
      input.value = '';
      toast(res.message);
    } catch (err) {
      toast(err.message, true);
    }
  });
}

async function checkApiHealth() {
  try {
    await api.health();
    els.apiStatusIndicator.textContent = 'API Connected';
    els.apiStatusIndicator.className = 'api-status online';
  } catch {
    els.apiStatusIndicator.textContent = 'API Offline (Start backend on :5000)';
    els.apiStatusIndicator.className = 'api-status offline';
  }
}

async function init() {
  bindEvents();
  await refreshSession();
  updateHeaderCounters();
  await Promise.all([checkApiHealth(), loadCatalog()]);
}

init();
