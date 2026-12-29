// All quantities are stored as whole thousandths: 1.5 kg = 1500.

// "1.5" -> 1500. Returns null for bad input. Pieces must be whole.
export function qtyToMilli(text, unit) {
  const m = /^(\d+)(?:\.(\d{1,3}))?$/.exec(String(text).trim());
  if (!m || (unit === 'piece' && m[2])) return null;
  const milli = Number(m[1]) * 1000 + Number((m[2] ?? '').padEnd(3, '0'));
  return Number.isSafeInteger(milli) ? milli : null;
}

const labels = { piece: 'pc', kg: 'kg', litre: 'L' };

export const formatQty = (milli, unit) => `${milli / 1000} ${labels[unit] ?? unit}`;
