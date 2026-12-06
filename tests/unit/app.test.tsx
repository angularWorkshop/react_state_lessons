import { fireEvent, render, screen, within } from '@testing-library/react';

import { Messenger } from '../../src/components/messenger';
import { SettingsPanel } from '../../src/components/settings-panel';

function contact(name: string): void {
  fireEvent.click(within(screen.getByRole('navigation', { name: 'Contacts' })).getByRole('button', { name }));
}

function draftFor(name: string): HTMLElement {
  return screen.getByRole('textbox', { name: `Message to ${name}` });
}

function nickname(): HTMLElement {
  return screen.getByRole('textbox', { name: 'Nickname' });
}

function type(element: HTMLElement, value: string): void {
  fireEvent.change(element, { target: { value } });
}

function click(name: string): void {
  fireEvent.click(screen.getByRole('button', { name }));
}

function messages(): string[] {
  const list = screen.queryByRole('list', { name: 'Messages' });
  return list ? within(list).getAllByRole('listitem').map((item) => item.textContent ?? '') : [];
}

describe('Key reset — Messenger', () => {
  it('switching to another contact starts with an empty draft', () => {
    render(<Messenger />);

    type(draftFor('Alice'), 'Hi Alice, about tomorrow');
    contact('Bob');
    expect(draftFor('Bob')).toHaveValue('');

    contact('Alice');
    expect(draftFor('Alice')).toHaveValue('');
  });

  it('clicking the selected contact again keeps the draft', () => {
    render(<Messenger />);

    type(draftFor('Alice'), 'Half-written');
    contact('Alice');

    expect(draftFor('Alice')).toHaveValue('Half-written');
  });

  it('keeps sent messages per contact across switches', () => {
    render(<Messenger />);

    type(draftFor('Alice'), '  See you at 10  ');
    click('Send');
    expect(messages()).toEqual(['See you at 10']);
    expect(draftFor('Alice')).toHaveValue('');

    contact('Bob');
    expect(messages()).toEqual([]);
    expect(screen.getByText('No messages yet')).toBeInTheDocument();

    contact('Alice');
    expect(messages()).toEqual(['See you at 10']);
  });

  it('does not send blank messages', () => {
    render(<Messenger />);

    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    type(draftFor('Alice'), '   ');
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
  });

  it('shows the nickname of the newly selected contact and drops unsaved edits', () => {
    render(<Messenger />);

    type(nickname(), 'alice-edited');
    contact('Bob');
    expect(nickname()).toHaveValue('bobby');

    contact('Alice');
    expect(nickname()).toHaveValue('ali');
  });

  it('a saved nickname shows in the list and survives switching', () => {
    render(<Messenger />);

    type(nickname(), ' wonderland ');
    click('Save nickname');
    expect(screen.getByText('@wonderland')).toBeInTheDocument();

    contact('Carol');
    contact('Alice');
    expect(nickname()).toHaveValue('wonderland');
  });

  it('saving a nickname does not wipe the chat draft', () => {
    render(<Messenger />);

    type(draftFor('Alice'), 'Draft in progress');
    type(nickname(), 'ally');
    click('Save nickname');

    expect(draftFor('Alice')).toHaveValue('Draft in progress');
  });
});

describe('Key reset — SettingsPanel', () => {
  function notes(): HTMLElement {
    return screen.getByRole('textbox', { name: 'Notes' });
  }

  function toggle(name: string): void {
    fireEvent.click(screen.getByRole('checkbox', { name }));
  }

  it('keeps the note when the layout changes', () => {
    render(<SettingsPanel />);

    type(notes(), 'Buy a new keyboard');
    toggle('Compact layout');
    expect(notes()).toHaveValue('Buy a new keyboard');

    toggle('Compact layout');
    expect(notes()).toHaveValue('Buy a new keyboard');
  });

  it('keeps the note when tips appear and disappear above it', () => {
    render(<SettingsPanel />);

    type(notes(), 'Call the bank');
    toggle('Show tips');
    expect(screen.getByText(/^Tip:/)).toBeInTheDocument();
    expect(notes()).toHaveValue('Call the bank');

    toggle('Show tips');
    expect(notes()).toHaveValue('Call the bank');
  });

  it('Reset notes clears the note and leaves other settings alone', () => {
    render(<SettingsPanel />);

    toggle('Compact layout');
    type(notes(), 'Old note');
    click('Reset notes');

    expect(notes()).toHaveValue('');
    expect(screen.getByRole('checkbox', { name: 'Compact layout' })).toBeChecked();

    type(notes(), 'Fresh note');
    expect(notes()).toHaveValue('Fresh note');
  });

  it('does not re-create the Display name input while typing', () => {
    render(<SettingsPanel />);
    const input = screen.getByRole('textbox', { name: 'Display name' });

    type(input, 'Max');

    expect(screen.getByRole('textbox', { name: 'Display name' })).toBe(input);
    expect(screen.getByText('Hello, Max')).toBeInTheDocument();
  });
});
