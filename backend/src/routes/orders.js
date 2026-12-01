import crypto from 'node:crypto';
import { readDb, writeDb } from '../db.js';
import { getAuthUser } from '../auth.js';
import { PROMO_CODES } from '../data/seed.js';
import { sendJson, parseJsonBody } from '../http-utils.js';

function roundMoney(amount) {
  return Math.round(amount * 100) / 100;
}

export async function handleOrders(req, res, pathname, searchParams) {
  if (req.method === 'POST' && pathname === '/api/orders') {
    const body = await parseJsonBody(req);
    const { items, shipping, promoCode } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return sendJson(res, 400, { error: 'Order must contain at least one item' });
    }

    if (
      !shipping ||
      !String(shipping.fullName || '').trim() ||
      !String(shipping.email || '').includes('@') ||
      !String(shipping.address || '').trim() ||
      !String(shipping.city || '').trim()
    ) {
      return sendJson(res, 400, {
        error: 'Complete shipping details (fullName, email, address, city) are required'
      });
    }

    const db = readDb();
    const lineItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = db.products.find((p) => p.id === item.productId);
      if (!product) {
        return sendJson(res, 404, { error: `Product ${item.productId} not found` });
      }
      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
        return sendJson(res, 400, { error: `Invalid quantity for ${product.name}` });
      }
      const size = item.size || product.sizes[0];
      const available = product.stockBySize?.[size] ?? 0;
      if (available < qty) {
        return sendJson(res, 409, {
          error: `Only ${available} left in size ${size} for ${product.name}`
        });
      }

      const color = item.color || product.colors[0]?.name || 'Default';
      const lineTotal = roundMoney(product.price * qty);
      subtotal = roundMoney(subtotal + lineTotal);

      lineItems.push({
        productId: product.id,
        name: product.name,
        image: product.image,
        size,
        color,
        unitPrice: product.price,
        quantity: qty,
        lineTotal
      });
    }

    let discount = 0;
    let appliedPromo = null;
    if (promoCode) {
      const promo = PROMO_CODES[String(promoCode).trim().toUpperCase()];
      if (!promo) {
        return sendJson(res, 400, { error: 'Invalid promo code' });
      }
      if (subtotal < promo.minSubtotal) {
        return sendJson(res, 400, {
          error: `Promo ${promo.code} requires a minimum subtotal of $${promo.minSubtotal}`
        });
      }
      discount = roundMoney((subtotal * promo.value) / 100);
      appliedPromo = promo.code;
    }

    const discountedSubtotal = roundMoney(Math.max(0, subtotal - discount));
    const shippingCost = discountedSubtotal >= 150 ? 0 : 12.0;
    const tax = roundMoney(discountedSubtotal * 0.08);
    const total = roundMoney(discountedSubtotal + shippingCost + tax);

    // Decrement inventory after all validations pass
    for (const line of lineItems) {
      const product = db.products.find((p) => p.id === line.productId);
      product.stockBySize[line.size] -= line.quantity;
    }

    const authUser = getAuthUser(req);
    const orderNumber = `AV-${crypto.randomInt(100000, 999999)}`;
    const order = {
      id: `ord-${crypto.randomBytes(5).toString('hex')}`,
      orderNumber,
      userId: authUser ? authUser.sub : null,
      status: 'Confirmed',
      items: lineItems,
      shipping: {
        fullName: String(shipping.fullName).trim(),
        email: String(shipping.email).trim().toLowerCase(),
        address: String(shipping.address).trim(),
        city: String(shipping.city).trim(),
        postalCode: String(shipping.postalCode || '').trim(),
        country: String(shipping.country || 'United States').trim()
      },
      promoCode: appliedPromo,
      pricing: {
        subtotal,
        discount,
        shippingCost,
        tax,
        total
      },
      createdAt: new Date().toISOString()
    };

    db.orders.unshift(order);
    writeDb(db);

    return sendJson(res, 201, { order });
  }

  if (req.method === 'GET' && pathname === '/api/orders') {
    const authUser = getAuthUser(req);
    const orderNumber = searchParams.get('orderNumber');
    const email = searchParams.get('email')?.trim().toLowerCase();
    const db = readDb();

    if (orderNumber && email) {
      const match = db.orders.filter(
        (o) =>
          o.orderNumber.toLowerCase() === orderNumber.trim().toLowerCase() &&
          o.shipping.email === email
      );
      return sendJson(res, 200, { orders: match });
    }

    if (!authUser) {
      return sendJson(res, 401, { error: 'Sign in or provide orderNumber and email to view orders' });
    }

    const userOrders = db.orders.filter(
      (o) => o.userId === authUser.sub || o.shipping.email === authUser.email
    );
    return sendJson(res, 200, { orders: userOrders });
  }

  return sendJson(res, 404, { error: 'Orders endpoint not found' });
}
