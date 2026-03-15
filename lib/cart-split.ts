import { CartItem } from '../store/cart';
import { MIN_MEALS_PER_DAY } from '../constants/config';

export interface DayGroup {
  deliveryDate: string; // 'YYYY-MM-DD'
  items: CartItem[];
  totalPrice: number;
}

/**
 * Groups cart items by delivery date. Returns one DayGroup per date.
 */
export function splitCartByDate(items: CartItem[]): DayGroup[] {
  const map = new Map<string, CartItem[]>();

  for (const item of items) {
    const existing = map.get(item.deliveryDate) ?? [];
    map.set(item.deliveryDate, [...existing, item]);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([deliveryDate, groupItems]) => ({
      deliveryDate,
      items: groupItems,
      totalPrice: groupItems.reduce(
        (sum, i) => sum + parseFloat(i.price) * i.quantity,
        0
      ),
    }));
}

/**
 * Validates cart groups. Returns an array of error messages (empty = valid).
 */
export function validateCartGroups(groups: DayGroup[]): string[] {
  const errors: string[] = [];
  if (groups.length === 0) {
    errors.push('Your cart is empty.');
    return errors;
  }
  for (const group of groups) {
    const totalMeals = group.items.reduce((sum, i) => sum + i.quantity, 0);
    if (totalMeals < MIN_MEALS_PER_DAY) {
      errors.push(
        `At least ${MIN_MEALS_PER_DAY} meals required for ${group.deliveryDate}. Currently ${totalMeals}.`
      );
    }
  }
  return errors;
}

/**
 * Returns grand total price across all day groups.
 */
export function getCartTotal(groups: DayGroup[]): number {
  return groups.reduce((sum, g) => sum + g.totalPrice, 0);
}
