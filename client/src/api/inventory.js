import { alerts } from '../mocks/inventory.js';
import { respond } from './client.js';

export async function getAlerts() {
  return respond({ data: alerts });
}
