import { customers } from '../mocks/customers.js';
import { respond, fail } from './client.js';

export async function listCustomers({ search = '', page = 1, pageSize = 20 } = {}) {
  const text = search.trim().toLowerCase();
  const size = Math.min(pageSize, 100);
  const found = customers.filter((c) => c.name.toLowerCase().includes(text) || c.phone.includes(text));
  const data = found.slice((page - 1) * size, page * size);
  return respond({ data, meta: { page, pageSize: size, total: found.length } });
}

export async function createCustomer({ name = '', phone = '', address = '' }) {
  const details = { name: name.trim(), phone: phone.trim(), address: address.trim() };
  const invalid = 'Please check the form';
  if (!details.name) return fail(400, invalid, { name: 'Enter a name' });
  if (details.phone && !/^\d{10}$/.test(details.phone)) {
    return fail(400, invalid, { phone: 'Enter 10 digits' });
  }

  // One person must not get two udhaar records.
  const field = details.phone ? 'phone' : 'name';
  const same = customers.find((c) => c[field].toLowerCase() === details[field].toLowerCase());
  if (same) {
    return fail(409, 'This customer may already exist', { [field]: `Already used by ${same.name}` });
  }

  const customer = { id: crypto.randomUUID(), ...details, openingDuePaise: 0, duePaise: 0 };
  customers.push(customer);
  return respond({ data: customer });
}
