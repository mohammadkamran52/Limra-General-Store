import { products } from '../mocks/products.js';
import { respond, fail } from './client.js';

const units = ['piece', 'kg', 'litre'];
const editable = ['name', 'category', 'unit', 'sellingPricePaise', 'reorderLevelMilli', 'active'];
const isWhole = (n) => Number.isSafeInteger(n) && n >= 0;

function check(product) {
  const fields = {};
  if (!product.name?.trim()) fields.name = 'Enter a name';
  if (!product.category?.trim()) fields.category = 'Enter a category';
  if (!units.includes(product.unit)) fields.unit = 'Choose a unit';
  if (!isWhole(product.sellingPricePaise)) fields.sellingPricePaise = 'Enter a valid price';
  if (!isWhole(product.reorderLevelMilli)) fields.reorderLevelMilli = 'Enter a valid quantity';
  if (product.unit === 'piece' && product.reorderLevelMilli % 1000 !== 0) {
    fields.reorderLevelMilli = 'Enter a whole number';
  }
  return fields;
}

// Keep only the fields a page is allowed to set.
const pick = (input) =>
  Object.fromEntries(editable.filter((k) => k in input).map((k) => [k, input[k]]));

export async function listProducts({ search = '', page = 1, pageSize = 20 } = {}) {
  const text = search.trim().toLowerCase();
  const size = Math.min(pageSize, 100);
  const found = products.filter((p) => p.name.toLowerCase().includes(text));
  const data = found.slice((page - 1) * size, page * size);
  return respond({ data, meta: { page, pageSize: size, total: found.length } });
}

export async function createProduct(input) {
  const values = { active: true, ...pick(input) };
  const fields = check(values);
  if (Object.keys(fields).length) return fail(400, 'Please check the form', fields);
  const product = { id: crypto.randomUUID(), ...values, stockMilli: 0, imageUrl: null };
  products.push(product);
  return respond({ data: product });
}

export async function updateProduct(id, changes) {
  const product = products.find((p) => p.id === id);
  if (!product) return fail(404, 'Product not found');
  const next = { ...product, ...pick(changes) };
  const fields = check(next);
  if (next.unit !== product.unit && product.stockMilli > 0) {
    fields.unit = 'Unit cannot change while there is stock';
  }
  if (Object.keys(fields).length) return fail(400, 'Please check the form', fields);
  Object.assign(product, next);
  return respond({ data: product });
}
