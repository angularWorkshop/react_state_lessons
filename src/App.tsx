import { useState, type FormEvent, type ReactElement } from 'react';

import { PriceSummary } from './components/price-summary';
import { SessionList } from './components/session-list';
import { calculateTotal, isKnownCoupon, parseAttendees, type TicketType } from './pricing';

const EMAIL = /^\S+@\S+\.\S+$/;

// TODO: everything lives here, so every keystroke re-renders the whole page, including the agenda.
// Split it: RegistrationForm (src/components/registration-form.tsx) and
// CouponField (src/components/coupon-field.tsx). App itself should end up without state.
export function App(): ReactElement {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [ticket, setTicket] = useState<TicketType>('standard');
  const [attendeesInput, setAttendeesInput] = useState('1');
  const [couponDraft, setCouponDraft] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [coupon, setCoupon] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const attendees = parseAttendees(attendeesInput);
  const nameError = name.trim() === '' ? 'Enter your name' : null;
  const emailError = EMAIL.test(email.trim()) ? null : 'Enter a valid email';
  const couponCode = couponDraft.trim().toUpperCase();

  function applyCoupon(): void {
    if (!isKnownCoupon(couponCode)) {
      setCouponError('Unknown coupon');
      return;
    }
    setCoupon(couponCode);
    setCouponDraft('');
  }

  function register(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setSubmitted(true);
    if (nameError || emailError || attendees === null) {
      setResult(null);
      return;
    }
    const total = calculateTotal(ticket, attendees, coupon);
    setResult(`Registered ${name.trim()} (${email.trim()}): ${attendees} × ${ticket}, $${total}`);
  }

  return (
    <main className="page">
      <h1>Conference registration</h1>
      <form aria-label="Registration" onSubmit={register} noValidate>
        <div className="row">
          <input aria-label="Name" value={name} onChange={(event) => setName(event.target.value)} />
          <input aria-label="Email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>
        {submitted && nameError && <p className="error">{nameError}</p>}
        {submitted && emailError && <p className="error">{emailError}</p>}

        <div className="row">
          <select
            aria-label="Ticket type"
            value={ticket}
            onChange={(event) => setTicket(event.target.value as TicketType)}
          >
            <option value="standard">Standard</option>
            <option value="student">Student</option>
            <option value="vip">VIP</option>
          </select>
          <input
            aria-label="Attendees"
            type="number"
            value={attendeesInput}
            onChange={(event) => setAttendeesInput(event.target.value)}
          />
        </div>
        {attendees === null && <p className="error">Choose 1 to 10 attendees</p>}

        <div className="row">
          <input
            aria-label="Coupon code"
            value={couponDraft}
            onChange={(event) => {
              setCouponDraft(event.target.value);
              setCouponError(null);
            }}
          />
          <button type="button" onClick={applyCoupon} disabled={couponCode === ''}>
            Apply
          </button>
          {couponError && <span className="error">{couponError}</span>}
        </div>
        <PriceSummary ticket={ticket} attendees={attendees} coupon={coupon} onRemoveCoupon={() => setCoupon(null)} />

        <button type="submit" disabled={attendees === null}>
          Register
        </button>
        {result && <p role="status">{result}</p>}
      </form>
      <SessionList />
    </main>
  );
}
