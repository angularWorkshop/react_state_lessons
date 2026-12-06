// TODO: validate and normalize the edit form.
// Title: trimmed, 3–80 characters. Assignee: trimmed, lowercased, empty means null, otherwise a valid email.
// Error messages are listed in the theory.
import { z } from 'zod';

export const issueSchema = z.object({
  title: z.string(),
  priority: z.enum(['low', 'medium', 'high']),
  assignee: z.string().transform((value) => (value === '' ? null : value)),
});

// What the inputs hold and what onSubmit (and the server) receive.
export type IssueFormInput = z.input<typeof issueSchema>;
export type IssueFormOutput = z.output<typeof issueSchema>;
