import type { ReactElement, Ref } from 'react';

interface StarRatingProps {
  value: number;
  onChange: (value: number) => void;
  onBlur: () => void;
  invalid?: boolean;
  describedBy?: string;
  // React 19 passes ref as a regular prop. RHF uses it to focus the field with an error.
  ref?: Ref<HTMLButtonElement>;
}

const STARS = [1, 2, 3, 4, 5];

export function StarRating({ value, onChange, onBlur, invalid, describedBy, ref }: StarRatingProps): ReactElement {
  return (
    <div role="radiogroup" aria-label="Rating" aria-invalid={invalid ? true : undefined} aria-describedby={describedBy}>
      {STARS.map((star) => (
        <button
          key={star}
          ref={star === 1 ? ref : undefined}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={star === 1 ? '1 star' : `${star} stars`}
          onClick={() => onChange(star)}
          onBlur={onBlur}
        >
          {star <= value ? '★' : '☆'}
        </button>
      ))}
    </div>
  );
}
