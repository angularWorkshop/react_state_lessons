import { z } from 'zod';

export const reviewSchema = z
  .object({
    email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email')),
    stayFrom: z.string().min(1, 'Choose the check-in date'),
    stayTo: z.string().min(1, 'Choose the check-out date'),
    // 0 means "not rated yet". A number (not undefined) keeps the type check passing,
    // so the object-level rules below still run when the rating is missing.
    rating: z.number().int().min(1, 'Rate your stay').max(5),
    comment: z.string().trim().max(500, 'Keep it under 500 characters'),
  })
  .superRefine((review, ctx) => {
    // ISO dates (yyyy-mm-dd) compare correctly as strings.
    if (review.stayFrom && review.stayTo && review.stayTo <= review.stayFrom) {
      ctx.addIssue({ code: 'custom', path: ['stayTo'], message: 'Check-out must be after check-in' });
    }
    if (review.rating >= 1 && review.rating <= 2 && review.comment.length < 20) {
      ctx.addIssue({
        code: 'custom',
        path: ['comment'],
        message: 'Tell us what went wrong (at least 20 characters)',
      });
    }
  });

// What the inputs hold (before trim/lowercase) and what onSubmit receives (after).
export type ReviewInput = z.input<typeof reviewSchema>;
export type ReviewValues = z.output<typeof reviewSchema>;

export const defaultReviewValues: ReviewInput = {
  email: '',
  stayFrom: '',
  stayTo: '',
  rating: 0,
  comment: '',
};
