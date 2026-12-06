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

function readText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
}

export async function signupAction(_previous: SignupState, formData: FormData): Promise<SignupState> {
  const name = readText(formData, 'name').trim();
  const email = readText(formData, 'email').trim();
  const password = readText(formData, 'password');

  try {
    const result = await accountsApi.createAccount({ name, email, password });
    if (result.ok) {
      return { ...initialSignupState, status: 'success', account: result.account };
    }
    return {
      status: 'error',
      values: { name, email },
      fieldErrors: result.fieldErrors,
      formError: null,
      account: null,
    };
  } catch {
    return {
      status: 'error',
      values: { name, email },
      fieldErrors: {},
      formError: 'Could not reach the server. Try again.',
      account: null,
    };
  }
}
