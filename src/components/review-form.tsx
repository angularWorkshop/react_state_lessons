import { type ReactElement } from 'react';
import { useForm } from 'react-hook-form';

import { reviewsApi } from '../api/reviews';
import { defaultReviewValues, type ReviewInput, type ReviewValues } from '../review/schema';

// TODO: turn this into a real form.
//   - zodResolver(reviewSchema) and mode 'onTouched';
//   - check-out must be re-validated when check-in changes;
//   - the rating: StarRating through <Controller name="rating">, its error under it;
//   - aria-invalid and aria-describedby="<field>-error" on invalid fields;
//   - server answer { ok: false, errors } → setError on each field;
//     a thrown request → setError('root.server', …) with 'Could not reach the server. Try again.' (role="alert");
//   - the button: `Sending…` and disabled while submitting;
//   - after success: reset() and `Thanks! Review #<id> is published.` (role="status").
export function ReviewForm(): ReactElement {
  const { register, handleSubmit } = useForm<ReviewInput, unknown, ReviewValues>({
    defaultValues: defaultReviewValues,
  });

  async function onSubmit(values: ReviewValues): Promise<void> {
    await reviewsApi.submitReview(values);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <p>
        <label>
          Email <input type="email" {...register('email')} />
        </label>
      </p>
      <p>
        <label>
          Check-in <input type="date" {...register('stayFrom')} />
        </label>
      </p>
      <p>
        <label>
          Check-out <input type="date" {...register('stayTo')} />
        </label>
      </p>
      <p>
        <label>
          Comment <textarea rows={3} {...register('comment')} />
        </label>
      </p>

      <button type="submit">Send review</button>
    </form>
  );
}
