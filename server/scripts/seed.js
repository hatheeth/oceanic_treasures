
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import '../src/config/env.js';
import { connectDB } from '../src/config/db.js';
import Product, { MATERIALS, COLLECTIONS } from '../src/models/Product.js';
import Order from '../src/models/Order.js';
import User from '../src/models/User.js';
import Counter from '../src/models/Counter.js';

const reset = process.argv.includes('--reset');
const { ADMIN_EMAIL, ADMIN_PASSWORD, SEED_CUSTOMER_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 10) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters) in .env before seeding');
  process.exit(1);
}

let seedProducts;
try {
  ({ products: seedProducts } = await import('./seedProducts.js'));
} catch (err) {
  console.error('Could not load scripts/seedProducts.js. Copy client-react/src/data/products.js there first.');
  console.error(err.message);
  process.exit(1);
}

// PROPOSED TAGGING (edit freely, then run `npm run seed -- --reset`)
//   material    = what it is made of (the chips on the shop page)
//   collections = where it is shown (header links: ornaments, home-decor, gifts, dining)
const TAGS = {
  prod_001: { material: 'Ceramic', collections: ['home-decor', 'gifts'] },
  prod_002: { material: 'Glass', collections: ['home-decor', 'gifts'] },
  prod_003: { material: 'Ceramic', collections: ['ornaments', 'gifts'] },
  prod_004: { material: 'Stoneware', collections: ['home-decor', 'gifts'] },
  prod_005: { material: 'Ceramic', collections: ['home-decor', 'ornaments'] },
  prod_006: { material: 'Porcelain', collections: ['home-decor', 'gifts'] },
  prod_007: { material: 'Stoneware', collections: ['home-decor'] },
  prod_008: { material: 'Glass', collections: ['ornaments', 'gifts'] },
  prod_009: { material: 'Ceramic', collections: ['ornaments', 'gifts'] },
  prod_010: { material: 'Stoneware', collections: ['dining'] },
  prod_011: { material: 'Seagrass', collections: ['dining'] },
  prod_012: { material: 'Brass', collections: ['home-decor', 'gifts'] },
  prod_013: { material: 'Glass', collections: ['dining'] },
  prod_014: { material: 'Stoneware', collections: ['home-decor'] },
};

// inStock is always calculated from stock; the old `category` field is replaced by material
const products = seedProducts.map(({ category, inStock, ...p }) => {
  const tag = TAGS[p.id];
  if (!tag) {
    console.error(`No tags for ${p.id} (${p.name}). Add it to TAGS in scripts/seed.js`);
    process.exit(1);
  }
  return { ...p, ...tag, inStock: p.stock > 0 };
});
const bad = products.find((p) => !MATERIALS.includes(p.material) || p.collections.some((c) => !COLLECTIONS.includes(c)));
if (bad) {
  console.error(`"${bad.name}" has an unknown material or collection (see MATERIALS and COLLECTIONS in src/models/Product.js)`);
  process.exit(1);
}

await connectDB();
const write = (doc) => (reset ? { $set: doc } : { $setOnInsert: doc });

for (const p of products) {
  // --reset also removes the old `category` field left over from the first seed
  await Product.updateOne({ id: p.id }, reset ? { $set: p, $unset: { category: '' } } : { $setOnInsert: p }, { upsert: true });
}

const upsertUser = async (email, data, password) => {
  if (await User.exists({ email })) return User.findOne({ email });
  return User.create({ email, ...data, passwordHash: await bcrypt.hash(password, 12) });
};
await upsertUser(ADMIN_EMAIL.toLowerCase(), { firstName: 'Store', lastName: 'Admin', role: 'admin' }, ADMIN_PASSWORD);
const emma = SEED_CUSTOMER_PASSWORD
  ? await upsertUser('emma.wilson@example.com', { firstName: 'Emma', lastName: 'Wilson', phone: '' }, SEED_CUSTOMER_PASSWORD)
  : null;

const item = (id) => {
  const p = products.find((x) => x.id === id);
  return { id: p.id, name: p.name, category: p.material, finish: p.finish, price: p.price, quantity: 1, image: p.images[0] || '' };
};
await Order.updateOne(
  { id: 'WOT-1042' },
  write({
    id: 'WOT-1042', date: new Date('2024-11-25'), user: emma?._id ?? null,
    customerName: 'Emma Wilson', customerEmail: 'emma.wilson@example.com',
    items: [item('prod_001'), item('prod_002')],
    subtotal: 70, shipping: 6, tax: 5.6, total: 81.6, status: 'Confirmed',
    shippingAddress: { name: 'Emma Wilson', street: '128 Seabreeze Avenue, Apt 4', cityStateZip: 'San Francisco, CA 94122', country: 'United States' },
    shippingMethod: 'Standard delivery', estimatedDelivery: '30 Nov - 3 Dec 2024', paymentLast4: '4242',
  }),
  { upsert: true }
);

// Next ids: continue after the highest seeded product, and WOT-1043
const maxProduct = Math.max(...products.map((p) => Number(p.id.replace('prod_', '')) || 0));
await Counter.updateOne({ _id: 'product' }, { $max: { seq: maxProduct } }, { upsert: true });
await Counter.updateOne({ _id: 'order' }, { $max: { seq: 42 } }, { upsert: true });

console.log(`Seeded ${products.length} products${reset ? ' (reset)' : ''}, admin user, sample order WOT-1042${emma ? ', demo customer' : ''}`);
await mongoose.disconnect();