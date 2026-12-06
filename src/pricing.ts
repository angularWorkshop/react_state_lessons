export const TICKET_PRICES = {
  standard: 100,
  student: 50,
  vip: 250,
} as const;

export type TicketType = keyof typeof TICKET_PRICES;

export const COUPONS: Record<string, number> = {
  HALF: 0.5,
  TEAM10: 0.1,
};

export function isKnownCoupon(code: string): boolean {
  return Object.hasOwn(COUPONS, code);
}

// The input keeps the raw string; this turns it into a number of attendees or null.
export function parseAttendees(raw: string): number | null {
  const value = Number(raw);
  if (raw.trim() === '' || !Number.isInteger(value) || value < 1 || value > 10) {
    return null;
  }
  return value;
}

export function calculateTotal(ticket: TicketType, attendees: number, coupon: string | null): number {
  const discount = coupon === null ? 0 : (COUPONS[coupon] ?? 0);
  return Math.round(TICKET_PRICES[ticket] * attendees * (1 - discount));
}
