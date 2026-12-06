import type { ReactElement } from 'react';

// TODO: read the status of the parent form with useFormStatus (from react-dom).
// While the form is pending: text `Creating account…` and `disabled`.
export function SubmitButton(): ReactElement {
  return <button type="submit">Create account</button>;
}
