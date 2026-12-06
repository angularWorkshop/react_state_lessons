import { accountsApi, type Account, type SignupField } from '../api/accounts';

export interface SignupState {
  status: 'idle' | 'error' | 'success';
  // What the form shows after the action. The password is never sent back.
  values: { name: string; email: string };
  fieldErrors: Partial<Record<SignupField, string>>;
  formError: string | null;
  account: Account | null;
}

export const initialSignupState: SignupState = {
  status: 'idle',
  values: { name: '', email: '' },
  fieldErrors: {},
  formError: null,
  account: null,
};

// TODO: the action that useActionState will run on every submit.
//   - read `name`, `email` and `password` from formData (name and email trimmed, password as is);
//   - call accountsApi.createAccount (always through the object: tests replace it);
//   - { ok: false } → status 'error', the field errors and the typed name/email;
//   - { ok: true }  → status 'success', the account, empty values, no errors;
//   - a thrown error → formError 'Could not reach the server. Try again.', values kept.
// Never put the password into the returned state.
export async function signupAction(previous: SignupState, formData: FormData): Promise<SignupState> {
  void accountsApi;
  void formData;
  return previous;
}
