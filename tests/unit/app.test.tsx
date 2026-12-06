import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { fireEvent, render, screen } from '@testing-library/react';
import { createStore } from 'jotai';
import { RESET } from 'jotai/utils';

import { App } from '../../src/App';
import {
  cityAtom,
  emailAtom,
  firstNameAtom,
  fullNameAtom,
  INITIAL_PROFILE,
  isDirtyAtom,
  lastNameAtom,
  profileAtom,
  zipAtom,
} from '../../src/profile-atoms';
import { renderCounts } from '../../src/render-counts';

beforeEach(() => {
  renderCounts.clear();
});

const field = (name: string) => screen.getByRole('textbox', { name });
const type = (name: string, value: string) => fireEvent.change(field(name), { target: { value } });

describe('Lens atoms', () => {
  it('read one field of the profile, including nested ones', () => {
    const store = createStore();
    expect(store.get(firstNameAtom)).toBe('Ada');
    expect(store.get(emailAtom)).toBe('ada@example.com');
    expect(store.get(cityAtom)).toBe('London');
    expect(store.get(zipAtom)).toBe('10001');
  });

  it('write only their own field without mutating the old profile', () => {
    const store = createStore();
    const before = store.get(profileAtom);

    store.set(firstNameAtom, 'Grace');
    const afterName = store.get(profileAtom);
    expect(afterName).toEqual({ ...INITIAL_PROFILE, firstName: 'Grace' });
    expect(afterName.address).toBe(before.address);
    expect(before.firstName).toBe('Ada');

    store.set(cityAtom, 'Paris');
    const afterCity = store.get(profileAtom);
    expect(afterCity.address).toEqual({ city: 'Paris', zip: '10001' });
    expect(afterName.address.city).toBe('London');
  });

  it('keep the same profile and notify nobody when the value does not change', () => {
    const store = createStore();
    const before = store.get(profileAtom);
    const listener = vi.fn();
    const unsubscribe = store.sub(profileAtom, listener);

    store.set(firstNameAtom, 'Ada');
    store.set(cityAtom, (city) => city);
    unsubscribe();

    expect(store.get(profileAtom)).toBe(before);
    expect(listener).not.toHaveBeenCalled();
  });

  it('accept updater functions like a primitive atom', () => {
    const store = createStore();
    store.set(lastNameAtom, (last) => last.toUpperCase());
    expect(store.get(lastNameAtom)).toBe('LOVELACE');
  });

  it('RESET on a lens restores only that field', () => {
    const store = createStore();
    store.set(firstNameAtom, 'Grace');
    store.set(emailAtom, 'grace@example.com');

    store.set(firstNameAtom, RESET);
    expect(store.get(firstNameAtom)).toBe('Ada');
    expect(store.get(emailAtom)).toBe('grace@example.com');
  });

  it('zipAtom keeps digits only (max 5) and ignores input that normalizes to the same ZIP', () => {
    const store = createStore();
    store.set(zipAtom, ' 94-1o3x7 ');
    expect(store.get(zipAtom)).toBe('94137');
    store.set(zipAtom, '1234567890');
    expect(store.get(zipAtom)).toBe('12345');

    const before = store.get(profileAtom);
    store.set(zipAtom, '12345x');
    expect(store.get(profileAtom)).toBe(before);
  });
});

describe('Derived atoms over lenses', () => {
  it('fullNameAtom joins on read and splits on write', () => {
    const store = createStore();
    expect(store.get(fullNameAtom)).toBe('Ada Lovelace');

    store.set(fullNameAtom, '  Grace   Brewster Hopper ');
    expect(store.get(firstNameAtom)).toBe('Grace');
    expect(store.get(lastNameAtom)).toBe('Brewster Hopper');

    store.set(fullNameAtom, 'Cher');
    expect(store.get(fullNameAtom)).toBe('Cher');
    expect(store.get(lastNameAtom)).toBe('');

    store.set(fullNameAtom, '   ');
    expect(store.get(firstNameAtom)).toBe('');
  });

  it('isDirtyAtom compares values, so typing the old text back makes the form clean', () => {
    const store = createStore();
    expect(store.get(isDirtyAtom)).toBe(false);
    store.set(cityAtom, 'Paris');
    expect(store.get(isDirtyAtom)).toBe(true);
    store.set(cityAtom, 'London');
    expect(store.get(profileAtom)).not.toBe(INITIAL_PROFILE);
    expect(store.get(isDirtyAtom)).toBe(false);
  });
});

describe('UI', () => {
  it('edits fields through lenses and shows the full name and a normalized ZIP', () => {
    render(<App />);
    type('First name', 'Grace');
    type('Last name', 'Hopper');
    type('ZIP', '75-0012');

    expect(screen.getByText('Full name: Grace Hopper')).toBeInTheDocument();
    expect(field('ZIP')).toHaveValue('75001');
  });

  it('"Reset form" is enabled only for a dirty form and restores every field', () => {
    render(<App />);
    const reset = screen.getByRole('button', { name: 'Reset form' });
    expect(reset).toBeDisabled();

    type('Email', 'x@example.com');
    type('City', 'Paris');
    expect(reset).toBeEnabled();
    type('Email', 'ada@example.com');
    type('City', 'London');
    expect(reset).toBeDisabled();

    type('First name', 'Grace');
    fireEvent.click(reset);
    expect(field('First name')).toHaveValue('Ada');
    expect(reset).toBeDisabled();
  });

  it('"Apply full name" writes first and last name at once', () => {
    render(<App />);
    type('Paste full name', 'Alan Mathison Turing');
    fireEvent.click(screen.getByRole('button', { name: 'Apply full name' }));

    expect(field('First name')).toHaveValue('Alan');
    expect(field('Last name')).toHaveValue('Mathison Turing');
    expect(field('Paste full name')).toHaveValue('');
  });

  it('typing in one field does not re-render the other fields', () => {
    render(<App />);
    const before = new Map(renderCounts);

    type('First name', 'G');
    type('First name', 'Gr');
    type('City', 'Rome');

    expect(renderCounts.get('First name')).toBe(before.get('First name')! + 2);
    expect(renderCounts.get('Email')).toBe(before.get('Email'));
    expect(renderCounts.get('ZIP')).toBe(before.get('ZIP'));
    expect(renderCounts.get('Last name')).toBe(before.get('Last name'));
  });
});

describe('Source checks', () => {
  const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

  it('uses atomWithReset and keeps atoms out of the form component', () => {
    expect(read('src/profile-atoms.ts')).toMatch(/atomWithReset\(/);
    const form = read('src/components/profile-form.tsx');
    expect(form).not.toMatch(/\batom\(/);
    expect(form).not.toMatch(/use(Atom|AtomValue)\(\s*profileAtom\s*\)/);
  });
});
