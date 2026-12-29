import { purchases } from '../mocks/purchases.js';
import { products } from '../mocks/products.js';
import { lineTotalPaise } from '../utils/money.js';
import { ApiError, once } from './client.js';

function savePurchase({ supplierId = null, date, items, paidPaise, method }) {
  if (!date) throw new ApiError(400, 'Choose a date');
  if (!items?.length) throw new ApiError(400, 'Add at least one item');

  let totalPaise = 0;
  const lines = items.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    if (!product) throw new ApiError(404, 'Product not found');
    const { qtyMilli, costPricePaise } = item;
    if (!Number.isSafeInteger(qtyMilli) || qtyMilli <= 0) {
      throw new ApiError(400, `Enter a quantity for ${product.name}`);
    }
    if (product.unit === 'piece' && qtyMilli % 1000 !== 0) {
      throw new ApiError(400, `${product.name} is bought in whole pieces`);
    }
    if (!Number.isSafeInteger(costPricePaise) || costPricePaise < 0) {
      throw new ApiError(400, `Enter a cost for ${product.name}`);
    }
    totalPaise += lineTotalPaise(costPricePaise, qtyMilli);
    return { product, item };
  });

  if (!Number.isSafeInteger(paidPaise) || paidPaise < 0 || paidPaise > totalPaise) {
    throw new ApiError(400, 'Paid amount is not valid');
  }
  if (paidPaise < totalPaise && !supplierId) {
    throw new ApiError(400, 'Choose a supplier for credit');
  }

  for (const { product, item } of lines) product.stockMilli += item.qtyMilli;

  const purchase = {
    id: crypto.randomUUID(), supplierId, date,
    items: structuredClone(items), totalPaise, paidPaise, method, status: 'active',
  };
  purchases.push(purchase);
  return { data: { id: purchase.id, totalPaise } };
}

export async function createPurchase(body, idempotencyKey) {
  return once('POST /purchases', idempotencyKey, body, () => savePurchase(body));
}
