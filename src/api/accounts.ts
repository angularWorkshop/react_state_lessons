export interface SignupInput {
  name: string;
  email: string;
  password: string;
}

export type SignupField = keyof SignupInput;

export interface Account {
  id: string;
  name: string;
  email: string;
}

export type SignupResult =
  | { ok: true; account: Account }
  | { ok: false; fieldErrors: Partial<Record<SignupField, string>> };

const TAKEN_EMAILS = ['taken@example.com'];
let nextId = 1;

// A fake server: it validates everything itself, answers in 400 ms
// and goes "offline" for any email at offline.test.
// Tests replace `accountsApi.createAccount` with vi.spyOn, so always call it through the object.
export const accountsApi = {
  async createAccount(input: SignupInput): Promise<SignupResult> {
    await new Promise((resolve) => setTimeout(resolve, 400));

    if (input.email.endsWith('@offline.test')) {
      throw new Error('Network request failed');
    }

    const fieldErrors: Partial<Record<SignupField, string>> = {};
    if (input.name.length < 2) {
      fieldErrors.name = 'Name must be at least 2 characters';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
      fieldErrors.email = 'Enter a valid email';
    } else if (TAKEN_EMAILS.includes(input.email.toLowerCase())) {
      fieldErrors.email = 'This email is already registered';
    }
    if (input.password.length < 8) {
      fieldErrors.password = 'Password must be at least 8 characters';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return { ok: false, fieldErrors };
    }
    return { ok: true, account: { id: `acc-${nextId++}`, name: input.name, email: input.email } };
  },
};
