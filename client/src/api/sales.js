import { sales } from '../mocks/sales.js';
import { products } from '../mocks/products.js';
import { customers } from '../mocks/customers.js';
import { lineTotalPaise } from '../utils/money.js';
import { ApiError, once, respond, fail } from './client.js';

function saveSale({ customerId = null, items, discountPaise = 0, paidPaise, method }) {
  if (!items?.length) throw new ApiError(400, 'Add at least one item');

  const needed = new Map(); // product -> total quantity asked
  const lines = items.map(({ productId, qtyMilli }) => {
    const product = products.find((p) => p.id === productId && p.active);
    if (!product) throw new ApiError(404, 'Product not found');
    if (!Number.isSafeInteger(qtyMilli) || qtyMilli <= 0) {
      throw new ApiError(400, `Enter a quantity for ${product.name}`);
    }
    if (product.unit === 'piece' && qtyMilli % 1000 !== 0) {
      throw new ApiError(400, `${product.name} is sold in whole pieces`);
    }
    needed.set(product, (needed.get(product) ?? 0) + qtyMilli);
    const pricePaise = product.sellingPricePaise; // never from the page
    return {
      name: product.name, unit: product.unit, qtyMilli, pricePaise,
      linePaise: lineTotalPaise(pricePaise, qtyMilli),
    };
  });

  for (const [product, qty] of needed) {
    if (qty > product.stockMilli) throw new ApiError(409, `Not enough stock of ${product.name}`);
  }

  const sum = lines.reduce((total, line) => total + line.linePaise, 0);
  if (!Number.isSafeInteger(discountPaise) || discountPaise < 0 || discountPaise > sum) {
    throw new ApiError(400, 'Discount is not valid');
  }
  const totalPaise = sum - discountPaise;
  if (!Number.isSafeInteger(paidPaise) || paidPaise < 0 || paidPaise > totalPaise) {
    throw new ApiError(400, 'Paid amount is not valid');
  }
  if (paidPaise < totalPaise && !customerId) {
    throw new ApiError(400, 'Choose a customer for credit');
  }
  const customer = customerId ? customers.find((c) => c.id === customerId) : null;
  if (customerId && !customer) throw new ApiError(404, 'Customer not found');
  if (!['cash', 'upi'].includes(method)) throw new ApiError(400, 'Choose cash or UPI');

  // All checks passed. Only now change the data.
  for (const [product, qty] of needed) product.stockMilli -= qty;

  const sale = {
    id: crypto.randomUUID(),
    invoiceNo: Math.max(0, ...sales.map((s) => s.invoiceNo)) + 1,
    date: new Date().toISOString(),
    customer: customer ? { id: customer.id, name: customer.name } : null,
    items: lines, discountPaise, totalPaise, paidPaise, method, status: 'active',
  };
  sales.push(sale);
  return { data: { id: sale.id, invoiceNo: sale.invoiceNo, totalPaise } };
}

export async function createSale(body, idempotencyKey) {
  return once('POST /sales', idempotencyKey, body, () => saveSale(body));
}

export async function getSale(id) {
  const sale = sales.find((s) => s.id === id);
  if (!sale) return fail(404, 'Sale not found');
  return respond({ data: sale });
}

export async function listSales({ from = '', to = '', page = 1, pageSize = 20 } = {}) {
  // A day is midnight to midnight in India (+05:30).
  const start = from ? Date.parse(`${from}T00:00:00.000+05:30`) : -Infinity;
  const end = to ? Date.parse(`${to}T23:59:59.999+05:30`) : Infinity;
  const size = Math.min(pageSize, 100);
  const found = sales
    .filter((s) => Date.parse(s.date) >= start && Date.parse(s.date) <= end)
    .sort((a, b) => b.invoiceNo - a.invoiceNo); // newest first
  const data = found.slice((page - 1) * size, page * size).map(
    ({ id, invoiceNo, date, customer, totalPaise, paidPaise, method, status }) =>
      ({ id, invoiceNo, date, customer, totalPaise, paidPaise, method, status }),
  );
  return respond({ data, meta: { page, pageSize: size, total: found.length } });
}