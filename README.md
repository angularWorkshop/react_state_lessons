# React Hook Form: Zod Validation and Server Errors

Lesson branch for the EduTec course "State management in React".

## Goal

Build a hotel review form on React Hook Form with a Zod schema: dependent rules, a custom controlled rating, server errors and a clean reset after success.

## Requirements

- `reviewSchema` trims and lowercases the email, trims the comment, requires check-out after check-in (error on `stayTo`) and a 20+ character comment for ratings 1–2 (error on `comment`)
- `defaultReviewValues` has `rating: 0`, so the object-level rules run even when the rating is missing
- the form uses `zodResolver(reviewSchema)` and `mode: 'onTouched'`; changing check-in re-validates check-out
- `StarRating` is a `radiogroup` named `Rating` with five `radio` buttons (`1 star` … `5 stars`) wired through `Controller`
- invalid fields get `aria-invalid` and `aria-describedby`; an empty submit focuses the email field and sends nothing
- server field errors are applied with `setError` and disappear when the field is edited; a network failure becomes `errors.root.server` in a `role="alert"` block
- while submitting, the button shows `Sending…` and is disabled
- after success the form is `reset()` and `Thanks! Review #<id> is published.` is shown

## Files to edit

- `src/review/schema.ts`
- `src/components/star-rating.tsx`
- `src/components/review-form.tsx`

## Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`
- `npm run check`
