import type { ReactElement } from 'react';

export interface CouponFieldProps {
  onApply: (code: string) => void;
}

// TODO: move the coupon input from App.tsx here.
// The draft text and the "Unknown coupon" error are needed only by this field.
// The parent learns about a coupon only when a valid code is applied.
export function CouponField(_props: CouponFieldProps): ReactElement | null {
  return null;
}
