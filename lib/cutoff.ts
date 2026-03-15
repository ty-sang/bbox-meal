import { ORDER_CUTOFF_HOUR } from '../constants/config';

/**
 * Returns the cutoff Date for a given delivery date.
 * Cutoff = delivery_date - 1 day @ ORDER_CUTOFF_HOUR:00 local time.
 */
export function getCutoffDate(deliveryDate: Date): Date {
  const cutoff = new Date(deliveryDate);
  cutoff.setDate(cutoff.getDate() - 1);
  cutoff.setHours(ORDER_CUTOFF_HOUR, 0, 0, 0);
  return cutoff;
}

/**
 * Returns true if ordering is still open for the given delivery date.
 */
export function isOrderingOpen(deliveryDate: Date, now = new Date()): boolean {
  return now < getCutoffDate(deliveryDate);
}

/**
 * Returns the number of milliseconds until the cutoff for the given delivery date.
 * Returns 0 if the cutoff has already passed.
 */
export function msUntilCutoff(deliveryDate: Date, now = new Date()): number {
  const diff = getCutoffDate(deliveryDate).getTime() - now.getTime();
  return Math.max(0, diff);
}

/**
 * Returns the next N available delivery dates (dates that are still open for ordering).
 */
export function getAvailableDeliveryDates(count = 7, now = new Date()): Date[] {
  const dates: Date[] = [];
  const cursor = new Date(now);
  cursor.setHours(0, 0, 0, 0);

  while (dates.length < count) {
    cursor.setDate(cursor.getDate() + 1);
    if (isOrderingOpen(new Date(cursor), now)) {
      dates.push(new Date(cursor));
    }
    // Safety break to avoid infinite loop
    if (cursor.getDate() - now.getDate() > 30) break;
  }
  return dates;
}

/**
 * Format a date as 'YYYY-MM-DD' (used as delivery_date key throughout the app).
 */
export function formatDateKey(date: Date): string {
  return date.toISOString().split('T')[0];
}

/**
 * Parse a 'YYYY-MM-DD' string back to a Date (midnight local time).
 */
export function parseDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}
