import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { reviewsApi, type ReviewResult } from '../../src/api/reviews';
import { App } from '../../src/App';
import { defaultReviewValues, reviewSchema } from '../../src/review/schema';

function deferred<T>() {
  let resolvePromise!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolvePromise = res;
  });
  return { promise, resolve: resolvePromise };
}

const VALID = {
  email: 'guest@example.com',
  stayFrom: '2026-03-01',
  stayTo: '2026-03-04',
  rating: 4,
  comment: 'Quiet room',
};

const issues = (value: unknown) =>
  (reviewSchema.safeParse(value).error?.issues ?? []).map((issue) => [issue.path.join('.'), issue.message]);

const field = (label: string) => screen.getByLabelText(label);
const type = (label: string, value: string) => fireEvent.change(field(label), { target: { value } });
const leave = (label: string) => fireEvent.blur(field(label));
const star = (name: string) => screen.getByRole('radio', { name });
const submitButton = () => screen.getByRole('button', { name: /Send review|Sending…/ });

function fillValid(overrides: Partial<Record<'Email' | 'Comment', string>> = {}): void {
  type('Email', overrides.Email ?? VALID.email);
  type('Check-in', VALID.stayFrom);
  type('Check-out', VALID.stayTo);
  fireEvent.click(star('4 stars'));
  type('Comment', overrides.Comment ?? VALID.comment);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('reviewSchema', () => {
  it('accepts a valid review and normalizes email and comment', () => {
    const result = reviewSchema.safeParse({ ...VALID, email: '  Guest@Example.COM ', comment: '  Quiet room  ' });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({ ...VALID, email: 'guest@example.com', comment: 'Quiet room' });
    expect(defaultReviewValues).toEqual({ email: '', stayFrom: '', stayTo: '', rating: 0, comment: '' });
  });

  it('puts "check-out after check-in" on stayTo and reports it together with field errors', () => {
    expect(issues({ ...VALID, stayTo: '2026-03-01' })).toEqual([['stayTo', 'Check-out must be after check-in']]);
    expect(issues({ ...VALID, email: 'nope', stayTo: '2026-02-20' })).toEqual([
      ['email', 'Enter a valid email'],
      ['stayTo', 'Check-out must be after check-in'],
    ]);
  });

  it('asks for a comment of 20+ characters only when the rating is 1 or 2', () => {
    expect(issues({ ...VALID, rating: 2, comment: '   too short    ' })).toEqual([
      ['comment', 'Tell us what went wrong (at least 20 characters)'],
    ]);
    expect(issues({ ...VALID, rating: 2, comment: 'The heating did not work' })).toEqual([]);
    expect(issues({ ...VALID, rating: 3, comment: '' })).toEqual([]);
    expect(issues({ ...VALID, rating: 0 })).toEqual([['rating', 'Rate your stay']]);
  });
});

describe('Review form', () => {
  it('validates a field only after the user leaves it, then on every change (mode onTouched)', async () => {
    render(<App />);

    type('Email', 'not-an-email');
    await act(async () => {});
    expect(screen.queryByText('Enter a valid email')).not.toBeInTheDocument();

    leave('Email');
    expect(await screen.findByText('Enter a valid email')).toBeInTheDocument();
    expect(field('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(field('Email')).toHaveAccessibleDescription('Enter a valid email');

    type('Email', 'guest@example.com');
    await waitFor(() => expect(screen.queryByText('Enter a valid email')).not.toBeInTheDocument());
  });

  it('on an empty submit shows every error, sends nothing and focuses the first invalid field', async () => {
    const api = vi.spyOn(reviewsApi, 'submitReview');
    render(<App />);

    fireEvent.click(submitButton());

    expect(await screen.findByText('Enter a valid email')).toBeInTheDocument();
    expect(screen.getByText('Choose the check-in date')).toBeInTheDocument();
    expect(screen.getByText('Choose the check-out date')).toBeInTheDocument();
    expect(screen.getByText('Rate your stay')).toBeInTheDocument();
    expect(screen.getByRole('radiogroup', { name: 'Rating' })).toHaveAttribute('aria-invalid', 'true');
    expect(api).not.toHaveBeenCalled();
    expect(field('Email')).toHaveFocus();
  });

  it('re-validates check-out when check-in changes (dependent fields)', async () => {
    render(<App />);

    type('Check-in', '2026-03-05');
    type('Check-out', '2026-03-03');
    leave('Check-out');
    expect(await screen.findByText('Check-out must be after check-in')).toBeInTheDocument();

    leave('Check-in');
    type('Check-in', '2026-03-01');
    await waitFor(() => expect(screen.queryByText('Check-out must be after check-in')).not.toBeInTheDocument());
  });

  it('rating is a controlled custom field: clicking a star sets a number and clears the error', async () => {
    const api = vi.spyOn(reviewsApi, 'submitReview').mockResolvedValue({ ok: true, id: '7' });
    render(<App />);

    fireEvent.click(submitButton());
    expect(await screen.findByText('Rate your stay')).toBeInTheDocument();

    fireEvent.click(star('2 stars'));
    await waitFor(() => expect(screen.queryByText('Rate your stay')).not.toBeInTheDocument());
    expect(star('2 stars')).toHaveAttribute('aria-checked', 'true');
    expect(star('4 stars')).toHaveAttribute('aria-checked', 'false');

    fillValid({ Email: '  Guest@Example.com ' });
    fireEvent.click(submitButton());

    await waitFor(() => expect(api).toHaveBeenCalledTimes(1));
    expect(api).toHaveBeenCalledWith({ ...VALID, email: 'guest@example.com' });
  });

  it('disables the button while submitting, so a double click sends one request', async () => {
    const request = deferred<ReviewResult>();
    const api = vi.spyOn(reviewsApi, 'submitReview').mockReturnValue(request.promise);
    render(<App />);

    fillValid();
    fireEvent.click(submitButton());

    await waitFor(() => expect(submitButton()).toHaveTextContent('Sending…'));
    expect(submitButton()).toBeDisabled();
    fireEvent.click(submitButton());

    await act(async () => request.resolve({ ok: true, id: '7' }));
    expect(api).toHaveBeenCalledTimes(1);
    expect(submitButton()).toHaveTextContent('Send review');
  });

  it('shows server field errors through setError and drops them when the field is edited', async () => {
    vi.spyOn(reviewsApi, 'submitReview').mockResolvedValue({
      ok: false,
      errors: [
        { field: 'email', message: 'You have already reviewed this stay' },
        { field: 'comment', message: 'Links are not allowed' },
      ],
    });
    render(<App />);

    fillValid({ Email: 'already@reviewed.com' });
    fireEvent.click(submitButton());

    expect(await screen.findByText('You have already reviewed this stay')).toBeInTheDocument();
    expect(screen.getByText('Links are not allowed')).toBeInTheDocument();
    expect(field('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(field('Email')).toHaveValue('already@reviewed.com');

    type('Email', 'other@example.com');
    await waitFor(() => expect(screen.queryByText('You have already reviewed this stay')).not.toBeInTheDocument());
    expect(screen.getByText('Links are not allowed')).toBeInTheDocument();
  });

  it('shows a network failure as a root error and clears it on the next submit', async () => {
    vi.spyOn(reviewsApi, 'submitReview')
      .mockRejectedValueOnce(new Error('Network request failed'))
      .mockResolvedValueOnce({ ok: true, id: '7' });
    render(<App />);

    fillValid();
    fireEvent.click(submitButton());

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server. Try again.');
    expect(field('Email')).toHaveValue(VALID.email);

    fireEvent.click(submitButton());
    expect(await screen.findByRole('status')).toHaveTextContent('Thanks! Review #7 is published.');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('resets the form after success and starts validation from scratch', async () => {
    vi.spyOn(reviewsApi, 'submitReview').mockResolvedValue({ ok: true, id: '7' });
    render(<App />);

    fillValid();
    fireEvent.click(submitButton());

    expect(await screen.findByRole('status')).toHaveTextContent('Thanks! Review #7 is published.');
    expect(field('Email')).toHaveValue('');
    expect(field('Check-in')).toHaveValue('');
    expect(field('Comment')).toHaveValue('');
    expect(star('4 stars')).toHaveAttribute('aria-checked', 'false');

    // A fresh form: typing in an untouched field shows nothing until blur.
    type('Email', 'x');
    await act(async () => {});
    expect(screen.queryByText('Enter a valid email')).not.toBeInTheDocument();
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('uses zodResolver, Controller, setError and reset', () => {
    const form = read('src/components/review-form.tsx');
    expect(form).toMatch(/zodResolver\(\s*reviewSchema\s*\)/);
    expect(form).toMatch(/mode:\s*['"]onTouched['"]/);
    expect(form).toMatch(/<Controller/);
    expect(form).toMatch(/setError\(/);
    expect(form).toMatch(/reset\(/);
    expect(read('src/review/schema.ts')).toMatch(/superRefine\(|\.refine\(/);
  });
});
