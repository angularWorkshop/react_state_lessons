import type { ReactElement } from 'react';

import { calculateTotal, type TicketType } from '../pricing';
import { trackRender } from '../render-tracker';

export interface PriceSummaryProps {
  ticket: TicketType;
  attendees: number | null;
  coupon: string | null;
  onRemoveCoupon: () => void;
}

export function PriceSummary({ ticket, attendees, coupon, onRemoveCoupon }: PriceSummaryProps): ReactElement {
  trackRender('PriceSummary');

  return (
    <section aria-label="Summary">
      <p>Total: {attendees === null ? '—' : `$${calculateTotal(ticket, attendees, coupon)}`}</p>
      {coupon !== null && (
        <p>
          Coupon {coupon} applied{' '}
          <button type="button" onClick={onRemoveCoupon}>
            Remove coupon
          </button>
        </p>
      )}
    </section>
  );
}
