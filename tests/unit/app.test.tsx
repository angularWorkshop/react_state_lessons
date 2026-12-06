import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

import { createFakeServer, type FakeServer } from '../../src/api/fake-server';
import { issueKeys } from '../../src/api/issue-keys';
import { IssuesPage } from '../../src/components/issues-page';

let queryClient: QueryClient;
let server: FakeServer;

beforeEach(() => {
  server = createFakeServer();
  vi.stubGlobal('fetch', server.fetch);
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
});

afterEach(() => {
  queryClient.clear();
  vi.unstubAllGlobals();
});

async function renderPage() {
  render(
    <QueryClientProvider client={queryClient}>
      <IssuesPage />
    </QueryClientProvider>,
  );
  await screen.findByRole('button', { name: 'Login fails on Safari' });
}

const issues = () => screen.getByRole('list', { name: 'Issues' });
const count = (line: string) => server.log.filter((item) => item === line).length;
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

async function openIssue(title: string) {
  fireEvent.click(within(issues()).getByRole('button', { name: title }));
  await screen.findByRole('heading', { name: title });
}

describe('Creating an issue', () => {
  it('sends the trimmed title, shows the new issue in the list and clears the input', async () => {
    await renderPage();

    type('New issue', '  add dark mode ');
    fireEvent.click(screen.getByRole('button', { name: 'Add issue' }));

    expect(await within(issues()).findByRole('button', { name: 'Add dark mode' })).toBeInTheDocument();
    expect(server.bodies).toEqual(['POST /api/issues {"title":"add dark mode"}']);
    expect(screen.getByLabelText('New issue')).toHaveValue('');
  });

  it('does not send an empty or whitespace-only title', async () => {
    await renderPage();

    type('New issue', '   ');
    expect(screen.getByRole('button', { name: 'Add issue' })).toBeDisabled();
    fireEvent.submit(screen.getByLabelText('New issue').closest('form')!);

    expect(server.log.some((line) => line.startsWith('POST'))).toBe(false);
  });

  it('shows "Adding…" while pending and ignores a second submit (Enter) in the meantime', async () => {
    await renderPage();
    const release = server.hold('POST /api/issues');

    type('New issue', 'Export to CSV');
    fireEvent.click(screen.getByRole('button', { name: 'Add issue' }));

    expect(await screen.findByRole('button', { name: 'Adding…' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Adding…' }));
    fireEvent.submit(screen.getByLabelText('New issue').closest('form')!);
    release();
    await within(issues()).findByRole('button', { name: 'Export to CSV' });
    expect(count('POST /api/issues')).toBe(1);
  });

  it('stays pending until the lists are refetched', async () => {
    await renderPage();
    const releaseList = server.hold('GET /api/issues?status=open');

    type('New issue', 'Export to CSV');
    fireEvent.click(screen.getByRole('button', { name: 'Add issue' }));

    await waitFor(() => expect(count('GET /api/issues?status=open')).toBe(2));
    expect(screen.getByRole('button', { name: 'Adding…' })).toBeDisabled();

    releaseList();
    expect(await screen.findByRole('button', { name: 'Add issue' })).toBeInTheDocument();
    expect(within(issues()).getByRole('button', { name: 'Export to CSV' })).toBeInTheDocument();
  });

  it('invalidates every list by prefix and leaves the open card alone', async () => {
    await renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'Closed' }));
    await within(issues()).findByRole('button', { name: 'Old crash report' });
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    await openIssue('Login fails on Safari');

    type('New issue', 'Export to CSV');
    fireEvent.click(screen.getByRole('button', { name: 'Add issue' }));
    await within(issues()).findByRole('button', { name: 'Export to CSV' });

    expect(queryClient.getQueryState(issueKeys.list('closed'))?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(issueKeys.detail(1))?.isInvalidated).toBe(false);
    expect(count('GET /api/issues/1')).toBe(1);
  });

  it('shows an error, keeps the text and does not refetch anything when the server fails', async () => {
    await renderPage();
    server.fail('POST', 500);

    type('New issue', 'Export to CSV');
    fireEvent.click(screen.getByRole('button', { name: 'Add issue' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not create issue');
    expect(screen.getByLabelText('New issue')).toHaveValue('Export to CSV');
    expect(count('GET /api/issues?status=open')).toBe(1);
  });
});

describe('Updating an issue', () => {
  it('puts the server response into the card cache instead of refetching the card', async () => {
    await renderPage();
    await openIssue('Login fails on Safari');

    type('Title', '  login   fails on safari 17 ');
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    // The server normalizes the title. The card shows the server's version, not the input.
    expect(await screen.findByRole('heading', { name: 'Login fails on safari 17' })).toBeInTheDocument();
    expect(server.bodies).toEqual(['PATCH /api/issues/1 {"title":"login   fails on safari 17"}']);
    expect(queryClient.getQueryData(issueKeys.detail(1))).toEqual({
      id: 1,
      title: 'Login fails on safari 17',
      status: 'open',
    });
    expect(count('GET /api/issues/1')).toBe(1);
  });

  it('refreshes the lists after a rename', async () => {
    await renderPage();
    await openIssue('Typo on pricing page');

    type('Title', 'Typo on the pricing page');
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await within(issues()).findByRole('button', { name: 'Typo on the pricing page' })).toBeInTheDocument();
    expect(count('GET /api/issues?status=open')).toBe(2);
  });

  it('closing an issue moves it from the open list to the closed one', async () => {
    await renderPage();
    await openIssue('Login fails on Safari');
    fireEvent.click(screen.getByRole('button', { name: 'Closed' }));
    await within(issues()).findByRole('button', { name: 'Old crash report' });
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));

    fireEvent.click(screen.getByRole('button', { name: 'Close issue' }));

    expect(await screen.findByText('Status: closed')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close issue' })).toBeDisabled();
    await waitFor(() =>
      expect(within(issues()).queryByRole('button', { name: 'Login fails on Safari' })).not.toBeInTheDocument(),
    );
    expect(server.bodies).toEqual(['PATCH /api/issues/1 {"status":"closed"}']);

    // The closed list was inactive: it was only marked stale and is refetched when shown again.
    fireEvent.click(screen.getByRole('button', { name: 'Closed' }));
    expect(await within(issues()).findByRole('button', { name: 'Login fails on Safari' })).toBeInTheDocument();
  });

  it('keeps the cached card and shows an error when saving fails', async () => {
    await renderPage();
    await openIssue('Login fails on Safari');
    server.fail('PATCH', 500);

    type('Title', 'Something else');
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save');
    expect(screen.getByRole('heading', { name: 'Login fails on Safari' })).toBeInTheDocument();
    await act(() => new Promise((done) => setTimeout(done, 30)));
    expect(count('GET /api/issues?status=open')).toBe(1);
  });
});

describe('Source checks', () => {
  it('uses setQueryData for the card and invalidates lists through the key factory', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/hooks/use-issue-mutations.ts'), 'utf8');

    expect(source).toMatch(/setQueryData\(\s*issueKeys\.detail\(/);
    expect(source).toMatch(/invalidateQueries\(\s*\{\s*queryKey:\s*issueKeys\.lists\(\)/);
    expect(source).not.toMatch(/issueKeys\.all/);
  });
});
