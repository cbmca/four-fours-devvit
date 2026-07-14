import type { DateKey } from '../shared/api.js';

/**
 * Returns today's date as a 'YYYY-MM-DD' key in UTC.
 */
export function getTodayKey(): DateKey {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Deterministic target number from a date key.
 * Same input always produces the same output — no randomness.
 * Returns an integer between 1 and 100 inclusive.
 */
export function generateTarget(dateKey: DateKey): number {
  let hash = 5381;
  for (const char of dateKey) {
    hash = ((hash << 5) + hash) ^ char.charCodeAt(0);
  }
  return (Math.abs(hash) % 100) + 1;
}
