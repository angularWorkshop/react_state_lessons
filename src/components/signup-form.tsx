import { useActionState, type ReactElement } from 'react';

import { initialSignupState, signupAction } from '../actions/signup-action';
import type { SignupField } from '../api/accounts';
import { SubmitButton } from './submit-button';

const FIELDS: Array<{ name: SignupField; label: string; type: string }> = [
  { name: 'name', label: 'Name', type: 'text' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'password', label: 'Password', type: 'password' },
];

export function SignupForm(): ReactElement {
  const [state, formAction, isPending] = useActionState(signupAction, initialSignupState);

  return (
    <form action={formAction} aria-busy={isPending} noValidate>
      {FIELDS.map((field) => {
        const error = state.fieldErrors[field.name];
        const errorId = `${field.name}-error`;
        return (
          <p key={field.name}>
            <label>
              {field.label}{' '}
              <input
                name={field.name}
                type={field.type}
                // React resets the form after the action. The reset goes back to defaultValue,
                // so after an error the typed name and email come back from the action state.
                defaultValue={field.name === 'password' ? undefined : state.values[field.name]}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
              />
            </label>
            {error ? (
              <span id={errorId} className="error">
                {' '}
                {error}
              </span>
            ) : null}
          </p>
        );
      })}

      {state.formError ? (
        <p role="alert" className="error">
          {state.formError}
        </p>
      ) : null}

      {isPending ? <p className="muted">Checking your data…</p> : null}

      {state.status === 'success' && state.account ? (
        <p role="status">Account created for {state.account.email}</p>
      ) : null}

      <SubmitButton />
    </form>
  );
}
