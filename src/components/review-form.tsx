import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type ReactElement } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { reviewsApi } from '../api/reviews';
import { defaultReviewValues, reviewSchema, type ReviewInput, type ReviewValues } from '../review/schema';
import { StarRating } from './star-rating';

export function ReviewForm(): ReactElement {
  const [publishedId, setPublishedId] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReviewInput, unknown, ReviewValues>({
    resolver: zodResolver(reviewSchema),
    // Errors appear after the user leaves a field, then follow every keystroke.
    mode: 'onTouched',
    defaultValues: defaultReviewValues,
  });

  async function onSubmit(values: ReviewValues): Promise<void> {
    setPublishedId(null);
    try {
      const result = await reviewsApi.submitReview(values);
      if (!result.ok) {
        for (const error of result.errors) {
          setError(error.field, { type: 'server', message: error.message });
        }
        return;
      }
      reset();
      setPublishedId(result.id);
    } catch {
      setError('root.server', { type: 'server', message: 'Could not reach the server. Try again.' });
    }
  }

  const describe = (field: keyof ReviewInput) =>
    errors[field] ? { 'aria-invalid': true, 'aria-describedby': `${field}-error` } : {};

  const message = (field: keyof ReviewInput) =>
    errors[field]?.message ? (
      <span id={`${field}-error`} className="error">
        {' '}
        {errors[field].message}
      </span>
    ) : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <p>
        <label>
          Email <input type="email" {...register('email')} {...describe('email')} />
        </label>
        {message('email')}
      </p>
      <p>
        <label>
          {/* Changing check-in re-validates check-out: the rule "after check-in" depends on both. */}
          Check-in <input type="date" {...register('stayFrom', { deps: ['stayTo'] })} {...describe('stayFrom')} />
        </label>
        {message('stayFrom')}
      </p>
      <p>
        <label>
          Check-out <input type="date" {...register('stayTo')} {...describe('stayTo')} />
        </label>
        {message('stayTo')}
      </p>
      <div>
        <Controller
          name="rating"
          control={control}
          render={({ field, fieldState }) => (
            <StarRating
              ref={field.ref}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              invalid={fieldState.invalid}
              describedBy={fieldState.error ? 'rating-error' : undefined}
            />
          )}
        />
        {message('rating')}
      </div>
      <p>
        <label>
          Comment <textarea rows={3} {...register('comment')} {...describe('comment')} />
        </label>
        {message('comment')}
      </p>

      {errors.root?.server ? (
        <p role="alert" className="error">
          {errors.root.server.message}
        </p>
      ) : null}
      {publishedId ? <p role="status">Thanks! Review #{publishedId} is published.</p> : null}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Sending…' : 'Send review'}
      </button>
    </form>
  );
}
