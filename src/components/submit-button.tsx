import type { ReactElement } from 'react';
import { useFormStatus } from 'react-dom';

// Reads the status of the closest parent <form>. No props needed:
// the same button works in any form with an action.
export function SubmitButton(): ReactElement {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Creating account…' : 'Create account'}
    </button>
  );
}
