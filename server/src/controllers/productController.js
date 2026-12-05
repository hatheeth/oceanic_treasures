import Product, { MATERIALS, COLLECTIONS } from '../models/Product.js';
import { nextSeq } from '../models/Counter.js';
import { HttpError, str, round2 } from '../utils/http.js';

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

// Whitelist + validate. `partial` = only validate fields that were sent (for updates).
function clean(body = {}, partial = false) {
  const out = {};
  const has = (k) => body[k] !== undefined;

  if (!partial || has('name')) {
    out.name = str(body.name, 120);
    if (!out.name) throw new HttpError(400, 'Product name is required');
  }
  if (!partial || has('price')) {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price <= 0 || price > 100000) throw new HttpError(400, 'Enter a valid price');
    out.price = round2(price);
  }
  if (!partial || has('material') || has('category')) {
    // `category` is accepted as an alias so an older admin form keeps working
    const material = body.material ?? body.category;
    if (!MATERIALS.includes(material)) throw new HttpError(400, `Material must be one of: ${MATERIALS.join(', ')}`);
    out.material = material;
  }
  if (has('collections')) {
    const list = Array.isArray(body.collections) ? [...new Set(body.collections)] : [];
    if (list.some((c) => !COLLECTIONS.includes(c))) throw new HttpError(400, `Collections must be from: ${COLLECTIONS.join(', ')}`);
    out.collections = list;
  }
  if (!partial || has('stock')) {
    const stock = Number(body.stock);
    if (!Number.isInteger(stock) || stock < 0 || stock > 100000) throw new HttpError(400, 'Stock must be a whole number, 0 or more');
    out.stock = stock;
  }
  if (has('description')) out.description = str(body.description, 2000);
  if (has('finish')) out.finish = str(body.finish, 80);
  if (has('size')) out.size = str(body.size, 120);
  if (has('slug')) out.slug = slugify(str(body.slug, 80));
  if (has('images')) {
    const imgs = Array.isArray(body.images) ? body.images : [];
    if (imgs.length > 10 || imgs.some((u) => typeof u !== 'string' || u.length > 500 || !/^(\/|https:\/\/)/.test(u))) {
      throw new HttpError(400, 'Images must be up to 10 paths starting with / or https://');
    }
    out.images = imgs;
  }
  return out;
}

async function uniqueSlug(base, ignoreId) {
  let slug = base || 'product';
  for (let i = 2; await Product.exists({ slug, ...(ignoreId && { id: { $ne: ignoreId } }) }); i++) slug = `${base}-${i}`;
  return slug;
}

export async function listProducts(req, res) {
  const filter = {};
  const q = str(req.query.q, 80);
  if (q) filter.$or = [{ name: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }];
  const material = MATERIALS.find((m) => m.toLowerCase() === str(req.query.material, 40).toLowerCase());
  if (material) filter.material = material;
  if (COLLECTIONS.includes(req.query.collection)) filter.collections = req.query.collection;
  if (req.query.inStock === 'true') filter.inStock = true;
  res.json(await Product.find(filter).sort({ createdAt: -1 }));
}

export async function getProduct(req, res) {
  const key = str(req.params.id, 120);
  const product = (await Product.findOne({ id: key })) || (await Product.findOne({ slug: key }));
  if (!product) throw new HttpError(404, 'Product not found');
  res.json(product);
}

export async function createProduct(req, res) {
  const data = clean(req.body);
  data.slug = await uniqueSlug(data.slug || slugify(data.name));
  data.id = `prod_${String(await nextSeq('product')).padStart(3, '0')}`;
  res.status(201).json(await Product.create(data));
}

export async function updateProduct(req, res) {
  const product = await Product.findOne({ id: req.params.id });
  if (!product) throw new HttpError(404, 'Product not found');
  const data = clean(req.body, true);
  if (data.slug) data.slug = await uniqueSlug(data.slug, product.id);
  product.set(data);
  res.json(await product.save()); // pre-validate hook keeps inStock in sync with stock
}

export async function deleteProduct(req, res) {
  const result = await Product.deleteOne({ id: req.params.id });
  if (!result.deletedCount) throw new HttpError(404, 'Product not found');
  res.json({ success: true });
}