import { dailyReport } from '../mocks/reports.js';
import { todayIST } from '../utils/date.js';
import { respond } from './client.js';

export async function getDailyReport(date = todayIST()) {
  return respond({ data: { ...dailyReport, date } });
}
