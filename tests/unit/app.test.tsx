import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { fireEvent, render, screen } from '@testing-library/react';

import { App } from '../../src/App';
import { CouponField } from '../../src/components/coupon-field';
import { RegistrationForm } from '../../src/components/registration-form';
import { renderCount, resetRenderCounts } from '../../src/render-tracker';

beforeEach(() => {
  resetRenderCounts();
});

function type(name: string, value: string): void {
  fireEvent.change(screen.getByRole('textbox', { name }), { target: { value } });
}

function setAttendees(value: string): void {
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Attendees' }), { target: { value } });
}

function click(name: string): void {
  fireEvent.click(screen.getByRole('button', { name }));
}

describe('Colocation — CouponField', () => {
  it('reports a trimmed, upper-cased code and clears the input', () => {
    const onApply = vi.fn();
    render(<CouponField onApply={onApply} />);

    type('Coupon code', '  half ');
    click('Apply');

    expect(onApply).toHaveBeenCalledWith('HALF');
    expect(screen.getByRole('textbox', { name: 'Coupon code' })).toHaveValue('');
  });

  it('shows Unknown coupon for a wrong code and hides it on the next keystroke', () => {
    const onApply = vi.fn();
    render(<CouponField onApply={onApply} />);

    type('Coupon code', 'FREE');
    click('Apply');

    expect(onApply).not.toHaveBeenCalled();
    expect(screen.getByText('Unknown coupon')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Coupon code' })).toHaveValue('FREE');

    type('Coupon code', 'FREEB');
    expect(screen.queryByText('Unknown coupon')).not.toBeInTheDocument();
  });

  it('disables Apply while the draft is blank', () => {
    render(<CouponField onApply={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Apply' })).toBeDisabled();
    type('Coupon code', '   ');
    expect(screen.getByRole('button', { name: 'Apply' })).toBeDisabled();
  });
});

describe('Colocation — RegistrationForm', () => {
  it('computes the total from ticket type and attendees', () => {
    render(<RegistrationForm />);
    expect(screen.getByText('Total: $100')).toBeInTheDocument();

    fireEvent.change(screen.getByRole('combobox', { name: 'Ticket type' }), { target: { value: 'student' } });
    setAttendees('3');

    expect(screen.getByText('Total: $150')).toBeInTheDocument();
  });

  it('treats attendees outside 1–10 as invalid', () => {
    render(<RegistrationForm />);

    for (const value of ['0', '11', '', '2.5']) {
      setAttendees(value);
      expect(screen.getByText('Total: —')).toBeInTheDocument();
      expect(screen.getByText('Choose 1 to 10 attendees')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Register' })).toBeDisabled();
    }

    setAttendees('10');
    expect(screen.getByText('Total: $1000')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Register' })).toBeEnabled();
  });

  it('applies and removes a coupon', () => {
    render(<RegistrationForm />);
    setAttendees('2');

    type('Coupon code', 'half');
    click('Apply');

    expect(screen.getByText('Total: $100')).toBeInTheDocument();
    expect(screen.getByText('Coupon HALF applied')).toBeInTheDocument();

    click('Remove coupon');
    expect(screen.getByText('Total: $200')).toBeInTheDocument();
    expect(screen.queryByText(/Coupon .* applied/)).not.toBeInTheDocument();
  });

  it('registers with the entered data', () => {
    render(<RegistrationForm />);

    type('Name', ' Ann ');
    type('Email', 'ann@example.com');
    fireEvent.change(screen.getByRole('combobox', { name: 'Ticket type' }), { target: { value: 'vip' } });
    setAttendees('2');
    type('Coupon code', 'TEAM10');
    click('Apply');
    click('Register');

    expect(screen.getByRole('status')).toHaveTextContent('Registered Ann (ann@example.com): 2 × vip, $450');
  });

  it('shows validation errors only after Register is pressed', () => {
    render(<RegistrationForm />);
    type('Email', 'ann@');
    expect(screen.queryByText('Enter a valid email')).not.toBeInTheDocument();

    click('Register');

    expect(screen.getByText('Enter your name')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});

describe('Colocation — render isolation', () => {
  it('typing in the form does not re-render SessionList', () => {
    render(<App />);
    resetRenderCounts();

    type('Name', 'Ann');
    type('Email', 'ann@example.com');
    setAttendees('4');

    expect(renderCount('SessionList')).toBe(0);
    expect(screen.getByText('Total: $400')).toBeInTheDocument();
  });

  it('typing a coupon draft does not re-render PriceSummary', () => {
    render(<App />);
    resetRenderCounts();

    type('Coupon code', 'H');
    type('Coupon code', 'HA');
    type('Coupon code', 'HAL');
    expect(renderCount('PriceSummary')).toBe(0);

    setAttendees('2');
    expect(renderCount('PriceSummary')).toBe(1);
    expect(screen.getByText('Total: $200')).toBeInTheDocument();
  });

  it('App keeps no state of its own', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/App.tsx'), 'utf8');
    expect(source).not.toMatch(/use(State|Reducer)\b/);
    expect(source).toMatch(/<RegistrationForm\s*\/>/);
  });
});
