import { api } from './api.js';

const STORAGE_KEYS = {
  cart: 'av_cart',
  wishlist: 'av_wishlist',
  token: 'av_token',
  user: 'av_user',
  promo: 'av_promo'
};

export const state = {
  products: [],
  categories: ['All'],
  filters: {
    category: 'All',
    gender: 'All',
    size: '',
    sort: 'featured',
    search: '',
    wishlistOnly: false
  },
  cart: JSON.parse(localStorage.getItem(STORAGE_KEYS.cart) || '[]'),
  wishlist: JSON.parse(localStorage.getItem(STORAGE_KEYS.wishlist) || '[]'),
  promo: JSON.parse(localStorage.getItem(STORAGE_KEYS.promo) || 'null'),
  user: JSON.parse(localStorage.getItem(STORAGE_KEYS.user) || 'null')
};

export function saveCart() {
  localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(state.cart));
}

export function saveWishlist() {
  localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(state.wishlist));
}

export function savePromo(promo) {
  state.promo = promo;
  if (promo) {
    localStorage.setItem(STORAGE_KEYS.promo, JSON.stringify(promo));
  } else {
    localStorage.removeItem(STORAGE_KEYS.promo);
  }
}

export function setAuth(user, token) {
  state.user = user;
  if (user && token) {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    localStorage.setItem(STORAGE_KEYS.token, token);
  } else {
    localStorage.removeItem(STORAGE_KEYS.user);
    localStorage.removeItem(STORAGE_KEYS.token);
  }
}

export function addToCart(product, size, color, quantity = 1) {
  const chosenSize = size || product.sizes[0];
  const chosenColor = color || product.colors[0]?.name || 'Default';
  const available = product.stockBySize?.[chosenSize] ?? 0;
  if (available <= 0) {
    throw new Error(`Size ${chosenSize} is currently out of stock`);
  }

  const existing = state.cart.find(
    (item) =>
      item.productId === product.id && item.size === chosenSize && item.color === chosenColor
  );

  if (existing) {
    if (existing.quantity + quantity > available) {
      throw new Error(`Only ${available} available in size ${chosenSize}`);
    }
    existing.quantity += quantity;
  } else {
    state.cart.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size: chosenSize,
      color: chosenColor,
      quantity: Math.min(quantity, available)
    });
  }

  saveCart();
}

export function updateCartQty(index, delta) {
  const item = state.cart[index];
  if (!item) return;
  const nextQty = item.quantity + delta;
  if (nextQty <= 0) {
    state.cart.splice(index, 1);
  } else {
    item.quantity = nextQty;
  }
  saveCart();
}

export function removeFromCart(index) {
  state.cart.splice(index, 1);
  saveCart();
}

export function clearCart() {
  state.cart = [];
  savePromo(null);
  saveCart();
}

export function toggleWishlist(productId) {
  const idx = state.wishlist.indexOf(productId);
  if (idx >= 0) {
    state.wishlist.splice(idx, 1);
  } else {
    state.wishlist.push(productId);
  }
  saveWishlist();
  return idx < 0;
}

export function computeCartTotals() {
  const subtotal = Math.round(
    state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100
  ) / 100;

  let discount = 0;
  if (state.promo && subtotal >= (state.promo.minSubtotal || 0)) {
    discount = Math.round(((subtotal * state.promo.value) / 100) * 100) / 100;
  }

  const afterDiscount = Math.max(0, Math.round((subtotal - discount) * 100) / 100);
  const shipping = afterDiscount === 0 || afterDiscount >= 150 ? 0 : 12;
  const tax = Math.round(afterDiscount * 0.08 * 100) / 100;
  const total = Math.round((afterDiscount + shipping + tax) * 100) / 100;

  return { subtotal, discount, shipping, tax, total, freeShippingRemaining: Math.max(0, 150 - afterDiscount) };
}

export async function refreshSession() {
  if (!localStorage.getItem(STORAGE_KEYS.token)) return;
  try {
    const { user } = await api.me();
    state.user = user;
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  } catch {
    setAuth(null, null);
  }
}
