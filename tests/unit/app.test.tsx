import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

import { chatApi, type LikeUpdate, type Message } from '../../src/api/chat-api';
import { App } from '../../src/App';

function deferred<T>() {
  let resolvePromise!: (value: T) => void;
  let rejectPromise!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolvePromise = res;
    rejectPromise = rej;
  });
  return { promise, resolve: resolvePromise, reject: rejectPromise };
}

const saved = (id: string, text: string): Message => ({ id, text, likes: 0, liked: false });

function send(text: string): void {
  fireEvent.change(screen.getByRole('textbox', { name: 'Message' }), { target: { value: text } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
}

function items(): HTMLElement[] {
  return within(screen.getByRole('list', { name: 'Messages' })).getAllByRole('listitem');
}

function itemTexts(): string[] {
  return items().map((item) => item.firstChild?.textContent ?? '');
}

const likeButton = () => screen.getByRole('button', { name: 'Like: Hi! How is the course going?' });

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Sending messages', () => {
  it('renders the initial messages with like counters', () => {
    render(<App />);

    expect(itemTexts()).toEqual(['Hi! How is the course going?', 'Likes on this message always fail']);
    expect(likeButton()).toHaveTextContent('2');
    expect(likeButton()).toHaveAttribute('aria-pressed', 'false');
  });

  it('shows the message at once with "Sending…" and no like button until the server answers', async () => {
    const request = deferred<Message>();
    vi.spyOn(chatApi, 'sendMessage').mockReturnValue(request.promise);
    render(<App />);

    send('Hello');

    const pending = await screen.findByText('Hello');
    expect(within(pending.closest('li')!).getByText('Sending…')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Like: Hello' })).not.toBeInTheDocument();

    await act(async () => request.resolve(saved('m10', 'Hello')));

    expect(screen.queryByText('Sending…')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Like: Hello' })).toBeInTheDocument();
    expect(items()).toHaveLength(3);
  });

  it('trims the text and clears the input after the action', async () => {
    const api = vi.spyOn(chatApi, 'sendMessage').mockImplementation(async (text) => saved('m10', text));
    render(<App />);

    send('  Trimmed  ');

    await waitFor(() => expect(screen.getByRole('button', { name: 'Like: Trimmed' })).toBeInTheDocument());
    expect(api).toHaveBeenCalledWith('Trimmed');
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveValue('');
  });

  it('rolls the message back and shows an error when the server fails', async () => {
    const request = deferred<Message>();
    vi.spyOn(chatApi, 'sendMessage').mockReturnValue(request.promise);
    render(<App />);

    send('please fail');
    expect(await screen.findByText('please fail')).toBeInTheDocument();

    await act(async () => request.reject(new Error('server is unavailable')));

    expect(screen.getByRole('alert')).toHaveTextContent('Could not send "please fail": server is unavailable');
    expect(screen.queryByText('please fail')).not.toBeInTheDocument();
    expect(items()).toHaveLength(2);
  });

  it('clears the error after the next successful message', async () => {
    vi.spyOn(chatApi, 'sendMessage')
      .mockRejectedValueOnce(new Error('server is unavailable'))
      .mockImplementationOnce(async (text) => saved('m10', text));
    render(<App />);

    send('first');
    expect(await screen.findByRole('alert')).toBeInTheDocument();

    send('second');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Like: second' })).toBeInTheDocument());
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('does not send empty or whitespace-only messages', async () => {
    const api = vi.spyOn(chatApi, 'sendMessage');
    render(<App />);

    send('   ');
    await act(async () => {});

    expect(api).not.toHaveBeenCalled();
    expect(items()).toHaveLength(2);
    expect(screen.queryByText('Sending…')).not.toBeInTheDocument();
  });

  it('keeps two pending messages with the same text apart (unique keys)', async () => {
    const first = deferred<Message>();
    const second = deferred<Message>();
    vi.spyOn(chatApi, 'sendMessage').mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    const consoleError = vi.spyOn(console, 'error');
    render(<App />);

    send('ok');
    send('ok');

    await waitFor(() => expect(screen.getAllByText('Sending…')).toHaveLength(2));
    expect(consoleError.mock.calls.some((call) => String(call[0]).includes('same key'))).toBe(false);

    await act(async () => {
      first.resolve(saved('m10', 'ok'));
      second.resolve(saved('m11', 'ok'));
    });
    expect(screen.queryByText('Sending…')).not.toBeInTheDocument();
    expect(itemTexts().filter((text) => text === 'ok')).toHaveLength(2);
  });

  it('when one of two parallel messages fails, only that one disappears', async () => {
    const first = deferred<Message>();
    const second = deferred<Message>();
    vi.spyOn(chatApi, 'sendMessage').mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    render(<App />);

    send('kept');
    send('lost');
    await waitFor(() => expect(screen.getAllByText('Sending…')).toHaveLength(2));

    await act(async () => {
      second.reject(new Error('server is unavailable'));
      first.resolve(saved('m10', 'kept'));
    });

    expect(itemTexts()).toEqual(['Hi! How is the course going?', 'Likes on this message always fail', 'kept']);
    expect(screen.getByRole('alert')).toHaveTextContent('Could not send "lost": server is unavailable');
  });
});

describe('Likes', () => {
  it('updates the like at once and keeps the server value', async () => {
    const request = deferred<LikeUpdate>();
    const api = vi.spyOn(chatApi, 'setLike').mockReturnValue(request.promise);
    render(<App />);

    fireEvent.click(likeButton());

    expect(likeButton()).toHaveTextContent('3');
    expect(likeButton()).toHaveAttribute('aria-pressed', 'true');
    expect(api).toHaveBeenCalledWith('m1', true);

    await act(async () => request.resolve({ id: 'm1', likes: 3, liked: true }));
    expect(likeButton()).toHaveTextContent('3');
    expect(likeButton()).toHaveAttribute('aria-pressed', 'true');
  });

  it('applies a second click on top of the optimistic value, not on top of stale props', async () => {
    const like = deferred<LikeUpdate>();
    const unlike = deferred<LikeUpdate>();
    const api = vi.spyOn(chatApi, 'setLike').mockReturnValueOnce(like.promise).mockReturnValueOnce(unlike.promise);
    render(<App />);

    fireEvent.click(likeButton());
    fireEvent.click(likeButton());

    expect(api.mock.calls).toEqual([
      ['m1', true],
      ['m1', false],
    ]);
    expect(likeButton()).toHaveTextContent('2');
    expect(likeButton()).toHaveAttribute('aria-pressed', 'false');

    await act(async () => {
      like.resolve({ id: 'm1', likes: 3, liked: true });
      unlike.resolve({ id: 'm1', likes: 2, liked: false });
    });
    expect(likeButton()).toHaveTextContent('2');
  });

  it('rolls the like back and shows an error when the server fails', async () => {
    const request = deferred<LikeUpdate>();
    vi.spyOn(chatApi, 'setLike').mockReturnValue(request.promise);
    render(<App />);

    fireEvent.click(likeButton());
    expect(likeButton()).toHaveTextContent('3');

    await act(async () => request.reject(new Error('likes are disabled')));

    expect(likeButton()).toHaveTextContent('2');
    expect(likeButton()).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('Could not save the like')).toBeInTheDocument();
  });

  it('calls the optimistic setter inside a transition (React does not warn)', async () => {
    vi.spyOn(chatApi, 'setLike').mockResolvedValue({ id: 'm1', likes: 3, liked: true });
    const consoleError = vi.spyOn(console, 'error');
    render(<App />);

    fireEvent.click(likeButton());
    await act(async () => {});

    const warnings = consoleError.mock.calls.filter((call) => String(call[0]).includes('outside a transition'));
    expect(warnings).toEqual([]);
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('uses useOptimistic in both components and a form action in the chat', () => {
    const chat = read('src/components/chat.tsx');
    expect(chat).toMatch(/useOptimistic\(/);
    expect(chat).toMatch(/<form[^>]*\saction=\{/);
    expect(chat).not.toMatch(/onSubmit=/);

    expect(read('src/components/like-button.tsx')).toMatch(/useOptimistic\(/);
  });
});
