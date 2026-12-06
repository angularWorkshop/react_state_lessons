export interface ReviewPayload {
  email: string;
  stayFrom: string;
  stayTo: string;
  rating: number;
  comment: string;
}

export type ReviewField = keyof ReviewPayload;

export type ReviewResult =
  | { ok: true; id: string }
  | { ok: false; errors: Array<{ field: ReviewField; message: string }> };

let nextId = 101;

// A fake server. Some rules live only here: the client cannot know who already wrote a review.
// Tests replace `reviewsApi.submitReview` with vi.spyOn, so always call it through the object.
export const reviewsApi = {
  async submitReview(review: ReviewPayload): Promise<ReviewResult> {
    await new Promise((resolve) => setTimeout(resolve, 500));

    if (review.email.endsWith('@offline.test')) {
      throw new Error('Network request failed');
    }

    const errors: Array<{ field: ReviewField; message: string }> = [];
    if (review.email === 'already@reviewed.com') {
      errors.push({ field: 'email', message: 'You have already reviewed this stay' });
    }
    if (/https?:\/\//.test(review.comment)) {
      errors.push({ field: 'comment', message: 'Links are not allowed' });
    }
    return errors.length > 0 ? { ok: false, errors } : { ok: true, id: String(nextId++) };
  },
};
