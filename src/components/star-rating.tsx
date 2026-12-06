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

// TODO: a custom field that RHF can control.
//   - radiogroup `Rating` with aria-invalid / aria-describedby from props;
//   - five radio buttons `1 star`, `2 stars` … with aria-checked;
//   - a click reports the number through onChange, leaving a star calls onBlur;
//   - forward `ref` to the first star.
export function StarRating({ value }: StarRatingProps): ReactElement {
  return (
    <div role="radiogroup" aria-label="Rating">
      {STARS.map((star) => (
        <button key={star} type="button" role="radio" aria-label={star === 1 ? '1 star' : `${star} stars`}>
          {star <= value ? '★' : '☆'}
        </button>
      ))}
    </div>
  );
}
