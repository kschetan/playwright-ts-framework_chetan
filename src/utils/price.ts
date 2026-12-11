/** Extracts a numeric amount from text such as "$29.99", "Item total: $29.99" or "Tax: $2.40". */
export function parsePrice(text: string | null): number {
  const value = Number((text ?? '').replace(/[^0-9.]/g, ''));
  if (Number.isNaN(value)) throw new Error(`Could not parse a price from "${text}"`);
  return value;
}

/** Rounds to 2 decimals the way the app displays currency. */
export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}
