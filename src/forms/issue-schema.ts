import { z } from 'zod';

const emailFormat = z.email();

export const issueSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(80, 'Title must be at most 80 characters'),
  priority: z.enum(['low', 'medium', 'high']),
  // An empty field means "nobody", and the server wants null for that, not ''.
  assignee: z
    .string()
    .trim()
    .toLowerCase()
    .refine((value) => value === '' || emailFormat.safeParse(value).success, 'Enter a valid email')
    .transform((value) => (value === '' ? null : value)),
});

// What the inputs hold and what onSubmit (and the server) receive.
export type IssueFormInput = z.input<typeof issueSchema>;
export type IssueFormOutput = z.output<typeof issueSchema>;
