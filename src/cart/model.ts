// The cart domain: types and pure rules. No library code here, so all three adapters share it.

export interface Product {
  id: string;
  name: string;
  price: number;
}

export interface CartLine extends Product {
  qty: number;
}

export interface CartSummary {
  count: number;
  subtotal: number;
  discount: number;
  total: number;
}

export interface PromoState {
  /** The code that is applied right now (normalized), or null. */
  code: string | null;
  /** Why the last applyPromo() call was rejected, or null. */
  error: string | null;
}

export interface CartActions {
  add(product: Product): void;
  setQty(id: string, qty: number): void;
  remove(id: string): void;
  applyPromo(input: string): void;
  removePromo(): void;
  clear(): void;
}

export const MAX_QTY = 10;

export const PRODUCTS: readonly Product[] = [
  { id: 'tea', name: 'Green tea', price: 12 },
  { id: 'mug', name: 'Mug', price: 18 },
  { id: 'kettle', name: 'Kettle', price: 45 },
  { id: 'filters', name: 'Paper filters', price: 4 },
];

interface PromoRule {
  kind: 'percent' | 'fixed';
  value: number;
  minSubtotal: number;
}

const PROMO_RULES: Record<string, PromoRule> = {
  SAVE10: { kind: 'percent', value: 10, minSubtotal: 0 },
  MINUS15: { kind: 'fixed', value: 15, minSubtotal: 50 },
};

export function normalizePromoCode(input: string): string {
  return input.trim().toUpperCase();
}

/**
 * The quantity a line should get, or null when the input is not a number at all
 * (then the call is ignored). 0 means "remove the line".
 */
export function clampQty(qty: number): number | null {
  if (!Number.isFinite(qty)) return null;
  return Math.min(MAX_QTY, Math.max(0, Math.floor(qty)));
}

export function subtotalOf(lines: readonly CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.price * line.qty, 0);
}

/** null when `code` can be applied to a cart with this subtotal, otherwise the message for the user. */
export function promoError(code: string, subtotal: number): string | null {
  if (!code) return 'Enter a promo code';
  const rule = PROMO_RULES[code];
  if (!rule) return `Unknown code ${code}`;
  if (subtotal < rule.minSubtotal) return `${code} needs a subtotal of $${rule.minSubtotal}`;
  return null;
}

/**
 * The discount is derived, not stored: if the subtotal drops below the minimum,
 * the code stays applied but gives nothing until the subtotal grows back.
 */
export function summarize(lines: readonly CartLine[], promoCode: string | null): CartSummary {
  const count = lines.reduce((sum, line) => sum + line.qty, 0);
  const subtotal = subtotalOf(lines);
  let discount = 0;
  const rule = promoCode ? PROMO_RULES[promoCode] : undefined;
  if (rule && promoError(promoCode!, subtotal) === null) {
    discount = rule.kind === 'percent' ? Math.round(subtotal * rule.value) / 100 : rule.value;
    discount = Math.min(discount, subtotal);
  }
  return { count, subtotal, discount, total: Math.round((subtotal - discount) * 100) / 100 };
}

export const formatMoney = (value: number): string => `$${value.toFixed(2)}`;
