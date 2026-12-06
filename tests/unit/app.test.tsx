import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { initialSignupState, signupAction } from '../../src/actions/signup-action';
import { accountsApi, type SignupResult } from '../../src/api/accounts';
import { App } from '../../src/App';
import { SubmitButton } from '../../src/components/submit-button';

function deferred<T>() {
  let resolvePromise!: (value: T) => void;
  let rejectPromise!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolvePromise = res;
    rejectPromise = rej;
  });
  return { promise, resolve: resolvePromise, reject: rejectPromise };
}

const ACCOUNT = { id: 'acc-1', name: 'Ann', email: 'ann@example.com' };

const nameInput = () => screen.getByRole('textbox', { name: 'Name' });
const emailInput = () => screen.getByRole('textbox', { name: 'Email' });
const passwordInput = () => screen.getByLabelText('Password');

function fill(values: { name?: string; email?: string; password?: string }): void {
  if (values.name !== undefined) fireEvent.change(nameInput(), { target: { value: values.name } });
  if (values.email !== undefined) fireEvent.change(emailInput(), { target: { value: values.email } });
  if (values.password !== undefined) fireEvent.change(passwordInput(), { target: { value: values.password } });
}

function submit(): void {
  fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
}

function formData(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.append(key, value);
  return data;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('signupAction', () => {
  it('sends trimmed name and email, returns field errors and never echoes the password', async () => {
    const api = vi
      .spyOn(accountsApi, 'createAccount')
      .mockResolvedValue({ ok: false, fieldErrors: { email: 'This email is already registered' } });

    const state = await signupAction(
      initialSignupState,
      formData({ name: '  Ann ', email: ' taken@example.com ', password: ' secret-12 ' }),
    );

    expect(api).toHaveBeenCalledWith({ name: 'Ann', email: 'taken@example.com', password: ' secret-12 ' });
    expect(state.status).toBe('error');
    expect(state.values).toEqual({ name: 'Ann', email: 'taken@example.com' });
    expect(state.fieldErrors).toEqual({ email: 'This email is already registered' });
    expect(state.formError).toBeNull();
    expect(JSON.stringify(state)).not.toContain('secret-12');
  });

  it('returns empty values, no errors and the account on success', async () => {
    vi.spyOn(accountsApi, 'createAccount').mockResolvedValue({ ok: true, account: ACCOUNT });
    const previous = { ...initialSignupState, status: 'error' as const, fieldErrors: { name: 'Too short' } };

    const state = await signupAction(previous, formData({ name: 'Ann', email: 'ann@example.com', password: 'secret-12' }));

    expect(state).toEqual({ ...initialSignupState, status: 'success', account: ACCOUNT });
  });

  it('turns a failed request into a form error and keeps the values', async () => {
    vi.spyOn(accountsApi, 'createAccount').mockRejectedValue(new Error('Network request failed'));

    const state = await signupAction(initialSignupState, formData({ name: 'Ann', email: 'ann@example.com', password: 'x' }));

    expect(state.status).toBe('error');
    expect(state.formError).toBe('Could not reach the server. Try again.');
    expect(state.fieldErrors).toEqual({});
    expect(state.values).toEqual({ name: 'Ann', email: 'ann@example.com' });
  });
});

describe('Signup form', () => {
  it('submits an empty form to the server and shows an error under every field', async () => {
    render(<App />);

    submit();

    expect(await screen.findByText('Name must be at least 2 characters', {}, { timeout: 2000 })).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email')).toBeInTheDocument();
    expect(screen.getByText('Password must be at least 8 characters')).toBeInTheDocument();
  });

  it('marks invalid fields with aria-invalid and links the message through aria-describedby', async () => {
    vi.spyOn(accountsApi, 'createAccount').mockResolvedValue({
      ok: false,
      fieldErrors: { email: 'This email is already registered' },
    });
    render(<App />);

    fill({ name: 'Ann', email: 'taken@example.com', password: 'secret-12' });
    submit();

    await waitFor(() => expect(emailInput()).toHaveAttribute('aria-invalid', 'true'));
    expect(emailInput()).toHaveAccessibleDescription('This email is already registered');
    expect(nameInput()).not.toHaveAttribute('aria-invalid');
  });

  it('keeps the name and the email after a server error, but clears the password', async () => {
    vi.spyOn(accountsApi, 'createAccount').mockResolvedValue({
      ok: false,
      fieldErrors: { password: 'Password must be at least 8 characters' },
    });
    render(<App />);

    fill({ name: ' Ann ', email: 'ann@example.com', password: 'short' });
    submit();

    expect(await screen.findByText('Password must be at least 8 characters')).toBeInTheDocument();
    expect(nameInput()).toHaveValue('Ann');
    expect(emailInput()).toHaveValue('ann@example.com');
    expect(passwordInput()).toHaveValue('');
  });

  it('shows the pending state from useActionState while the request is running', async () => {
    const request = deferred<SignupResult>();
    vi.spyOn(accountsApi, 'createAccount').mockReturnValue(request.promise);
    render(<App />);

    fill({ name: 'Ann', email: 'ann@example.com', password: 'secret-12' });
    submit();

    expect(await screen.findByText('Checking your data…')).toBeInTheDocument();
    expect(nameInput().closest('form')).toHaveAttribute('aria-busy', 'true');

    await act(async () => request.resolve({ ok: true, account: ACCOUNT }));

    expect(screen.queryByText('Checking your data…')).not.toBeInTheDocument();
    expect(nameInput().closest('form')).toHaveAttribute('aria-busy', 'false');
  });

  it('disables the submit button while pending, so a second click sends nothing', async () => {
    const request = deferred<SignupResult>();
    const api = vi.spyOn(accountsApi, 'createAccount').mockReturnValue(request.promise);
    render(<App />);

    fill({ name: 'Ann', email: 'ann@example.com', password: 'secret-12' });
    submit();

    const busy = await screen.findByRole('button', { name: 'Creating account…' });
    expect(busy).toBeDisabled();
    fireEvent.click(busy);
    fireEvent.click(busy);

    await act(async () => request.resolve({ ok: true, account: ACCOUNT }));
    expect(api).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Create account' })).toBeEnabled();
  });

  it('after an error and then a success: shows the result, clears the fields and the old errors', async () => {
    vi.spyOn(accountsApi, 'createAccount')
      .mockResolvedValueOnce({ ok: false, fieldErrors: { name: 'Name must be at least 2 characters' } })
      .mockResolvedValueOnce({ ok: true, account: ACCOUNT });
    render(<App />);

    fill({ name: 'A', email: 'ann@example.com', password: 'secret-12' });
    submit();
    expect(await screen.findByText('Name must be at least 2 characters')).toBeInTheDocument();

    fill({ name: 'Ann', password: 'secret-12' });
    submit();

    expect(await screen.findByRole('status')).toHaveTextContent('Account created for ann@example.com');
    expect(screen.queryByText('Name must be at least 2 characters')).not.toBeInTheDocument();
    expect(nameInput()).toHaveValue('');
    expect(emailInput()).toHaveValue('');
    expect(passwordInput()).toHaveValue('');
    expect(nameInput()).not.toHaveAttribute('aria-invalid');
  });

  it('shows a network failure as an alert and keeps what the user typed', async () => {
    vi.spyOn(accountsApi, 'createAccount').mockRejectedValue(new Error('Network request failed'));
    render(<App />);

    fill({ name: 'Ann', email: 'ann@example.com', password: 'secret-12' });
    submit();

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server. Try again.');
    expect(nameInput()).toHaveValue('Ann');
    expect(emailInput()).toHaveValue('ann@example.com');
  });
});

describe('SubmitButton', () => {
  it('reads the status of any parent form through useFormStatus', async () => {
    const work = deferred<void>();
    render(
      <form
        action={async () => {
          await work.promise;
        }}
      >
        <SubmitButton />
      </form>,
    );

    expect(screen.getByRole('button', { name: 'Create account' })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByRole('button', { name: 'Creating account…' })).toBeDisabled();

    await act(async () => work.resolve());
    expect(screen.getByRole('button', { name: 'Create account' })).toBeEnabled();
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('uses useActionState with a form action and useFormStatus in the button', () => {
    const form = read('src/components/signup-form.tsx');
    expect(form).toMatch(/useActionState\(\s*signupAction/);
    expect(form).toMatch(/<form[^>]*\saction=\{formAction\}/);
    expect(form).not.toMatch(/onSubmit=/);
    expect(form).not.toMatch(/useState\(/);

    const button = read('src/components/submit-button.tsx');
    expect(button).toMatch(/import\s*\{\s*useFormStatus\s*\}\s*from\s*['"]react-dom['"]/);
    expect(button).toMatch(/useFormStatus\(\)/);
  });
});
