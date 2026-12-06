import { useState, type ReactElement } from 'react';

import { isKnownCoupon } from '../pricing';

export interface CouponFieldProps {
  onApply: (code: string) => void;
}

// The draft and its error matter only to this field, so they live here.
export function CouponField({ onApply }: CouponFieldProps): ReactElement {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const code = draft.trim().toUpperCase();

  function apply(): void {
    if (!isKnownCoupon(code)) {
      setError('Unknown coupon');
      return;
    }
    onApply(code);
    setDraft('');
  }

  return (
    <div className="row">
      <input
        aria-label="Coupon code"
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          setError(null);
        }}
      />
      <button type="button" onClick={apply} disabled={code === ''}>
        Apply
      </button>
      {error && <span className="error">{error}</span>}
    </div>
  );
}
