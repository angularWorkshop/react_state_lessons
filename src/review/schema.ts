import { z } from 'zod';

// TODO: finish the schema.
//   - email: trim and lowercase before the format check ('Enter a valid email');
//   - comment: trimmed, at most 500 characters;
//   - rules that depend on two fields (ctx.addIssue with a `path`, so the error lands on the right field):
//       check-out after check-in → on stayTo, 'Check-out must be after check-in';
//       rating 1–2 needs a comment of 20+ characters → on comment,
//       'Tell us what went wrong (at least 20 characters)'.
// Check what Zod does with object-level rules when one of the fields has the wrong type.
export const reviewSchema = z.object({
  email: z.email('Enter a valid email'),
  stayFrom: z.string().min(1, 'Choose the check-in date'),
  stayTo: z.string().min(1, 'Choose the check-out date'),
  rating: z.number().int().min(1, 'Rate your stay').max(5),
  comment: z.string(),
});

// What the inputs hold (before transforms) and what onSubmit receives (after).
export type ReviewInput = z.input<typeof reviewSchema>;
export type ReviewValues = z.output<typeof reviewSchema>;

export const defaultReviewValues: ReviewInput = {
  email: '',
  stayFrom: '',
  stayTo: '',
  rating: Number.NaN,
  comment: '',
};
