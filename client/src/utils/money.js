// All money is stored as whole paise. Rupees are only for input and display.
const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export const formatPaise = (paise) => inr.format(paise / 100);

// "19.99" -> 1999. Returns null for bad input.
export function rupeesToPaise(text) {
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(text).trim());
  if (!m) return null;
  const paise = Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(paise) ? paise : null;
}

// 1999 -> "19.99", to fill an input box
export const paiseToInput = (paise) => (paise / 100).toFixed(2);

export const lineTotalPaise = (pricePaise, qtyMilli) =>
  Math.round((pricePaise * qtyMilli) / 1000);
