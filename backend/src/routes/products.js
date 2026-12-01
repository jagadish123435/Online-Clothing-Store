import crypto from 'node:crypto';
import { readDb, writeDb } from '../db.js';
import { sendJson, parseJsonBody } from '../http-utils.js';

export async function handleProducts(req, res, pathname, searchParams) {
  if (req.method === 'GET' && pathname === '/api/products') {
    const db = readDb();
    let items = [...db.products];

    const category = searchParams.get('category');
    const gender = searchParams.get('gender');
    const search = searchParams.get('search');
    const size = searchParams.get('size');
    const featured = searchParams.get('featured');
    const sort = searchParams.get('sort') || 'featured';

    if (category && category.toLowerCase() !== 'all') {
      items = items.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }

    if (gender && gender.toLowerCase() !== 'all') {
      items = items.filter(
        (p) => p.gender.toLowerCase() === gender.toLowerCase() || p.gender.toLowerCase() === 'unisex'
      );
    }

    if (featured === 'true') {
      items = items.filter((p) => p.featured);
    }

    if (size) {
      items = items.filter((p) => (p.stockBySize?.[size] ?? 0) > 0);
    }

    if (search) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q)
      );
    }

    if (sort === 'price-asc') {
      items.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      items.sort((a, b) => b.price - a.price);
    } else if (sort === 'rating') {
      items.sort((a, b) => b.rating - a.rating);
    } else {
      items.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    const categories = ['All', ...new Set(db.products.map((p) => p.category))];
    return sendJson(res, 200, { products: items, total: items.length, categories });
  }

  if (req.method === 'GET' && pathname.startsWith('/api/products/')) {
    const idOrSlug = decodeURIComponent(pathname.replace('/api/products/', ''));
    const db = readDb();
    const product = db.products.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
    if (!product) {
      return sendJson(res, 404, { error: 'Product not found' });
    }
    return sendJson(res, 200, { product });
  }

  if (req.method === 'POST' && pathname === '/api/products') {
    const body = await parseJsonBody(req);
    const { name, category, gender = 'Unisex', price, description = '', sizes = ['S', 'M', 'L'] } = body;
    if (!name || !category || typeof price !== 'number' || price <= 0) {
      return sendJson(res, 400, { error: 'Valid name, category, and positive price are required' });
    }
    const db = readDb();
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const stockBySize = Object.fromEntries(sizes.map((s) => [s, 10]));
    const newProduct = {
      id: `prod-${crypto.randomBytes(4).toString('hex')}`,
      slug,
      name: String(name).trim(),
      category: String(category).trim(),
      gender,
      price: Number(price.toFixed(2)),
      compareAtPrice: null,
      badge: 'New Arrival',
      rating: 5.0,
      reviewCount: 0,
      featured: false,
      description,
      fabric: body.fabric || '100% Organic Cotton',
      care: body.care || 'Machine wash cold.',
      sizes,
      colors: body.colors || [{ name: 'Black', hex: '#1A1918' }],
      stockBySize,
      image: body.image || 'assets/images/tee.jpg'
    };
    db.products.push(newProduct);
    writeDb(db);
    return sendJson(res, 201, { product: newProduct });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
