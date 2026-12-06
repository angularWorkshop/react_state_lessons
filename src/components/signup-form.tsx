import type { ReactElement } from 'react';

import { initialSignupState } from '../actions/signup-action';
import type { SignupField } from '../api/accounts';
import { SubmitButton } from './submit-button';

const FIELDS: Array<{ name: SignupField; label: string; type: string }> = [
  { name: 'name', label: 'Name', type: 'text' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'password', label: 'Password', type: 'password' },
];

// TODO: connect the form to signupAction through useActionState.
//   - <form action={formAction}>, no onSubmit and no useState;
//   - an error under each field (`<span id="<field>-error">`), aria-invalid and aria-describedby on the input;
//   - after an error the name and email must stay in the inputs: React resets the form after
//     every action, think about what it resets the inputs to;
//   - formError in a role="alert" block, `Checking your data…` and aria-busy while pending,
//     `Account created for <email>` in a role="status" block after success.
export function SignupForm(): ReactElement {
  const state = initialSignupState;

  return (
    <form noValidate>
      {FIELDS.map((field) => (
        <p key={field.name}>
          <label>
            {field.label} <input name={field.name} type={field.type} />
          </label>
        </p>
      ))}

      {state.formError ? (
        <p role="alert" className="error">
          {state.formError}
        </p>
      ) : null}

      <SubmitButton />
    </form>
  );
}
